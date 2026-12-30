import React from 'react';
import '../../i18n';
import { render, screen, fireEvent, waitFor, within, cleanup } from '@testing-library/react';
import LineReportPage from './LineReportPage';
import apiClient from '../../utils/apiClient';
import i18n from '../../i18n';
import { categoriesFor, shareOf, withCategory } from '../../utils/healthCategories';

jest.mock('react-router-dom', () => ({ useNavigate: () => () => {} }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));

const health = {
    total: 30, known: 14, illnesses: [{ category: 'tumor', count: 3 }, { category: 'uncategorised', count: 1 }], culledOther: [{ category: 'surplus', count: 5 }],
    silent: { deathUnknown: 2, reasonMissing: 4, noNews: 10 }, averageAgeDays: 500, ageAnimals: 6, beforeWeaning: { deceased: 7, culled: 2 },
    parents: [{ id_public: 'CTC1', offspring: 9, known: 8, illnesses: [{ category: 'tumor', count: 2 }] }], parentCount: 1, todo: 4,
};
const report = (extra) => ({ species: 'Fancy Mouse', speciesList: ['Fancy Mouse'], totalAnimals: 30, currentAnimals: 0, generations: [], animals: { CTC1: { id_public: 'CTC1', name: 'Bram' } }, health: { ...health, ...extra } });
const dead = (id_public, text, suggestion = null, status = 'Deceased') => ({ kind: 'death', id_public, text, suggestion, status, deceasedDate: null });
const todo = { items: [dead('A', 'tumor', 'tumor'), dead('B', ' Tumor', 'tumor'), dead('C', ''), dead('D', '', null, 'Culled')], animals: { C: { id_public: 'C', name: 'Cleo' } } };
let answer;
beforeEach(() => {
    answer = report();
    apiClient.get.mockImplementation((url) => Promise.resolve({ data: url.endsWith('todo') ? todo : answer }));
    apiClient.post.mockResolvedValue({ data: { changed: 1 } });
});
const open = async () => { render(<LineReportPage breedingLineDefs={[{ id: 0, name: 'Blue', color: '#00f' }]} />); await screen.findByText('Health'); };

test('shows numbers with a warning for a small group, also when nothing lives any more', async () => {
    await open();
    expect(screen.getByText(/Based on 14 of the 30 animals/).textContent).toMatch(/small number/);
    expect(screen.getByText('Tumour').closest('tr').textContent).toBe('Tumour321.4%');
    expect(screen.getByText(/Too little is known about 16 animals: 10 left.*2 died.*4 without/)).toBeTruthy();
    expect(screen.getByText('Culled for another reason: Too many animals (5).')).toBeTruthy();
    expect(screen.getByText('Tumour: 2 of 8').textContent).not.toMatch(/%/); // 8 offspring is too few
    expect(screen.getByText('1y 4m 13d')).toBeTruthy();
});

test('fewer than ten animals give no percentage', async () => {
    answer = report({ known: 9, averageAgeDays: null });
    await open();
    expect(screen.getByText('Tumour').closest('tr').textContent).toBe('Tumour3–');
    expect(screen.getByText(/too few for percentages/)).toBeTruthy();
});

test('filling in: one click for the same text, one reason for ticked animals', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Fill in' }));
    fireEvent.click((await screen.findAllByRole('button', { name: 'Save' }))[0]);
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith('/pedigree/line-report/health-reasons', { kind: 'death', category: 'tumor', ids: ['A', 'B'] }));
    await waitFor(() => expect(screen.queryByText(/“tumor”/)).toBeNull());
    fireEvent.click(screen.getByLabelText('Cleo'));
    const block = screen.getByText('Deceased').parentElement;
    const [deceased, culled] = screen.getAllByLabelText('Choose a reason');
    expect(within(deceased).queryByText('Too many animals')).toBeNull();
    expect(within(culled).getByText('Too many animals')).toBeTruthy();
    fireEvent.change(deceased, { target: { value: 'oldAge' } });
    fireEvent.click(within(block).getByRole('button', { name: 'Save for 1 animal' }));
    await waitFor(() => expect(apiClient.post).toHaveBeenLastCalledWith('/pedigree/line-report/health-reasons', { kind: 'death', category: 'oldAge', ids: ['C'] }));
    await waitFor(() => expect(screen.queryByText('Deceased')).toBeNull());
    expect(screen.getByText('Culled')).toBeTruthy();
});

test('a failed save keeps the list', async () => {
    apiClient.post.mockRejectedValue(new Error('x'));
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Fill in' }));
    fireEvent.click((await screen.findAllByRole('button', { name: 'Save' }))[0]);
    expect((await screen.findByRole('alert')).textContent).toMatch(/did not work/);
    expect(screen.getByText(/“tumor”/)).toBeTruthy();
});

test('labels, choices and shares', () => {
    const t = i18n.t.bind(i18n);
    expect([withCategory(t, 'tumor', 'lump'), withCategory(t, 'tumor', 'tumour'), withCategory(t, '', 'lump'), withCategory(t, 'skin', '')]).toEqual(['Tumour: lump', 'Tumour', 'lump', 'Skin']);
    expect(categoriesFor('condition')).not.toContain('oldAge');
    expect(categoriesFor('death', 'Deceased')).not.toContain('surplus');
    expect([shareOf(3, 9), shareOf(3, 10)]).toEqual([null, 30]);
});

test('a folded section stays folded, and keeps what was ticked', async () => {
    localStorage.clear();
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Fill in' }));
    fireEvent.click(await screen.findByLabelText('Cleo'));
    const header = () => screen.getByRole('button', { name: 'Health' });
    fireEvent.click(header());
    expect(header().getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    fireEvent.click(header());
    expect(screen.getByLabelText('Cleo').checked).toBe(true);
    fireEvent.click(header());
    cleanup();
    await open();
    expect(header().getAttribute('aria-expanded')).toBe('false');
    localStorage.clear();
});
