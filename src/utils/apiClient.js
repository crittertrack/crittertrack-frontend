// Central axios instance: attaches the base URL and the token, so call sites do not have to. Also the single
// place where the app keeps working without internet:
//  - every GET answer is kept (offlineCache.js) and given back when there is no connection;
//  - what is added or changed without a connection waits in a queue (offlineQueue.js) and is sent by
//    offlineSync.js. Until then it is shown on top of the known data (offlineRecords.js).
// Requires public/service-worker.js to NOT turn network failures of /api/ into a fake answer, since then a
// missing connection would never be noticed here.
import axios from 'axios';
import i18n from '../i18n';
import { API_BASE_URL } from './apiConfig';
import { translateApiError } from './serverMessage';
import { cacheGet, cacheSet } from './offlineCache';
import { enqueueWrite, getLists, getQueuedWrites, getRealIds, mustWait } from './offlineQueue';
import { answerFromLists, answerWithWaiting, hasTempId, newRequestId, replaceIds, waitingKind } from './offlineRecords';

const apiClient = axios.create({ baseURL: API_BASE_URL });
// An admin who is looking at somebody else's account never uses or fills the offline storage.
export const isAdminAccountMode = () => sessionStorage.getItem('adminAccountMode') === 'active';

const cacheKeyFor = (config) => `${config.url}${config.params ? `?${JSON.stringify(config.params)}` : ''}`;
const isTempUrl = (url) => hasTempId(String(url || ''));
// The server recognises a request that is sent twice by this id (utils/clientRequests.js in the backend).
const PROTECTED = ['animals', 'litters', 'enclosures', 'feeding', 'taskDone'];

const answer = (config, data, extra) => ({ data, status: 200, statusText: 'OK (offline)', headers: {}, config, ...extra });
const queueRequest = async (config, data) => {
    const result = await enqueueWrite({ method: config.method, url: config.url, data });
    return result && answer(config, result, { status: 202, statusText: 'Queued (offline)', queued: true });
};
const needsConnection = (config) => Object.assign(new Error(i18n.t('offline.needsConnection')), {
    config, response: { status: 409, data: { message: i18n.t('offline.needsConnection') }, headers: {}, config },
});
const knownAnswer = async (config) => {
    const cached = await cacheGet(cacheKeyFor(config));
    const [queue, lists] = await Promise.all([getQueuedWrites(), getLists()]);
    if (cached) return answer(config, answerWithWaiting(config.url, config.params, cached.data, queue, lists), { fromCache: true, cachedAt: cached.timestamp });
    const listed = answerFromLists(config.url, config.params, queue, lists);
    return listed === undefined ? null : answer(config, listed, { fromCache: true });
};

apiClient.interceptors.request.use(async (config) => {
    const token = localStorage.getItem('authToken');
    if (token && !config.headers?.Authorization) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (isAdminAccountMode()) return config;

    // `direct` is used by offlineSync.js itself.
    const isWrite = config.method !== 'get';
    const known = isWrite ? waitingKind(config.method, config.url, config.data) : null;
    if (known && config.data) {
        const { _pending, _new, ...data } = config.data;
        config.data = known.kind === 'create' && PROTECTED.includes(known.type) ? { clientRequestId: newRequestId(), ...data } : data;
    }
    const isPlain = !(typeof FormData !== 'undefined' && config.data instanceof FormData);
    if (isTempUrl(config.url) || hasTempId(config.params || {}) || (isWrite && isPlain && config.data && hasTempId(config.data))) {
        const ids = await getRealIds();
        config.url = replaceIds(config.url, ids);
        config.params = replaceIds(config.params, ids);
        if (isPlain) config.data = replaceIds(config.data, ids);
    }
    if (config.direct) return config;

    if (!isWrite) {
        // Something that only exists on this device: the server does not know it.
        if (isTempUrl(config.url)) config.adapter = async () => { const local = await knownAnswer(config); if (local) return local; throw needsConnection(config); };
        return config;
    }
    if (known ? await mustWait(config) : isTempUrl(config.url) || (isPlain && config.data && hasTempId(config.data))) {
        const { data } = config;
        config.adapter = async () => { const queued = known && await queueRequest(config, data); if (queued) return queued; throw needsConnection(config); };
    }
    return config;
});

// By the time a request fails, axios has turned the data into text.
const parseData = (data) => {
    if (typeof data !== 'string') return data;
    try { return JSON.parse(data); } catch { return data; }
};
const reportOnline = (online) => window.dispatchEvent(new CustomEvent('api-network-status', { detail: { online } }));

apiClient.interceptors.response.use(
    async (response) => {
        if (response.queued || response.fromCache) return response;
        reportOnline(true);
        const { config } = response;
        if (config.method !== 'get' || isAdminAccountMode() || ![undefined, '', 'json'].includes(config.responseType)) return response;
        // A page instead of data comes from the login screen of a public wifi network, not from the server.
        if (typeof response.data === 'string') return response;
        // Fire-and-forget: kept as the server gave it, without what is still waiting.
        cacheSet(cacheKeyFor(config), response.data);
        if (config.direct) return response;
        const queue = await getQueuedWrites();
        if (queue.length) response.data = answerWithWaiting(config.url, config.params, response.data, queue, await getLists());
        return response;
    },
    async (error) => {
        // No answer at all means no connection, unless the page itself stopped the request.
        const { config } = error;
        if (config && !error.response && error.code !== 'ERR_CANCELED') {
            reportOnline(false);
            if (!config.direct && !isAdminAccountMode()) {
                const local = config.method === 'get' ? await knownAnswer(config)
                    : await queueRequest(config, parseData(config.data)).catch(() => null); // not kept: then the page has to say it failed
                if (local) return local;
            }
        }
        return Promise.reject(translateApiError(error));
    }
);

// Prefetching (prefetchAppData) and whichever page is currently mounted often request the same
// GET endpoint (e.g. /animals) within the same tick right after login — without this, that's a
// real duplicate network request every single load. Concurrent identical GETs now share one
// in-flight request instead; safe since GETs are side-effect-free, unlike writes.
const inFlightGets = new Map();
const rawGet = apiClient.get.bind(apiClient);
apiClient.get = (url, config) => {
    if (config?.direct) return rawGet(url, config);
    const token = config?.headers?.Authorization?.replace(/^Bearer\s+/i, '') ||
        localStorage.getItem('authToken') || 'anonymous';
    const key = `${token}:${url}${config?.params ? `?${JSON.stringify(config.params)}` : ''}`;
    if (inFlightGets.has(key)) return inFlightGets.get(key);
    const promise = rawGet(url, config).finally(() => inFlightGets.delete(key));
    inFlightGets.set(key, promise);
    return promise;
};

export default apiClient;
