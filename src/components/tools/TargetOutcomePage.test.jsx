import React from 'react';
import '../../i18n';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TargetOutcomePage from './TargetOutcomePage';
import { pairRequests } from '../../utils/pairingCoi';
import apiClient from '../../utils/apiClient';

jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));

const animal = (id, name, gender, geneticCode, more) => ({ id_public: id, name, gender, geneticCode, species: 'Fancy Mouse', status: 'Pet', ...more });
const animals = [
    animal('S1', 'Bram', 'Male', 'a/a'), animal('D1', 'Mia', 'Female', 'a/a'), animal('D2', 'Roos', 'Female', 'A/a'),
    animal('D3', 'Dead', 'Female', 'a/a', { status: 'Deceased' }), animal('D4', 'Fixed', 'Female', 'a/a', { isNeutered: true }),
];
const COI = { D1: 25, D2: 3 };

const search = async (props) => {
    render(<TargetOutcomePage myAnimals={animals} speciesOptions={[{ name: 'Fancy Mouse' }]} {...props} />);
    fireEvent.click(await screen.findByRole('button', { name: /Genetic Code/i }));
    fireEvent.change(screen.getByPlaceholderText(/a\/a d\/d/), { target: { value: 'a/a' } });
    fireEvent.click(screen.getByRole('button', { name: /Find Potential Pairings/i }));
    await screen.findByText('Mia (D1)');
};

beforeEach(() => {
    jest.clearAllMocks();
    apiClient.post.mockImplementation((url, body) => Promise.resolve({ data: url === '/pairing-ideas/coi' ? { coi: body.pairs.map(([, d]) => COI[body.animals[d]]) } : {} }));
});

test('shows the COI of every pair, and hides pairs above the maximum', async () => {
    await search();
    expect(await screen.findByText('25%')).toBeTruthy();
    expect(screen.getByText('3%')).toBeTruthy();
    expect(screen.queryByText(/Dead|Fixed/)).toBeNull();
    fireEvent.change(screen.getByLabelText('Maximum COI (%)'), { target: { value: '10' } });
    expect(screen.queryByText('Mia (D1)')).toBeNull();
    expect(screen.getByText('Roos (D2)')).toBeTruthy();
    expect(screen.getByText('1 pair is above your maximum COI and is hidden.')).toBeTruthy();
});

test('sorts a group by COI', async () => {
    await search();
    await screen.findByText('25%');
    const order = () => screen.getAllByText(/\((D1|D2)\)/).map((el) => el.textContent);
    expect(order()).toEqual(['Mia (D1)', 'Roos (D2)']); // 100% and 50% chance
    fireEvent.change(screen.getByLabelText('Sort each group by'), { target: { value: 'coi' } });
    expect(order()).toEqual(['Roos (D2)', 'Mia (D1)']);
});

test('keeps the pairs when the COI fails, and says so', async () => {
    apiClient.post.mockRejectedValue(new Error('offline'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await search();
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Mia (D1)')).toBeTruthy();
    expect(screen.getAllByText('–')).toHaveLength(2);
});

test('saves a pair as a trial pair; one that was saved earlier counts as saved', async () => {
    await search();
    await screen.findByText('25%');
    fireEvent.click(screen.getByText('Mia (D1)'));
    apiClient.post.mockRejectedValueOnce({ response: { status: 409 } });
    fireEvent.click(screen.getByRole('button', { name: 'Save as trial pair' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Saved as trial pair' }).disabled).toBe(true));
    expect(apiClient.post).toHaveBeenLastCalledWith('/pairing-ideas', { sireId: 'S1', damId: 'D1' });
});

test('Lite mode has no trial pairs', async () => {
    await search({ userProfile: { uiMode: 'lite' } });
    fireEvent.click(screen.getByText('Mia (D1)'));
    expect(screen.queryByRole('button', { name: 'Save as trial pair' })).toBeNull();
});

test('large searches are split into requests the server accepts', () => {
    const pairs = [];
    for (let s = 0; s < 60; s++) for (let d = 0; d < 1100; d++) pairs.push({ sire: { id_public: `S${s}` }, dam: { id_public: `D${d}` } });
    const requests = pairRequests(pairs);
    requests.forEach((r) => { expect(r.pairs.length).toBeLessThanOrEqual(5000); expect(r.animals.length).toBeLessThanOrEqual(1000); });
    const back = requests.flatMap((r) => r.pairs.map(([s, d]) => `${r.animals[s]} ${r.animals[d]}`));
    expect(back).toEqual(pairs.map((p) => `${p.sire.id_public} ${p.dam.id_public}`));
});
