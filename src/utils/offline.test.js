// The whole offline chain (apiClient, queue, sync) against a small server that can be switched off.
import apiClient from './apiClient';
import { discardQueuedWrite, getQueuedWrites } from './offlineQueue';
import { resolveConflict, retryWrite, sendWaiting } from './offlineSync';

const mockStores = {};
jest.mock('./offlineDb', () => {
    const of = (name) => { mockStores[name] = mockStores[name] || new Map(); return mockStores[name]; };
    const copy = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
    return {
        CACHE_STORE: 'apiCache', QUEUE_STORE: 'writeQueue', IMAGE_STORE: 'imageCache',
        dbGet: async (store, key) => copy(of(store).get(key)),
        dbGetAll: async (store) => [...of(store).values()].map(copy),
        dbKeys: async (store) => [...of(store).keys()],
        dbPut: async (store, value, key) => { of(store).set(key ?? value.id, copy(value)); },
        dbDelete: async (store, key) => { of(store).delete(key); },
    };
});

let server;
const signIn = (id) => localStorage.setItem('authToken', `x.${btoa(JSON.stringify({ user: { id } }))}.x`);

const makeServer = () => {
    const state = {
        online: true, loseAnswer: false, log: [], seen: {}, counter: 0, refuse: null,
        animals: [
            { _id: 'a1', id_public: 'CTC1', name: 'Pip', color: 'Black', isOwned: true, updatedAt: '2026-01-01T00:00:00Z', growthRecords: [{ _id: 'g1', weight: 20 }] },
            { _id: 'a2', id_public: 'CTC2', name: 'Moos', isOwned: true, updatedAt: '2026-01-01T00:00:00Z' },
        ],
        litters: [], enclosures: [{ _id: 'e1', name: 'Cage 1', notes: '', cleaningTasks: [{ _id: 't1', taskName: 'Clean', lastDoneDate: '2026-01-01T10:00:00Z' }] }],
    };
    const bump = (record, data) => Object.assign(record, data, { updatedAt: new Date(2026, 5, 1, 0, 0, (state.counter += 1)).toISOString() });
    const handle = (method, path, data) => {
        const [, type, id, part, taskId] = path.split('/');
        const list = state[type];
        if (!list) return [200, []];
        if (method === 'get' && !id) return [200, list];
        const record = list.find((entry) => entry._id === id || entry.id_public === id);
        if (method !== 'get') state.log.push([method, path, data]);
        if (state.refuse) return state.refuse;
        if (method === 'post') {
            const { clientRequestId, ...body } = data;
            if (state.seen[clientRequestId]) return state.seen[clientRequestId];
            let result;
            if (!id) {
                const number = (state.counter += 1);
                const created = { ...body, _id: `real${number}`, ...(type === 'animals' ? { id_public: `CTC10${number}` } : { litter_id_public: `CTL${number}` }) };
                list.push(created);
                result = [201, type === 'litters' ? { litterId_backend: created._id, litter_id_public: created.litter_id_public } : created];
            } else if (part === 'feeding') { bump(record, { lastFedDate: body.occurredAt }); result = [200, {}]; }
            else { record.cleaningTasks.find((task) => task._id === taskId).lastDoneDate = body.occurredAt; result = [200, {}]; }
            state.seen[clientRequestId] = result;
            return result;
        }
        if (!record) return [404, { message: 'Animal not found' }];
        if (method === 'delete') { list.splice(list.indexOf(record), 1); return [200, {}]; }
        if (method !== 'get') bump(record, data);
        return [200, record];
    };
    state.adapter = async (config) => {
        if (!state.online) throw Object.assign(new Error('Network Error'), { config, code: 'ERR_NETWORK' });
        const [status, data] = JSON.parse(JSON.stringify(handle(config.method, config.url.split('?')[0], config.data ? JSON.parse(config.data) : undefined)));
        if (state.loseAnswer) { state.online = false; state.loseAnswer = false; throw Object.assign(new Error('Network Error'), { config, code: 'ERR_NETWORK' }); }
        const response = { status, data, headers: {}, config };
        if (status >= 400) throw Object.assign(new Error('refused'), { config, response });
        return response;
    };
    state.find = (id) => state.animals.find((animal) => animal.id_public === id);
    return state;
};

const animals = async () => (await apiClient.get('/animals')).data;
const names = async () => (await animals()).map(({ name }) => name).sort();
const goOffline = async () => {
    await Promise.all(['/animals', '/litters', '/enclosures'].map((url) => apiClient.get(url)));
    await new Promise((resolve) => setTimeout(resolve, 5));
    server.online = false;
};
const goOnline = async () => { server.online = true; server.log.length = 0; await sendWaiting(); };

beforeEach(() => {
    Object.values(mockStores).forEach((store) => store.clear());
    server = makeServer();
    apiClient.defaults.adapter = server.adapter;
    signIn('u1');
});

test('an animal added offline is shown right away and sent once, also when the answer got lost', async () => {
    await goOffline();
    const { data, queued } = await apiClient.post('/animals', { name: 'Nieuw', isOwned: true });
    expect(queued).toBe(true);
    expect(data.id_public).toMatch(/^TMP-/);
    expect(await names()).toEqual(['Moos', 'Nieuw', 'Pip']);
    expect((await animals()).find(({ name }) => name === 'Nieuw')._pending).toBe(true);
    expect((await apiClient.get(`/animals/any/${data.id_public}`)).data.name).toBe('Nieuw');
    expect((await apiClient.get('/animals?isOwned=false')).data.map(({ name }) => name)).not.toContain('Nieuw');

    // Searching a parent, for one of two sexes.
    server.find('CTC1').gender = 'Male';
    server.online = true;
    await goOffline();
    expect((await apiClient.get('/animals?name=pi&gender=Male&gender=Unknown')).data.map(({ name }) => name)).toEqual(['Pip']);
    expect((await apiClient.get('/animals?name=pi&gender=Female')).data).toEqual([]);

    server.online = true; server.loseAnswer = true;
    await sendWaiting();
    expect(await getQueuedWrites()).toHaveLength(1);
    await goOnline();
    expect(await getQueuedWrites()).toHaveLength(0);
    expect(server.animals.filter(({ name }) => name === 'Nieuw')).toHaveLength(1);
    expect((await animals()).some((animal) => animal._pending)).toBe(false);
    // An open page still has the temporary id.
    expect((await apiClient.get(`/animals/${data.id_public}`)).data.name).toBe('Nieuw');
});

test('a request that lost its answer online is not done twice', async () => {
    await goOffline();
    server.online = true; server.loseAnswer = true;
    expect((await apiClient.post('/animals', { name: 'Eén' })).queued).toBe(true);
    await goOnline();
    expect(server.animals.filter(({ name }) => name === 'Eén')).toHaveLength(1);
});

test('a litter with new parents and young gets the real ids', async () => {
    await goOffline();
    const mother = (await apiClient.post('/animals', { name: 'Moeder' })).data;
    const litter = (await apiClient.post('/litters', { damId_public: mother.id_public, sireId_public: 'CTC1' })).data;
    const young = (await apiClient.post('/animals', { name: 'Jong', damId_public: mother.id_public })).data;
    await apiClient.put(`/litters/${litter.litterId_backend}`, { offspringIds_public: [young.id_public] });
    const shown = (await apiClient.get('/litters')).data[0];
    expect(shown.dam.name).toBe('Moeder');
    expect(shown.sire.name).toBe('Pip');
    expect((await apiClient.get(`/litters/${litter.litter_id_public}/offspring`)).data.map(({ name }) => name)).toEqual(['Jong']);
    await goOnline();
    const real = Object.fromEntries(server.animals.map((animal) => [animal.name, animal]));
    expect(server.litters[0]).toMatchObject({ damId_public: real.Moeder.id_public, offspringIds_public: [real.Jong.id_public] });
    expect(real.Jong.damId_public).toBe(real.Moeder.id_public);
    expect(JSON.stringify(server.log)).not.toContain('TMP-');
    expect(await getQueuedWrites()).toHaveLength(0);
});

test('changes to different things are combined, also two weights', async () => {
    await goOffline();
    await apiClient.put('/animals/CTC1', { name: 'Pip', color: 'Blue', growthRecords: [{ _id: 'g1', weight: 20 }, { id: 'mine', weight: 25 }] });
    await apiClient.put('/animals/CTC1', { name: 'Pip', color: 'Dove' });
    expect(await getQueuedWrites()).toHaveLength(1);
    Object.assign(server.find('CTC1'), { name: 'Pippa', growthRecords: [{ _id: 'g1', weight: 20 }, { _id: 'g2', weight: 23 }] });
    await goOnline();
    expect(server.find('CTC1')).toMatchObject({ name: 'Pippa', color: 'Dove' });
    expect(server.find('CTC1').growthRecords.map(({ weight }) => weight)).toEqual([20, 23, 25]);
});

test.each([['mine', 'Blue'], ['theirs', 'Red']])('both changed the same: the user chooses %s', async (choice, color) => {
    await goOffline();
    await apiClient.put('/animals/CTC1', { color: 'Blue', name: 'Pipje' });
    expect((await animals()).find(({ id_public }) => id_public === 'CTC1').color).toBe('Blue');
    server.find('CTC1').color = 'Red';
    await goOnline();
    const [item] = await getQueuedWrites();
    expect(item).toMatchObject({ status: 'conflict', name: 'Pip', conflicts: [{ field: 'color', mine: 'Blue', theirs: 'Red' }] });
    expect(server.find('CTC1')).toMatchObject({ color: 'Red', name: 'Pip' });
    expect((await animals()).find(({ id_public }) => id_public === 'CTC1').color).toBe('Red');
    await resolveConflict(item, { color: choice });
    expect(server.find('CTC1')).toMatchObject({ color, name: 'Pipje' });
    expect(await getQueuedWrites()).toHaveLength(0);
});

test('removing something that was changed elsewhere is asked first', async () => {
    await goOffline();
    await apiClient.put('/animals/CTC1', { color: 'Blue' });
    await apiClient.delete('/animals/CTC1');
    await apiClient.delete('/animals/CTC2');
    expect(await names()).toEqual([]);
    server.find('CTC1').updatedAt = '2026-02-01T00:00:00Z';
    await goOnline();
    expect(server.animals.map(({ name }) => name)).toEqual(['Pip']);
    const [item] = await getQueuedWrites();
    expect(item).toMatchObject({ kind: 'delete', status: 'conflict' });
    await resolveConflict(item, { remove: true });
    expect(server.animals).toHaveLength(0);
});

test('removing something that was only added here sends nothing', async () => {
    await goOffline();
    const { data } = await apiClient.post('/animals', { name: 'Fout' });
    await apiClient.post('/litters', { damId_public: data.id_public });
    await apiClient.post(`/animals/${data.id_public}/feeding`, {});
    await apiClient.delete(`/animals/${data.id_public}`);
    expect((await getQueuedWrites()).map(({ type, data: rest }) => [type, rest.damId_public])).toEqual([['litters', null]]);
});

test('a task keeps the moment it was done, survives a change of the enclosure and can be undone', async () => {
    await goOffline();
    await apiClient.post('/enclosures/e1/tasks/t1/complete', {});
    const [enclosure] = (await apiClient.get('/enclosures')).data;
    const done = enclosure.cleaningTasks[0].lastDoneDate;
    expect(new Date(done).getFullYear()).toBeGreaterThan(2025);
    expect(enclosure._pending).toBe(true);
    await apiClient.put('/enclosures/e1', { name: 'Cage 1', notes: 'new', cleaningTasks: enclosure.cleaningTasks });
    await goOnline();
    expect(server.enclosures[0]).toMatchObject({ notes: 'new', cleaningTasks: [{ lastDoneDate: done }] });

    await goOffline();
    await apiClient.post('/animals/CTC1/feeding', {});
    await apiClient.put('/animals/CTC1', { lastFedDate: null });
    await goOnline();
    expect(server.log).toEqual([]);
});

test('what the server refuses stays until the user decides', async () => {
    await goOffline();
    const { data } = await apiClient.post('/animals', { name: 'Geweigerd' });
    await apiClient.post(`/animals/${data.id_public}/feeding`, {});
    server.refuse = [400, { message: 'Name is not allowed' }];
    await goOnline();
    const queue = await getQueuedWrites();
    expect(queue.map(({ status }) => status)).toEqual(['failed', undefined]);
    expect(queue[0].message).toBe('Name is not allowed');
    expect(await names()).toContain('Geweigerd');
    server.refuse = null;
    await retryWrite(queue[0]);
    expect(await getQueuedWrites()).toHaveLength(0);
    expect(server.animals.find(({ name }) => name === 'Geweigerd').lastFedDate).toBeTruthy();
});

test('a server that is restarting is tried again later, an error of the server at most three times', async () => {
    await goOffline();
    await apiClient.post('/animals', { name: 'Later' });
    server.refuse = [503, {}];
    for (let i = 0; i < 4; i += 1) await goOnline();
    expect((await getQueuedWrites())[0].status).toBeUndefined();
    server.refuse = [500, { message: 'Broken' }];
    for (let i = 0; i < 3; i += 1) await goOnline();
    expect((await getQueuedWrites())[0].status).toBe('failed');
    await discardQueuedWrite((await getQueuedWrites())[0].id);
    expect(await names()).not.toContain('Later');
});

test('nothing goes to another account, and passwords and photos are never kept', async () => {
    await goOffline();
    await apiClient.put('/animals/CTC1', { color: 'Blue' });
    await expect(apiClient.put('/auth/change-password', { newPassword: 'secret' })).rejects.toThrow();
    await expect(apiClient.post('/upload', new FormData())).rejects.toThrow();
    await expect(apiClient.post('/messages/send', { message: 'x' })).rejects.toThrow();
    expect(JSON.stringify([...mockStores.writeQueue.values()])).not.toContain('secret');
    signIn('u2');
    expect(await getQueuedWrites()).toHaveLength(0);
    await expect(apiClient.get('/animals')).rejects.toThrow();
    await goOnline();
    expect(server.log).toEqual([]);
    signIn('u1');
    await goOnline();
    expect(server.find('CTC1').color).toBe('Blue');
});

test('a request the page stopped itself is not kept', async () => {
    const stop = new AbortController();
    apiClient.defaults.adapter = async (config) => { throw Object.assign(new Error('canceled'), { config, code: 'ERR_CANCELED' }); };
    await expect(apiClient.put('/animals/CTC1', { color: 'Blue' }, { signal: stop.signal })).rejects.toThrow('canceled');
    expect(await getQueuedWrites()).toHaveLength(0);
});

test('a weight that still has to be sent shows up in the offspring of the litter', () => {
    const { answerWithWaiting: answer } = jest.requireActual('./offlineRecords');
    const waiting = [{ kind: 'update', type: 'animals', method: 'put', url: '/animals/CTC7', data: { growthRecords: [{ weight: '9' }] } }];
    const shown = answer('/litters/CTL-1/offspring', {}, [{ id_public: 'CTC7' }, { id_public: 'CTC8' }], waiting);
    expect(shown[0].growthRecords).toEqual([{ weight: '9' }]);
    expect(shown[1]).toEqual({ id_public: 'CTC8' });
});
