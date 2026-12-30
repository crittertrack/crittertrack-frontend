// What was added or changed without internet and still has to be sent (see offlineSync.js for the sending).
// An item: { id, user, kind, type, method, url, data, temp, base, baseUpdatedAt, name, timestamp, sendingAt,
//            status, conflicts, message, attempts }
//   temp    temporary ids of something new, replaced by the real ones after sending
//   base    the values as the user saw them before the change, to notice that somebody else changed them too
//   status  empty = will be sent; 'conflict' = the user has to choose; 'failed' = the server refused it
import { cacheGet } from './offlineCache';
import { CACHE_STORE, dbDelete, dbGet, dbGetAll, dbPut, QUEUE_STORE } from './offlineDb';
import {
    hasOperators, hasTempId, isRecord, listWithWaiting, LISTS, prepareCreate, recordOf, subjectOf, TASKS,
    waitingKind, withoutIds, withTaskIds, answerWithWaiting,
} from './offlineRecords';
import { currentUserId } from './offlineUser';

const SENDING_MS = 2 * 60 * 1000;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('offline-queue') : null;
/** Tells the screens to look at the queue again, also after signing in or out. */
export const announce = () => window.dispatchEvent(new CustomEvent('offline-queue-changed'));
if (channel) channel.onmessage = announce;
const changed = () => { announce(); channel?.postMessage('changed'); };

let lastTime = 0;
const nextTime = () => { lastTime = Math.max(Date.now(), lastTime + 1); return lastTime; };

/** Everything of this account that still has to be sent, oldest first. */
export const getQueuedWrites = async () => {
    const user = currentUserId();
    if (!user) return [];
    try {
        const all = await dbGetAll(QUEUE_STORE);
        // Items from before accounts were kept belong to whoever is signed in; what may not be kept is removed.
        await Promise.all(all.filter((item) => !item.kind).map(async (item) => {
            const known = waitingKind(item.method, item.url, item.data);
            if (known) await dbPut(QUEUE_STORE, Object.assign(item, known, { user: item.user || user }));
            else await dbDelete(QUEUE_STORE, item.id);
        }));
        return all.filter((item) => item.kind && item.user === user).sort((a, b) => a.timestamp - b.timestamp);
    } catch {
        return [];
    }
};

export const saveQueuedWrite = async (item) => { await dbPut(QUEUE_STORE, item); changed(); };
export const removeQueuedWrite = async (id) => { await dbDelete(QUEUE_STORE, id); changed(); };

const idsKey = () => `user:${currentUserId()}|ids`;
/** { temporary id: real id } of everything that was sent. */
export const getRealIds = async () => {
    try { return (await dbGet(CACHE_STORE, idsKey())) || {}; } catch { return {}; }
};
export const addRealIds = async (ids) => { if (Object.keys(ids).length) await dbPut(CACHE_STORE, { ...(await getRealIds()), ...ids }, idsKey()); };

/** The last known animals, litters and enclosures of the server. */
export const getLists = async () => {
    const found = await Promise.all(Object.values(LISTS).map(cacheGet));
    return Object.fromEntries(Object.keys(LISTS).map((type, index) => [type, Array.isArray(found[index]?.data) ? found[index].data : undefined]));
};

const isSending = (item) => item.sendingAt && Date.now() - item.sendingAt < SENDING_MS;
const waits = (item) => !item.status && !isSending(item);

/** The record a request is about as the user sees it now. */
const knownRecord = async (url, queue) => {
    const about = recordOf(url);
    if (!about) return null;
    if (about.type === 'tasks') return answerWithWaiting(TASKS, null, (await cacheGet(TASKS))?.data, queue) || null;
    const lists = await getLists();
    const listed = (listWithWaiting(about.type, lists[about.type] || [], queue, lists.animals) || []).find((record) => isRecord(about.type, record, about.id));
    if (listed) return listed;
    const single = (await cacheGet(url))?.data;
    return single ? answerWithWaiting(url, null, single, queue, lists) : null;
};

const nameOf = (record) => record && (record.name || record.breedingPairCodeName || record.litter_id_public || record.id_public);
const nameFor = async (url, queue) => {
    const [collection, id] = subjectOf(url).split('/');
    return LISTS[collection] && id ? nameOf(await knownRecord(`/${collection}/${id}`, queue)) : '';
};

// Taking back something that was not sent yet: then it does not have to be sent at all.
const undoes = (change, item) => {
    if (!waits(item) || !change.data) return false;
    if (item.type === 'feeding') return Object.keys(change.data).join() === 'lastFedDate' && subjectOf(item.url) === subjectOf(change.url);
    if (item.type !== 'taskDone' || subjectOf(item.url) !== subjectOf(change.url) || !Array.isArray(change.data.cleaningTasks)) return false;
    const task = change.data.cleaningTasks.find(({ _id }) => _id === item.url.split('/')[4]);
    return !!task && new Date(task.lastDoneDate || 0) < new Date(item.data.occurredAt) - 60000;
};

/** Leaves out something that will not be sent, with everything that was only about it. */
export const discardQueuedWrite = async (id) => {
    const queue = await getQueuedWrites();
    const item = queue.find((entry) => entry.id === id);
    if (!item) return;
    const gone = item.kind === 'create' ? Object.values(item.temp || {}) : [];
    if (gone.length) {
        for (const other of queue) {
            if (other.id === id || !hasTempId({ url: other.url, data: other.data })) continue;
            const rest = withoutIds(other, gone);
            if (rest) await dbPut(QUEUE_STORE, rest);
            else await dbDelete(QUEUE_STORE, other.id);
        }
    }
    await removeQueuedWrite(id);
};

/** Keeps a request for later. Gives the answer the page would have had, or null when this cannot wait. */
export const enqueueWrite = async ({ method, url, data }) => {
    const known = waitingKind(method, url, data);
    const user = currentUserId();
    if (!known || !user) return null;
    const { kind, type } = known;
    let queue = await getQueuedWrites();
    const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, user, kind, type, method, url, data: data ? withTaskIds(data) : undefined };

    if (kind === 'create') {
        const { body, temp } = prepareCreate(type, data);
        Object.assign(item, { data: body, temp, name: nameOf(body) || await nameFor(url, queue) });
        if (type === 'taskDone') {
            const enclosure = await knownRecord(`/${subjectOf(url)}`, queue);
            const task = enclosure?.cleaningTasks?.find(({ _id }) => _id === url.split('/')[4]);
            if (task) item.name = `${task.taskName} (${enclosure.name})`;
        }
        await saveQueuedWrite({ ...item, timestamp: nextTime() });
        const { clientRequestId, ...answer } = body;
        return { ...answer, ...temp, ...(type === 'litters' ? { litterId_backend: temp._id } : {}), _pending: true };
    }

    const about = recordOf(url);
    if (kind === 'update') {
        for (const undone of queue.filter((entry) => undoes(item, entry)).slice(-1)) await removeQueuedWrite(undone.id);
        queue = await getQueuedWrites();
    }
    const record = await knownRecord(url, queue);
    item.name = nameOf(record) || await nameFor(url, queue);
    const isNew = !!about && hasTempId(about.id);
    if (record && !isNew) item.baseUpdatedAt = record.updatedAt;

    if (kind === 'delete' && about) {
        const created = queue.find((entry) => entry.kind === 'create' && entry.temp && Object.values(entry.temp).includes(about.id));
        if (created && !isSending(created)) { await discardQueuedWrite(created.id); return {}; }
        // Changes to something that is going to be removed do not have to be sent.
        for (const earlier of queue.filter((entry) => !isSending(entry) && entry.kind !== 'delete' && subjectOf(entry.url) === subjectOf(url))) {
            item.baseUpdatedAt = earlier.baseUpdatedAt || item.baseUpdatedAt;
            await removeQueuedWrite(earlier.id);
        }
    } else if (kind === 'update' && about && !hasOperators(item.data)) {
        if (record && !isNew) item.base = Object.fromEntries(Object.keys(item.data || {}).map((field) => [field, record[field] ?? null]));
        // Several changes to the same record are sent as one.
        const earlier = queue.filter((entry) => waits(entry) && entry.kind === 'update' && entry.type === type && recordOf(entry.url).id === about.id && !hasOperators(entry.data)).pop();
        if (earlier) {
            item.data = { ...earlier.data, ...item.data };
            if (item.base) item.base = { ...item.base, ...earlier.base };
            item.baseUpdatedAt = earlier.baseUpdatedAt;
            if (earlier.method === 'put') item.method = 'put';
            await dbDelete(QUEUE_STORE, earlier.id);
        }
    }
    await saveQueuedWrite({ ...item, timestamp: nextTime() });
    return kind === 'delete' ? {} : { ...record, ...data, _pending: true };
};

/** Whether a request has to wait its turn: it needs something that is not sent yet, or an earlier change of the same record is waiting. */
export const mustWait = async (request) => {
    if (hasTempId({ url: request.url, data: request.data })) return true;
    const queue = await getQueuedWrites();
    return queue.some((item) => !item.status && subjectOf(item.url) === subjectOf(request.url) && (recordOf(request.url) || subjectOf(request.url).includes('/')));
};
