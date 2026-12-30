import React from 'react';
import '../../i18n';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import PairingIdeasPage, { animalWarnings } from './PairingIdeasPage';
import apiClient from '../../utils/apiClient';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() } }));

const animal = (id, name, gender, more) => ({ id_public: id, name, gender, species: 'Fancy Mouse', status: 'Pet', ...more });
const bram = animal('CTC1', 'Bram', 'Male', { geneticCode: 'a/a B/b' });
const mia = animal('CTC2', 'Mia', 'Female', { geneticCode: 'a/a b/b' });
const roos = animal('CTC3', 'Roos', 'Female', { status: 'Deceased' });
const idea = (id, sire, dam, more) => ({ _id: id, sireId_public: 'CTC1', damId_public: dam?.id_public || 'CTC9', sireName: 'Bram', damName: dam?.name || 'Gone', notes: '', sire, dam, coi: 12.5, ...more });
let ideas;

beforeEach(() => {
    jest.clearAllMocks();
    ideas = [idea('i1', bram, mia, { notes: 'Nice ears' }), idea('i2', bram, roos, { coi: 3 }), idea('i3', bram, null, { coi: 0 })];
    apiClient.get.mockImplementation((url) => Promise.resolve({ data: url === '/pairing-ideas' ? ideas : [bram, mia, roos, animal('CTC4', 'Rat', 'Female', { species: 'Fancy Rat' }), animal('CTC5', 'Fixed', 'Female', { isNeutered: true })] }));
    apiClient.post.mockResolvedValue({ data: {} });
    apiClient.put.mockResolvedValue({ data: { notes: 'New note' } });
    apiClient.delete.mockResolvedValue({ data: {} });
});
const show = async () => { render(<PairingIdeasPage showModalMessage={jest.fn()} />); return screen.findAllByTestId('trial-pair'); };

test('saves a new pair, offering only animals that can be paired', async () => {
    await show();
    fireEvent.click(screen.getByRole('button', { name: 'Choose a sire' }));
    fireEvent.click(await screen.findByRole('button', { name: /Bram CTC1/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Choose a dam' }));
    expect(screen.queryByRole('button', { name: /Roos CTC3/ })).toBeNull(); // died
    expect(screen.queryByRole('button', { name: /Rat CTC4/ })).toBeNull(); // other species
    expect(screen.queryByRole('button', { name: /Fixed CTC5/ })).toBeNull(); // neutered
    fireEvent.click(screen.getByRole('button', { name: /Mia CTC2/ }));
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'Try this' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save trial pair' }));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/pairing-ideas', { sireId: 'CTC1', damId: 'CTC2', notes: 'Try this' }));
    await waitFor(() => expect(apiClient.get.mock.calls.filter(([url]) => url === '/pairing-ideas')).toHaveLength(2));
});

test('compares ticked pairs with their COI and the colours of the offspring calculator', async () => {
    const [first, second] = await show();
    fireEvent.click(within(first).getByRole('checkbox'));
    fireEvent.click(within(second).getByRole('checkbox'));
    const table = screen.getByRole('table');
    expect(within(table).getByText('12.5%')).toBeTruthy();
    expect(within(table).getByText('lowest')).toBeTruthy();
    expect(within(table).getByText('Nice ears')).toBeTruthy();
    expect(await within(table).findByText(/Chocolate/)).toBeTruthy();
    expect(within(table).getAllByText('50%')).toHaveLength(2);
    expect(await within(table).findByText('Only possible when both animals have a genetic code.')).toBeTruthy();
});

test('warns about animals that died or are gone, and only plans pairs that are complete', async () => {
    const [first, second, third] = await show();
    expect(within(second).getByText('Roos has died.')).toBeTruthy();
    expect(within(third).getByText('Gone is no longer in your records.')).toBeTruthy();
    const plan = (card) => within(card).getByRole('button', { name: 'Make planned mating' });
    expect(plan(second).disabled).toBe(true);
    expect(plan(third).disabled).toBe(true);
    fireEvent.click(plan(first));
    expect(mockNavigate).toHaveBeenCalledWith('/litters/new', { state: { trialPair: { id: 'i1', sireId: 'CTC1', damId: 'CTC2', species: 'Fancy Mouse', notes: 'Nice ears' } } });
    expect(animalWarnings({ isNeutered: true, isInfertile: true, archived: true, isOwned: false })).toEqual(['archived', 'notOwned', 'neutered', 'infertile']);
});

test('changes a note and deletes a pair after confirmation', async () => {
    const [first] = await show();
    fireEvent.click(within(first).getByRole('button', { name: 'Edit note' }));
    fireEvent.change(within(first).getByLabelText('Note'), { target: { value: 'New note' } });
    fireEvent.click(within(first).getByRole('button', { name: 'Save' }));
    expect(await within(first).findByText('New note')).toBeTruthy();
    window.confirm = jest.fn(() => false);
    fireEvent.click(within(first).getByRole('button', { name: 'Delete' }));
    expect(apiClient.delete).not.toHaveBeenCalled();
    window.confirm = jest.fn(() => true);
    fireEvent.click(within(first).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.getAllByTestId('trial-pair')).toHaveLength(2));
    expect(apiClient.delete).toHaveBeenCalledWith('/pairing-ideas/i1');
});
