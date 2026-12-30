import apiClient from './apiClient';
import { getDateLocale } from './dateLocale';

// The server accepts this many per request.
const MAX_PAIRS = 5000;
const MAX_ANIMALS = 1000;

/** Splits [{ sire, dam }] into requests. A request lists every animal once and refers to it by number. */
export const pairRequests = (pairs) => {
    const requests = [];
    let current;
    const start = () => { current = { animals: [], pairs: [], numbers: new Map() }; requests.push(current); };
    const numberOf = (id) => {
        if (!current.numbers.has(id)) { current.numbers.set(id, current.animals.length); current.animals.push(id); }
        return current.numbers.get(id);
    };
    pairs.forEach(({ sire, dam }) => {
        if (!current || current.pairs.length >= MAX_PAIRS || current.animals.length > MAX_ANIMALS - 2) start();
        current.pairs.push([numberOf(sire.id_public), numberOf(dam.id_public)]);
    });
    return requests.map(({ animals, pairs: numbers }) => ({ animals, pairs: numbers }));
};

/** Adds `coi` (percentage) to every { sire, dam }. */
export const withPairingCoi = async (pairs) => {
    const coi = [];
    for (const body of pairRequests(pairs)) {
        const { data } = await apiClient.post('/pairing-ideas/coi', body);
        coi.push(...data.coi);
    }
    return pairs.map((pair, i) => ({ ...pair, coi: coi[i] }));
};

export const formatCoi = (coi) => (typeof coi === 'number' ? `${coi.toLocaleString(getDateLocale(), { maximumFractionDigits: 2 })}%` : '–');
