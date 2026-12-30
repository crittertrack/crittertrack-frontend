// Shared IndexedDB connection for the offline layer. offlineCache.js (GET response cache), offlineQueue.js
// (what still has to be sent) and offlineImageCache.js (photo blobs) all use this single connection: a second
// connection could make a later `indexedDB.open()` hang. For the same reason the version stays 1; a tab that is
// still open on an older build would block an upgrade.
export const DB_NAME = 'crittertrack-app-cache';
export const DB_VERSION = 1;
export const CACHE_STORE = 'apiCache';
export const QUEUE_STORE = 'writeQueue';
export const IMAGE_STORE = 'imageCache';

let dbPromise = null;

export const openDb = () => {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB unavailable'));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(CACHE_STORE)) db.createObjectStore(CACHE_STORE);
            if (!db.objectStoreNames.contains(QUEUE_STORE)) db.createObjectStore(QUEUE_STORE, { keyPath: 'id' });
            if (!db.objectStoreNames.contains(IMAGE_STORE)) db.createObjectStore(IMAGE_STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => { dbPromise = null; reject(request.error); };
    });
    return dbPromise;
};

const run = async (store, mode, action) => {
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const request = action(tx.objectStore(store));
        tx.oncomplete = () => resolve(request?.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });
};

export const dbGet = (store, key) => run(store, 'readonly', (s) => s.get(key));
export const dbGetAll = (store) => run(store, 'readonly', (s) => s.getAll());
export const dbKeys = (store) => run(store, 'readonly', (s) => s.getAllKeys());
export const dbPut = (store, value, key) => run(store, 'readwrite', (s) => (key === undefined ? s.put(value) : s.put(value, key)));
export const dbDelete = (store, key) => run(store, 'readwrite', (s) => s.delete(key));
