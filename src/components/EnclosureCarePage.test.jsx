import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import apiClient from '../utils/apiClient';
import i18n from '../i18n';
import EnclosureCarePage from './EnclosureCarePage';

jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }), { virtual: true });
jest.mock('../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() } }));

const mouse = (id, rest) => ({ id_public: id, name: id, enclosureId: 'e1', status: 'Pet', growthRecords: [{ id: '1', date: '2026-01-01', weight: '30' }], dietSupplies: [{ id: 's1', quantity: 5, unit: 'g' }], lastFedDate: '2026-01-02T08:00:00.000Z', ...rest });
let enclosure;
let animals;
beforeEach(async () => {
    localStorage.clear();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await i18n.changeLanguage('en');
    enclosure = { _id: 'e1', name: 'Cage 12', cleaningTasks: [{ _id: 't1', taskName: 'Bedding', frequency: 7, lastDoneDate: '2026-01-01T00:00:00.000Z' }, { _id: 't2', taskName: 'Bottle' }] };
    animals = [mouse('Ann'), mouse('Bea')];
    apiClient.get.mockImplementation(async (url) => ({ data: url === '/animals' ? animals : url === '/supplies' ? [{ _id: 's1', name: 'Mix', category: 'Food', unit: 'g' }] : enclosure }));
    apiClient.post.mockImplementation(async (url) => ({ data: url.includes('/feeding') ? { usageId: `u-${url.split('/')[2]}` } : { usageIds: ['u-task'] } }));
    [apiClient.put, apiClient.patch, apiClient.delete].forEach((call) => call.mockImplementation(async () => ({ data: {} })));
});
afterEach(() => jest.restoreAllMocks());
const open = async () => { render(<EnclosureCarePage enclosureId="e1" />); await screen.findByText('Cage 12'); };
const click = (name) => fireEvent.click(screen.getByRole('button', { name }));

test('"All done" feeds everyone and does the due tasks only, and each can be undone', async () => {
    await open();
    click('All done');
    await screen.findByText('Everything is done here for now.');
    expect(apiClient.post.mock.calls).toEqual([['/animals/Ann/feeding', { supplyId: 's1' }], ['/animals/Bea/feeding', { supplyId: 's1' }], ['/enclosures/e1/tasks/t1/complete', {}]]);

    fireEvent.click(screen.getAllByRole('button', { name: 'Undo' })[0]);
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledWith('/animals/Bea', { lastFedDate: '2026-01-02T08:00:00.000Z' }));
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Undo' })).toHaveLength(1));
    expect(apiClient.delete.mock.calls.map(([url]) => url)).toEqual(['/supplies/usage/u-Ann', '/supplies/usage/u-Bea']);

    click('Undo');
    await waitFor(() => expect(apiClient.patch).toHaveBeenCalled());
    expect(apiClient.patch.mock.calls[0][1].cleaningTasks).toEqual([{ ...enclosure.cleaningTasks[0], snoozedUntil: null }, enclosure.cleaningTasks[1]]);
});

test('leaves an animal out, takes food from the stock when asked, and names what failed', async () => {
    animals.push(mouse('Cis'));
    apiClient.post.mockImplementation(async (url) => { if (url.includes('Cis')) throw new Error('x'); return { data: {} }; });
    await open();
    fireEvent.click(screen.getByLabelText('Also take the food out of my stock'));
    click('Choose animals');
    fireEvent.click(screen.getByLabelText(/^Ann/));
    click('Fed');
    expect((await screen.findByRole('alert')).textContent).toContain('Cis');
    expect(apiClient.post.mock.calls).toEqual([['/animals/Bea/feeding', { supplyId: 's1', quantity: 5, quantityUnit: 'g' }], ['/animals/Cis/feeding', { supplyId: 's1', quantity: 5, quantityUnit: 'g' }]]);
});

test('a weight is added to the newest known weights', async () => {
    await open();
    animals = [mouse('Ann', { growthRecords: [{ id: '1', date: '2026-01-01', weight: '30' }, { id: '2', date: '2026-01-05', weight: '31' }] }), animals[1]];
    fireEvent.change(screen.getByLabelText('Weight of Ann'), { target: { value: '32,5' } });
    fireEvent.change(screen.getByLabelText('Weight of Bea'), { target: { value: 'abc' } });
    expect(screen.getByRole('button', { name: 'Save weights' }).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Weight of Bea'), { target: { value: '' } });
    click('Save weights');
    await screen.findByText('1 weight saved');
    expect(apiClient.put).toHaveBeenCalledTimes(1);
    expect(apiClient.put.mock.calls[0][1].growthRecords.map((record) => record.weight)).toEqual(['30', '31', '32.5']);
});

test('without the known weights nothing can be weighed, so nothing is overwritten', async () => {
    animals = [mouse('Ann', { growthRecords: undefined })];
    await open();
    expect(screen.queryByLabelText('Weight of Ann')).toBeNull();
    expect(screen.getByText(/needs a connection/)).not.toBeNull();
});

test('an enclosure of somebody else', async () => {
    apiClient.get.mockImplementation(async () => { throw Object.assign(new Error('x'), { response: { status: 404 } }); });
    render(<EnclosureCarePage enclosureId="e1" />);
    expect((await screen.findByRole('alert')).textContent).toMatch(/another account/);
});
