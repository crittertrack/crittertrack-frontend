// Sends what was added or changed without internet, in the order in which it was done. Nothing is ever dropped
// silently: what the server refuses, or what somebody else changed as well, waits for the user (SyncCentre.jsx).
import apiClient, { isAdminAccountMode } from './apiClient';
import { removeUnownedCache } from './offlineCache';
import { mergeChange, sameValue } from './offlineMerge';
import { addRealIds, announce, getQueuedWrites, getRealIds, removeQueuedWrite, saveQueuedWrite } from './offlineQueue';
import { hasTempId, isRecord, listWithWaiting, LISTS, realIds, recordOf, replaceIds, TASKS } from './offlineRecords';
import { currentUserId } from './offlineUser';

const RETRY_MS = 60000;
const MAX_ATTEMPTS = 3;
const direct = (request) => apiClient({ ...request, direct: true });

// No connection, signed out, too busy or restarting: everything waits.
const isTemporary = ({ response }) => !response || [401, 408, 425, 429, 502, 503, 504].includes(response.status) || !!response.data?.retry;

/** The records as they are on the server at the start of sending, kept up to date with what we send ourselves. */
const serverState = () => {
    const lists = {};
    const load = async (type) => {
        if (!lists[type]) lists[type] = type === 'tasks' ? [(await direct({ method: 'get', url: TASKS })).data] : (await direct({ method: 'get', url: LISTS[type] })).data;
        return lists[type];
    };
    return {
        find: async ({ type, id }) => {
            const list = await load(type);
            if (type === 'tasks') return list[0];
            const found = list.find((record) => isRecord(type, record, id));
            if (found) return found;
            try { // archived, or beyond the maximum of the list
                const { data } = await direct({ method: 'get', url: `${LISTS[type]}/${id}` });
                list.push(data);
                return data;
            } catch (error) {
                if (error.response?.status === 404) return null;
                throw error;
            }
        },
        sent: (item) => {
            Object.keys(lists).forEach((type) => {
                if (type === 'tasks') { if (item.type === 'tasks') lists.tasks = [{ ...lists.tasks[0], ...item.data }]; }
                else if (item.kind !== 'create' || ['feeding', 'taskDone'].includes(item.type)) lists[type] = listWithWaiting(type, lists[type], [item]);
            });
        },
    };
};

/** Open pages load their data again. */
export const refreshPages = () => ['offline-synced', 'animals-changed'].forEach((name) => window.dispatchEvent(new CustomEvent(name)));

// Sends one item. Gives 'sent' or 'held' (waits for the user); throws when the server did not accept it.
const sendItem = async (item, state) => {
    let { data } = item;
    const about = recordOf(item.url);
    if (about && item.kind === 'delete' && item.baseUpdatedAt) {
        const theirs = await state.find(about);
        if (!theirs) return 'sent'; // already gone
        if (theirs.updatedAt && !sameValue(theirs.updatedAt, item.baseUpdatedAt)) {
            await saveQueuedWrite({ ...item, status: 'conflict', conflicts: [], theirUpdatedAt: theirs.updatedAt, sendingAt: null });
            return 'held';
        }
    }
    if (about && item.kind === 'update' && item.base) {
        const theirs = await state.find(about);
        if (theirs) {
            const merged = mergeChange(item.base, data, theirs);
            if (merged.conflicts.length) {
                await saveQueuedWrite({ ...item, status: 'conflict', conflicts: merged.conflicts, sendingAt: null });
                return 'held';
            }
            data = merged.data;
            if (Object.keys(data).every((field) => sameValue(data[field], theirs[field]))) return 'sent'; // nothing left to change
        }
    }
    try {
        const response = await direct({ method: item.method, url: item.url, data });
        await addRealIds(realIds(item.type, item.temp, response.data));
        state.sent({ ...item, data, status: undefined });
    } catch (error) {
        if (item.kind !== 'delete' || error.response?.status !== 404) throw error;
    }
    return 'sent';
};

const sendAll = async () => {
    const user = currentUserId();
    if (!user || isAdminAccountMode()) return;
    const state = serverState();
    const tried = new Set();
    let sent = 0;
    for (;;) {
        if (currentUserId() !== user || isAdminAccountMode()) break;
        const ids = await getRealIds();
        const item = (await getQueuedWrites()).filter((entry) => !entry.status && !tried.has(entry.id))
            .map((entry) => ({ ...entry, ...replaceIds({ url: entry.url, data: entry.data, base: entry.base }, ids) }))
            .find((entry) => !hasTempId({ url: entry.url, data: entry.data })); // the rest needs something that was not accepted yet
        if (!item) break;
        tried.add(item.id);
        try {
            await saveQueuedWrite({ ...item, sendingAt: Date.now() });
            if (await sendItem(item, state) === 'sent') {
                await removeQueuedWrite(item.id);
                sent += 1;
            }
        } catch (error) {
            const attempts = (item.attempts || 0) + 1;
            const again = isTemporary(error);
            if (again || (error.response.status >= 500 && attempts < MAX_ATTEMPTS)) {
                await saveQueuedWrite({ ...item, sendingAt: null, attempts: again ? item.attempts : attempts });
                break;
            }
            const { status, data: body } = error.response;
            await saveQueuedWrite({ ...item, sendingAt: null, attempts, status: 'failed', message: body?.message || body?.error || '', code: status, duplicate: !!body?.duplicate });
        }
    }
    if (!sent) return;
    // The saved lists first, so that a page never shows the time before sending.
    await Promise.allSettled([...Object.values(LISTS), TASKS].map((url) => direct({ method: 'get', url })));
    refreshPages();
};

let running = null;
/** Sends everything that can be sent. One tab at a time; calling it again while it runs does nothing. */
export const sendWaiting = () => {
    if (!running) {
        const start = () => (navigator.locks ? navigator.locks.request('offline-sync', { ifAvailable: true }, (lock) => (lock ? sendAll() : undefined)) : sendAll());
        running = Promise.resolve().then(start).catch((error) => console.warn('[offline] sending stopped:', error.message)).finally(() => { running = null; });
    }
    return running;
};

/** The choice of the user per field: { field: 'mine' | 'theirs' }. For a removal: { remove: true | false }. */
export const resolveConflict = async (item, choices) => {
    if (item.kind === 'delete') {
        if (!choices.remove) return removeQueuedWrite(item.id);
        await saveQueuedWrite({ ...item, status: undefined, conflicts: undefined, baseUpdatedAt: item.theirUpdatedAt });
    } else {
        const next = { ...item, data: { ...item.data }, base: { ...item.base }, status: undefined, conflicts: undefined };
        item.conflicts.forEach(({ field, theirs }) => {
            next.base[field] = theirs; // seen by the user: only asked again when it changes once more
            if (choices[field] !== 'mine') next.data[field] = theirs;
        });
        await saveQueuedWrite(next);
    }
    return sendWaiting();
};

export const retryWrite = async (item, { addAnyway = false } = {}) => {
    await saveQueuedWrite({ ...item, status: undefined, message: undefined, attempts: 0, data: addAnyway ? { ...item.data, confirmDuplicate: true } : item.data });
    return sendWaiting();
};

/** Starts sending by itself: now, when the connection is back, and every minute while something waits. */
export const startOfflineSync = () => {
    let wasOnline = true;
    const onStatus = ({ detail }) => {
        if (detail.online && !wasOnline) sendWaiting();
        wasOnline = detail.online;
    };
    const timer = setInterval(async () => { if ((await getQueuedWrites()).some((item) => !item.status)) sendWaiting(); }, RETRY_MS);
    window.addEventListener('api-network-status', onStatus);
    window.addEventListener('online', sendWaiting);
    removeUnownedCache();
    announce();
    sendWaiting();
    return () => {
        clearInterval(timer);
        window.removeEventListener('api-network-status', onStatus);
        window.removeEventListener('online', sendWaiting);
        announce();
    };
};
