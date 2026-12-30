// What a request is about, and how waiting changes look on top of the last known data. No storage or network here.

export const TEMP_ID = /TMP-[0-9A-Z]{8}/g;
export const hasTempId = (value) => typeof value === 'string' ? /TMP-[0-9A-Z]{8}/.test(value) : /TMP-[0-9A-Z]{8}/.test(JSON.stringify(value) || '');
const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const random = (length, letters) => Array.from({ length }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
export const newTempId = () => `TMP-${random(8, LETTERS)}`;
export const newRequestId = () => random(24, LETTERS);
const newObjectId = () => random(24, '0123456789abcdef');

/** Replaces temporary ids by the real ones, anywhere in a text or object. */
export const replaceIds = (value, ids) => {
    if (value === undefined || value === null || !hasTempId(value)) return value;
    const replace = (text) => text.replace(TEMP_ID, (id) => ids[id] || id);
    return typeof value === 'string' ? replace(value) : JSON.parse(replace(JSON.stringify(value)));
};

export const splitUrl = (url, params) => {
    const [path, query = ''] = String(url || '').split('?');
    const search = new URLSearchParams(query);
    const found = Object.fromEntries([...search.keys()].map((key) => [key, search.getAll(key)])); // a name can occur twice
    return { path: decodeURIComponent(path.replace(/\/+$/, '')), params: { ...found, ...params } };
};

const RECORD_ROUTES = { animals: /^\/animals\/((?:CTC|TMP-)[^/]+)$/, litters: /^\/litters\/([^/]+)$/, enclosures: /^\/enclosures\/((?!assign-animal)[^/]+)$/ };
export const LISTS = { animals: '/animals', litters: '/litters', enclosures: '/enclosures' };
export const TASKS = '/users/general-tasks';

/** { type, id } of the animal, litter or enclosure a url is about, or null. */
export const recordOf = (url) => {
    const { path } = splitUrl(url);
    if (path === TASKS) return { type: 'tasks', id: 'own' };
    for (const [type, pattern] of Object.entries(RECORD_ROUTES)) {
        const match = path.match(pattern);
        if (match) return { type, id: match[1] };
    }
    return null;
};
/** The part of the url that says which record a request belongs to, also for things below it such as a feeding. */
export const subjectOf = (url) => splitUrl(url).path.split('/').slice(1, 3).join('/');
export const isRecord = (type, record, id) => !!record && [record._id, type === 'animals' ? record.id_public : record.litter_id_public].includes(id);

// Things that can be added without internet. The rest (photos, messages, transfers …) needs a connection.
const CREATES = [
    { type: 'animals', path: /^\/animals$/ },
    { type: 'litters', path: /^\/litters$/ },
    { type: 'enclosures', path: /^\/enclosures$/ },
    { type: 'feeding', path: /^\/animals\/([^/]+)\/feeding$/ },
    { type: 'taskDone', path: /^\/enclosures\/([^/]+)\/tasks\/([^/]+)\/complete$/ },
    { type: 'contact', path: /^\/contacts\/[^/]+\/assign-animal$/ },
    { type: 'option', path: /^\/appearance-options$/ },
];
// Never kept on the device: passwords, account and management actions.
const NEVER = /^\/(auth|admin|moderat|two-factor|2fa|account|users\/account|push|email-digest)/i;
const isPlain = (data) => data === undefined || data === null || (typeof data === 'object' && Object.getPrototypeOf(data) === Object.prototype);

/** How a request can wait: { kind: 'create'|'update'|'delete', type }, or null when it needs a connection. */
export const waitingKind = (method, url, data) => {
    const { path } = splitUrl(url);
    if (NEVER.test(path) || !isPlain(data)) return null;
    if (method === 'post') {
        const found = CREATES.find((create) => create.path.test(path));
        return found ? { kind: 'create', type: found.type } : null;
    }
    if (method === 'delete') return { kind: 'delete', type: recordOf(url)?.type || 'other' };
    return ['put', 'patch'].includes(method) ? { kind: 'update', type: recordOf(url)?.type || 'other' } : null;
};

/** Temporary ids for what is created, and an id for each new task so that it can be ticked off right away. */
export const prepareCreate = (type, data, now = new Date()) => {
    const body = { ...data };
    const temp = {};
    if (['animals', 'litters', 'enclosures'].includes(type)) temp._id = newTempId();
    if (type === 'animals') temp.id_public = newTempId();
    if (type === 'litters') temp.litter_id_public = newTempId();
    if (type === 'feeding' || type === 'taskDone') body.occurredAt = now.toISOString();
    return { body: withTaskIds(body), temp };
};
export const withTaskIds = (data) => (Array.isArray(data?.cleaningTasks)
    ? { ...data, cleaningTasks: data.cleaningTasks.map((task) => (task._id ? task : { ...task, _id: newObjectId() })) } : data);

/** The real ids the server gave, by temporary id. */
export const realIds = (type, temp, response) => {
    const real = type === 'litters' ? { _id: response?.litterId_backend, litter_id_public: response?.litter_id_public } : response || {};
    return Object.fromEntries(Object.entries(temp || {}).filter(([key]) => real[key]).map(([key, id]) => [id, real[key]]));
};

const pathOf = (item) => splitUrl(item.url).path;
const shown = (item) => !item.status || item.kind === 'create'; // a held change is not shown: the page has the data of the server
export const hasOperators = (data) => Object.keys(data || {}).some((key) => key.startsWith('$'));

const changeOf = (item, type, record) => {
    const { data = {}, method } = item;
    if (item.type === type && item.kind === 'update' && isRecord(type, record, recordOf(item.url).id)) {
        const push = Object.fromEntries(Object.entries(data.$push || {}).map(([key, value]) => [key, [...(record[key] || []), value]]));
        const { $push, $set, $pull, $addToSet, ...plain } = data;
        return { ...record, ...plain, ...$set, ...push, _pending: true };
    }
    const path = pathOf(item);
    if (type === 'animals' && item.type === 'feeding' && path === `/animals/${record.id_public}/feeding`) return { ...record, lastFedDate: data.occurredAt, _pending: true };
    if (type === 'animals' && method === 'patch' && path === '/enclosures/assign-animal' && data.animalId_public === record.id_public) return { ...record, enclosureId: data.enclosureId || null, _pending: true };
    if (type === 'enclosures' && item.type === 'taskDone') {
        const [, , id, , taskId] = path.split('/');
        if (id !== record._id) return record;
        return { ...record, _pending: true, cleaningTasks: (record.cleaningTasks || []).map((task) => (task._id === taskId ? { ...task, lastDoneDate: data.occurredAt, snoozedUntil: null } : task)) };
    }
    return record;
};

/** A list of the server with everything that still has to be sent. */
export const listWithWaiting = (type, list, queue, animals = []) => {
    const items = queue.filter(shown);
    if (!Array.isArray(list) || !items.length) return list;
    const known = type === 'litters' ? listWithWaiting('animals', animals, queue) : [];
    const parent = (id) => known.find((animal) => animal.id_public === id) || null;
    let result = list;
    items.forEach((item) => {
        if (item.kind === 'create' && item.type === type) {
            const { clientRequestId, ...data } = item.data;
            result = [{
                ...data, ...item.temp, createdAt: new Date(item.timestamp).toISOString(), _pending: true, _new: true,
                ...(type === 'litters' ? { sire: parent(data.sireId_public), dam: parent(data.damId_public) } : {}),
            }, ...result];
        } else if (item.kind === 'delete' && item.type === type) result = result.filter((record) => !isRecord(type, record, recordOf(item.url).id));
        else result = result.map((record) => changeOf(item, type, record));
    });
    return result;
};

const fits = (record, params) => Object.entries(params).every(([key, wanted]) => {
    const values = [].concat(wanted).map(String);
    if (key === 'isOwned') return values.includes(String(record.isOwned !== false));
    if (['species', 'gender', 'status', 'id_public'].includes(key)) return values.includes(record[key]);
    if (key === 'birthdateBefore') return !record.birthDate || !values[0] || new Date(record.birthDate) <= new Date(values[0]);
    if (key === 'name') return [record.name, record.prefix, record.suffix, record.breederAssignedId, record.id_public].some((text) => String(text || '').toLowerCase().includes(values[0].toLowerCase()));
    return true;
});

/** For the photo part of a form: { url, skipped }. Without internet the rest of the form is saved without the photo. */
export const uploadIfOnline = async (upload) => {
    try {
        return { url: (await upload()).data?.url || null, skipped: false };
    } catch (error) {
        if (error.response) throw error;
        return { url: null, skipped: true };
    }
};

const anyAnimal = (url) => String(url).replace(/^\/animals\/any\//, '/animals/');

/** Puts waiting changes on top of the answer to a GET. `lists` = last known { animals, litters, enclosures }. */
export const answerWithWaiting = (url, extraParams, data, queue, lists = {}) => {
    if (!queue.length) return data;
    const { path, params } = splitUrl(anyAnimal(url), extraParams);
    const type = Object.keys(LISTS).find((name) => LISTS[name] === path);
    if (type) {
        const result = listWithWaiting(type, data, queue, lists.animals);
        return Array.isArray(result) ? result.filter((record) => !record._pending || (fits(record, params) && !(type === 'animals' && record.archived))) : result;
    }
    if (path === TASKS) {
        const change = queue.filter((item) => item.type === 'tasks' && shown(item)).pop();
        return change ? { ...data, ...change.data } : data;
    }
    if (/^\/litters\/[^/]+\/offspring$/.test(path) && Array.isArray(data)) {
        const items = queue.filter((item) => shown(item) && item.kind !== 'create');
        return data.map((animal) => items.reduce((result, item) => changeOf(item, 'animals', result), animal));
    }
    const record = recordOf(anyAnimal(url));
    if (record && data && !Array.isArray(data) && queue.some(shown)) return queue.filter((item) => shown(item) && item.kind !== 'create').reduce((result, item) => changeOf(item, record.type, result), data);
    return data;
};

/** An answer for something that was not opened before, from the lists. Undefined when unknown. */
export const answerFromLists = (url, extraParams, queue, lists) => {
    const { path, params } = splitUrl(anyAnimal(url), extraParams);
    const [, collection, id, part, more] = path.split('/');
    if (LISTS[collection] === path && lists[collection]) return answerWithWaiting(path, params, lists[collection].filter((record) => fits(record, params)), queue, lists);
    if (!LISTS[collection] || !id || more) return undefined;
    const find = (type, wanted) => (listWithWaiting(type, lists[type] || [], queue, lists.animals) || []).find((record) => isRecord(type, record, wanted));
    if (!part) return find(collection, id);
    const litter = collection === 'litters' && part === 'offspring' ? find('litters', id) : null;
    return litter ? listWithWaiting('animals', lists.animals || [], queue).filter((animal) => (litter.offspringIds_public || []).includes(animal.id_public)) : undefined;
};

/** Removes temporary ids that will never become real from a waiting request. Null when it was about that record itself. */
export const withoutIds = (item, gone) => {
    if (gone.some((id) => item.url.includes(id))) return null;
    const clean = (value) => {
        if (Array.isArray(value)) return value.filter((entry) => !gone.includes(entry)).map(clean);
        if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([key]) => !gone.includes(key)).map(([key, entry]) => [key, clean(entry)]));
        return gone.includes(value) ? null : value;
    };
    return { ...item, data: clean(item.data) };
};
