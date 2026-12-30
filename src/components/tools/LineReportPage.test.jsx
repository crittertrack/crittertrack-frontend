import React from 'react';
import '../../i18n';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LineReportPage from './LineReportPage';
import apiClient from '../../utils/apiClient';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn() } }));

const lines = [{ id: 0, name: 'Blue', color: '#3b82f6' }, { id: 1, name: '', color: '#000' }, { id: 2, name: 'Red', color: '#ef4444' }];
const report = {
    species: 'Fancy Mouse', speciesList: ['Fancy Mouse', 'Fancy Rat'], totalAnimals: 8, currentAnimals: 6,
    generations: [{ generation: 1, animals: 2, averageCoi: 0, highestCoi: 0 }, { generation: 2, animals: 6, averageCoi: 5.25, highestCoi: 12.5 }],
    averageCoi: 5.25, averageKinship: 14, nextCoi: 11.4, knownGenerations: 2.5,
    founders: [{ id_public: 'CTC1', share: 38, carriers: 6, carrierIds: ['CTC2'] }, { id_public: 'CTC9', share: 6, carriers: 1, carrierIds: ['CTC2'] }],
    founderCount: 2, rareFounders: [{ id_public: 'CTC9', share: 6, carriers: 1, carrierIds: ['CTC2'] }], lostFounders: [], unknownShare: 0,
    candidates: [{ id_public: 'CTC2', gender: 'Female', kinship: 4, coi: 0, unknownParents: 2 }],
    animals: { CTC1: { id_public: 'CTC1', name: 'Bram' }, CTC2: { id_public: 'CTC2', name: 'Mies' } },
};
beforeEach(() => { jest.clearAllMocks(); apiClient.get.mockResolvedValue({ data: report }); });

test('shows the conclusion, warns about missing ancestors and opens an animal', async () => {
    const onViewAnimal = jest.fn();
    render(<LineReportPage breedingLineDefs={lines} onViewAnimal={onViewAnimal} />);
    expect(await screen.findByText('Inbreeding is rising.')).toBeTruthy();
    expect(screen.getByText('38% of this line comes from Bram.')).toBeTruthy();
    expect(screen.getByText(/2\.5 generations of ancestors are known/)).toBeTruthy();
    expect(screen.getByText(/Parents unknown/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'CTC9' })).toBeNull(); // not visible to this user: only the ID
    fireEvent.click(screen.getAllByRole('button', { name: 'Mies' })[0]);
    expect(onViewAnimal).toHaveBeenCalledWith(report.animals.CTC2);
});

test('switching line and species asks for that report', async () => {
    render(<LineReportPage breedingLineDefs={lines} />);
    fireEvent.change(await screen.findByLabelText('Species'), { target: { value: 'Fancy Rat' } });
    await waitFor(() => expect(apiClient.get).toHaveBeenLastCalledWith('/pedigree/line-report', { params: { line: 0, species: 'Fancy Rat' } }));
    expect(screen.getAllByRole('option').map((o) => o.textContent).slice(0, 2)).toEqual(['Blue', 'Red']);
    fireEvent.change(screen.getByLabelText(/Breeding line/), { target: { value: '2' } });
    await waitFor(() => expect(apiClient.get).toHaveBeenLastCalledWith('/pedigree/line-report', { params: { line: 2, species: '' } }));
    await screen.findByText('38% of this line comes from Bram.');
    fireEvent.change(screen.getByLabelText(/Breeding line/), { target: { value: 'all' } });
    expect(await screen.findByText('38% of your animals’ ancestry comes from Bram.')).toBeTruthy();
});

test('without lines the report covers all animals, and a failed load is shown as an error', async () => {
    const { unmount } = render(<LineReportPage breedingLineDefs={[]} />);
    expect(await screen.findByText('38% of your animals’ ancestry comes from Bram.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Create a breeding line' }));
    expect(mockNavigate).toHaveBeenCalledWith('/settings/breeding-lines');
    expect(apiClient.get).toHaveBeenCalledWith('/pedigree/line-report', { params: { line: 'all', species: '' } });
    unmount();
    apiClient.get.mockRejectedValue(new Error('x'));
    render(<LineReportPage breedingLineDefs={lines} />);
    expect((await screen.findByRole('alert')).textContent).toBe('The report could not be loaded.');
});
