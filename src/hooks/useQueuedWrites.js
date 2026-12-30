// Everything that was added or changed on this device and still has to be sent (see utils/offlineQueue.js).
// One shared copy for the whole app, so that every badge can use it without reading the storage again.
import { useSyncExternalStore } from 'react';
import { getQueuedWrites } from '../utils/offlineQueue';
import { subjectOf } from '../utils/offlineRecords';

const EMPTY = { queue: [], ids: new Set() };
let current = EMPTY;
const listeners = new Set();

const read = async () => {
    const queue = await getQueuedWrites();
    if (!queue.length && !current.queue.length) return;
    current = queue.length ? { queue, ids: new Set(queue.flatMap((item) => [subjectOf(item.url).split('/')[1], item.data?.animalId_public, ...Object.values(item.temp || {})]).filter(Boolean)) } : EMPTY;
    listeners.forEach((listener) => listener());
};
const subscribe = (listener) => {
    if (!listeners.size) { window.addEventListener('offline-queue-changed', read); read(); }
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
        if (!listeners.size) window.removeEventListener('offline-queue-changed', read);
    };
};

export default function useQueuedWrites() {
    return useSyncExternalStore(subscribe, () => current).queue;
}

/** Whether something of this animal, litter or enclosure still has to be sent. */
export const useIsWaiting = (record) => {
    const { ids } = useSyncExternalStore(subscribe, () => current);
    return !!record && [record._id, record.id_public, record.litter_id_public].some((id) => id && ids.has(id));
};
