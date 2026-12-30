import React from 'react';
import '../../../i18n';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import WeightsTab from './WeightsTab';
import apiClient from '../../../utils/apiClient';

jest.mock('../../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), put: jest.fn() } }));
jest.mock('../../../utils/offlineUser', () => ({ currentUserId: () => 'u1' }));

const pup = (id, rest) => ({ id_public: id, name: id, gender: 'Male', status: 'Pet', creatorId: 'u1', growthRecords: [{ id: '1', date: '2026-05-01', weight: '5' }], ...rest });
const setup = (offspring) => {
    const props = { onSaved: jest.fn(), onAddOffspring: jest.fn() };
    render(<WeightsTab litterId="CTL-1" birthDate="2026-04-20" offspring={offspring} {...props} />);
    return props;
};
const input = (name) => screen.getByLabelText(`Weight of ${name}`);

test('Enter goes to the next animal and only what was typed is saved, on top of the newest record', async () => {
    const litter = [pup('A'), pup('B'), pup('C')];
    const newer = { id: '2', date: '2026-05-03', weight: '6' };
    apiClient.get.mockImplementation(async () => ({ data: [{ ...litter[0], growthRecords: [...litter[0].growthRecords, newer] }, litter[1], litter[2]] }));
    apiClient.put.mockImplementation(async (url) => { if (url.endsWith('/C')) throw new Error('no'); return { data: {} }; });
    const { onSaved } = setup(litter);
    fireEvent.change(input('A'), { target: { value: '7,5' } });
    fireEvent.keyDown(input('A'), { key: 'Enter' });
    expect(document.activeElement).toBe(input('B'));
    fireEvent.change(input('C'), { target: { value: '8' } });
    fireEvent.click(screen.getByText('Save weights'));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Not saved: C'));
    expect(apiClient.put.mock.calls.map(([url]) => url)).toEqual(['/animals/A', '/animals/C']);
    expect(apiClient.put.mock.calls[0][1].growthRecords.map((record) => record.weight)).toEqual(['5', '6', '7.5']);
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(input('C').value).toBe('8');
});

test('refuses text and leaves out animals that died or belong to someone else', () => {
    setup([pup('A'), pup('B', { status: 'Culled' }), pup('C', { creatorId: 'u2' })]);
    expect(screen.queryByLabelText('Weight of B')).toBeNull();
    expect(screen.queryByLabelText('Weight of C')).toBeNull();
    fireEvent.change(input('A'), { target: { value: 'abc' } });
    expect(screen.getByRole('alert').textContent).toContain('number above 0');
    expect(screen.getByText('Save weights').disabled).toBe(true);
});

test('sends you to the offspring when there are none', () => {
    const { onAddOffspring } = setup([]);
    fireEvent.click(screen.getByText('Go to Offspring'));
    expect(onAddOffspring).toHaveBeenCalled();
});
