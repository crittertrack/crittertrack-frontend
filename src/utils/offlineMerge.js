// Combining a change that was made offline with what happened to the same record in the meantime.
//   base   = the values the user saw when changing them
//   mine   = what the user saved
//   theirs = what the server has now
// Only values that both sides changed, to something different, are a conflict.

const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const DATE = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:\d{2})?)?$/;

// Text that is the same for values that mean the same: 5 and "5", an empty text and nothing, a day and that day at midnight.
const canonical = (value) => {
    if (value === null || value === undefined || value === '' || value === false) return '';
    if (Array.isArray(value)) return value.length ? `[${value.map(canonical).join(',')}]` : '';
    if (isObject(value)) {
        const parts = Object.keys(value).filter((key) => key !== '_id' && key !== '__v').sort()
            .map((key) => [key, canonical(value[key])]).filter(([, text]) => text !== '');
        return parts.length ? `{${parts.map(([key, text]) => `${JSON.stringify(key)}:${text}`).join(',')}}` : '';
    }
    if (typeof value === 'string' && DATE.test(value)) {
        const time = new Date(value).getTime();
        if (!Number.isNaN(time)) return `d${time}`;
    }
    return JSON.stringify(String(value));
};
export const sameValue = (a, b) => canonical(a) === canonical(b);

// Worked out by the server; a difference is never worth a question.
const DERIVED = new Set(['healthStatus', 'isInTreatment', 'isQuarantine', 'lifeStage', 'inbreedingCoefficient', 'history']);
// Dates of something that was done: the last time counts.
const LATEST = new Set(['lastDoneDate', 'lastFedDate']);
const META = new Set(['_id', '__v', 'createdAt', 'updatedAt', 'creatorId']);
const CONFLICT = Symbol('conflict');

const later = (a, b) => (new Date(a || 0) >= new Date(b || 0) ? a : b);

const mergeValue = (field, base, mine, theirs) => {
    if (sameValue(mine, base)) return theirs;
    if (sameValue(theirs, base) || sameValue(theirs, mine)) return mine;
    if (LATEST.has(field)) return later(mine, theirs);
    if ([base, mine, theirs].every((value) => value === null || value === undefined || value === '' || Array.isArray(value))) {
        const list = mergeLists(base || [], mine || [], theirs || []);
        return list === CONFLICT && DERIVED.has(field) ? mine : list;
    }
    if (isObject(mine) && isObject(theirs)) return mergeObjects(isObject(base) ? base : {}, mine, theirs);
    return DERIVED.has(field) ? mine : CONFLICT;
};

const mergeObjects = (base, mine, theirs) => {
    const result = { ...theirs };
    for (const key of Object.keys(mine)) {
        const value = mergeValue(key, base[key], mine[key], theirs[key]);
        if (value === CONFLICT) return CONFLICT;
        result[key] = value;
    }
    return result;
};

// Weights, tasks, offspring …: what was added on either side is kept.
const mergeLists = (base, mine, theirs) => {
    const keyOf = (item) => (isObject(item) && (item._id || item.id) ? `#${item._id || item.id}` : canonical(item));
    const index = (list) => new Map(list.map((item) => [keyOf(item), item]));
    const [before, my, their] = [base, mine, theirs].map(index);
    const result = [];
    for (const [key, item] of their) {
        if (my.has(key)) {
            const value = isObject(item) ? mergeObjects(before.get(key) || {}, my.get(key), item) : item;
            if (value === CONFLICT) return CONFLICT;
            result.push(value);
        } else if (!before.has(key)) result.push(item); // added by the other side
        else if (!sameValue(before.get(key), item)) return CONFLICT; // removed here, changed there
    }
    for (const [key, item] of my) {
        if (their.has(key)) continue;
        if (!before.has(key)) result.push(item); // added here
        else if (!sameValue(before.get(key), item)) return CONFLICT; // changed here, removed there
    }
    return result;
};

/**
 * { data, conflicts: [{ field, mine, theirs }] }. `data` is what can be sent without asking. Values the user did
 * not change are sent along as they are on the server now, because the server also looks at the combination.
 */
export const mergeChange = (base, mine, theirs) => {
    const data = {};
    const conflicts = [];
    Object.keys(mine).forEach((field) => {
        if (META.has(field)) return;
        const [before, my, their] = [base[field], mine[field], theirs[field]];
        if (their === undefined || sameValue(my, their)) { data[field] = my; return; }
        const value = mergeValue(field, before, my, their);
        if (value === CONFLICT) conflicts.push({ field, mine: my ?? null, theirs: their ?? null });
        else data[field] = value;
    });
    return { data, conflicts };
};
