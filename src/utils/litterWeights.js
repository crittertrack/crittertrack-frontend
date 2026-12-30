// Weights of a litter: reading them from the animals, adding a weighing, and noticing a pup that falls behind.
// An animal keeps its weights in growthRecords, in its own unit (measurementUnits.weight).

const listOf = (data) => {
    if (Array.isArray(data)) return data.filter(Boolean);
    try { const parsed = JSON.parse(data); return Array.isArray(parsed) ? parsed.filter(Boolean) : []; } catch { return []; }
};

export const WEIGHT_UNITS = ['g', 'kg', 'oz', 'lb'];
const GRAMS = { g: 1, kg: 1000, oz: 28.349523125, lb: 453.59237 };
const DAY = 86400000;

export const unitOf = (animal) => (GRAMS[animal?.measurementUnits?.weight] ? animal.measurementUnits.weight : 'g');
const round = (value) => parseFloat(value.toFixed(3));
export const fromGrams = (grams, unit) => round(grams / GRAMS[unit]);
/** "12,5" and "12.5" both count. Null when it is not a weight. */
export const readWeight = (text) => {
    const value = String(text ?? '').trim().replace(',', '.');
    return /^\d+(\.\d+)?$/.test(value) && Number(value) > 0 ? Number(value) : null;
};
const dayOf = (record) => String(record?.date || '').slice(0, 10);

/** [{ date, grams }] of an animal, oldest first, one for each day. */
export const readingsOf = (animal) => {
    const byDay = new Map();
    listOf(animal?.growthRecords).forEach((record) => {
        const weight = readWeight(record?.weight);
        if (weight && /^\d{4}-\d{2}-\d{2}$/.test(dayOf(record))) byDay.set(dayOf(record), weight * GRAMS[unitOf(animal)]);
    });
    return [...byDay].map(([date, grams]) => ({ date, grams })).sort((a, b) => a.date.localeCompare(b.date));
};

/** What to save for an animal that weighed `weight` (in `unit`) on `date`. A weight of that same day is replaced. */
export const withWeight = (animal, { date, weight, unit }) => {
    const records = listOf(animal.growthRecords);
    // An animal without measurements takes over the unit that is used now.
    const own = records.length ? unitOf(animal) : unit;
    const text = String(own === unit ? weight : fromGrams(weight * GRAMS[unit], own));
    const at = records.map(dayOf).lastIndexOf(date);
    const growthRecords = at >= 0
        ? records.map((record, index) => (index === at ? { ...record, weight: text } : record))
        : [...records, { id: `${Date.now()}-${animal.id_public}`, date, weight: text, length: null, height: null, chestGirth: null, bcs: null, notes: '' }];
    return { growthRecords, ...(records.length ? {} : { measurementUnits: { length: 'cm', ...animal.measurementUnits, weight: own } }) };
};

const median = (values) => {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const LIGHT = 0.75; // lighter than this part of the others
const GROWING = 0.03; // the others gained at least this part since the time before
const YOUNG_DAYS = 42; // until then males and females weigh about the same

/**
 * { id: { kind: 'stalled' | 'light', percent } } for the animals that fell behind at the last weighing.
 *   stalled  did not gain weight, while the others did
 *   light    at least a quarter lighter than the others. Grown animals are only compared with their own sex.
 */
export const fallingBehind = (animals, birthDate) => {
    const all = animals.map((animal) => ({ id: animal.id_public, sex: animal.gender, readings: readingsOf(animal) })).filter((pup) => pup.readings.length);
    const lastDay = all.map((pup) => pup.readings[pup.readings.length - 1].date).sort().pop();
    const weighed = all.filter((pup) => pup.readings[pup.readings.length - 1].date === lastDay).map((pup) => {
        const [now, before] = [...pup.readings].reverse();
        return { ...pup, now: now.grams, gain: before ? (now.grams - before.grams) / before.grams : null };
    });
    const age = birthDate && lastDay ? (new Date(lastDay) - new Date(String(birthDate).slice(0, 10))) / DAY : Infinity;
    const result = {};
    weighed.forEach((pup) => {
        const others = weighed.filter((other) => other !== pup);
        const gains = others.map((other) => other.gain).filter((gain) => gain !== null);
        if (pup.gain !== null && pup.gain <= 0 && gains.length && median(gains) >= GROWING) {
            result[pup.id] = { kind: 'stalled' };
            return;
        }
        const alike = age <= YOUNG_DAYS ? others : others.filter((other) => other.sex === pup.sex);
        if (alike.length < 2) return;
        const part = pup.now / median(alike.map((other) => other.now));
        if (part < LIGHT) result[pup.id] = { kind: 'light', percent: Math.round((1 - part) * 100) };
    });
    return result;
};
