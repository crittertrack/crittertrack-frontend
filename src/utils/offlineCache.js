// GET response cache: lets apiClient serve last-known data when a request fails due to no network, instead of
// every page showing an empty/error state while offline. Failures are never fatal (best effort).
import { CACHE_STORE, dbDelete, dbGet, dbKeys, dbPut } from './offlineDb';
import { currentUserId } from './offlineUser';

const PREFIX = 'user:';
const keyFor = (key) => `${PREFIX}${currentUserId() || '-'}|${key}`;

export const cacheSet = async (key, data) => {
    try { await dbPut(CACHE_STORE, { data, timestamp: Date.now() }, keyFor(key)); } catch { /* best effort */ }
};

export const cacheGet = async (key) => {
    try { return (await dbGet(CACHE_STORE, keyFor(key))) || null; } catch { return null; }
};

/** Removes what older versions saved without an account. */
export const removeUnownedCache = async () => {
    try {
        const old = (await dbKeys(CACHE_STORE)).filter((key) => !String(key).startsWith(PREFIX));
        await Promise.all(old.map((key) => dbDelete(CACHE_STORE, key)));
    } catch { /* tried again next time */ }
};
