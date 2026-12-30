import React from 'react';
import '../../i18n';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import ShowsPage from './ShowsPage';
import ShowEditorPage from './ShowEditorPage';
import CalendarPage from '../CalendarPage';
import apiClient from '../../utils/apiClient';
import { startChecklist, todayString } from './showUtils';

const mockNavigate = jest.fn();
let mockParams = {};
jest.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate, useParams: () => mockParams }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), put: jest.fn(), post: jest.fn(), delete: jest.fn() } }));

const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const past = { _id: 'old', name: 'Spring Show', startDate: day(-40), entries: [{ animalId_public: 'CTC1', animalName: 'Mies', titleEarned: 'Best in Show' }], checklist: [{ id: 'x', text: 'Pack ribbons', done: true }] };
const next = { _id: 'new', name: 'Winter Show', startDate: day(5), entryDeadline: day(2), location: 'Utrecht', entries: [{ animalId_public: 'CTC1', animalName: 'Mies', entered: false }], checklist: [{ id: 'a', text: 'Papers', done: false }] };
const animals = [
    { id_public: 'CTC1', name: 'Mies', species: 'Fancy Mouse', isOwned: true, status: 'Pet' },
    { id_public: 'CTC2', name: 'Bram', species: 'Fancy Mouse', isOwned: true, status: 'Pet' },
    { id_public: 'CTC3', name: 'Oudje', species: 'Fancy Mouse', isOwned: true, status: 'Deceased' },
];
const showModalMessage = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    apiClient.get.mockImplementation((url) => Promise.resolve({ data: { '/shows': [past, next], '/shows/new': next, '/shows/old': past, '/animals': animals }[url] || [] }));
    apiClient.put.mockImplementation((url, body) => Promise.resolve({ data: { _id: 'new', ...body } }));
    apiClient.post.mockImplementation((url, body) => Promise.resolve({ data: { _id: 'created', ...body } }));
});

test('the overview separates upcoming and past shows', async () => {
    render(<ShowsPage />);
    const card = await screen.findByRole('button', { name: /Winter Show/ });
    expect(within(card).getByText(/Enter by/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Spring Show/ }).textContent).toContain('Mies: Best in Show');
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Upcoming shows', 'Past shows']);
    fireEvent.click(card);
    expect(mockNavigate).toHaveBeenCalledWith('/shows/new');
});

test('a failed load is shown as an error, not as an empty list', async () => {
    apiClient.get.mockRejectedValue(new Error('offline'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<ShowsPage />);
    expect(await screen.findByText('The shows could not be loaded.')).toBeTruthy();
    console.error.mockRestore();
});

test('a new show starts with the previous checklist and is created with the chosen animals', async () => {
    render(<ShowEditorPage showModalMessage={showModalMessage} />);
    expect((await screen.findByRole('checkbox', { name: 'Papers' })).checked).toBe(false);
    fireEvent.change(screen.getByLabelText('Name of the show *'), { target: { value: 'Summer Show' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add animals' }));
    fireEvent.click(await screen.findByRole('button', { name: /Bram/ }));
    expect(screen.queryByRole('button', { name: /Oudje/ })).toBeNull();
    fireEvent.change(screen.getByLabelText('New item'), { target: { value: 'Camera' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Save' }).closest('form'));
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/shows/created', { replace: true }));
    const body = apiClient.post.mock.calls[0][1];
    expect(body.name).toBe('Summer Show');
    expect(body.entries.map((e) => e.animalId_public)).toEqual(['CTC2']);
    expect(body.checklist.map((i) => i.text)).toEqual(['Papers', 'Camera']);
});

test('ticking something off is saved at once, without unfinished text', async () => {
    mockParams = { id: 'new' };
    render(<ShowEditorPage showModalMessage={showModalMessage} />);
    fireEvent.change(await screen.findByLabelText('Location'), { target: { value: 'Half typed' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Papers' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Entered' }));
    await waitFor(() => expect(apiClient.put).toHaveBeenCalledTimes(2));
    const body = apiClient.put.mock.calls[1][1];
    expect([body.location, body.checklist[0].done, body.entries[0].entered]).toEqual(['Utrecht', true, true]);
    expect(screen.getByLabelText('Location').value).toBe('Half typed');
    expect(screen.getByRole('status').textContent).toBe('You have unsaved changes');
    expect(screen.queryByLabelText('Title or placing')).toBeNull();
});

test('results can be filled in once the show has started', async () => {
    mockParams = { id: 'old' };
    render(<ShowEditorPage showModalMessage={showModalMessage} />);
    fireEvent.change(await screen.findByLabelText('Score'), { target: { value: '95' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(apiClient.put.mock.calls[0][1].entries[0].score).toBe('95'));
    expect((await screen.findByText('Saved')).getAttribute('role')).toBe('status');
});

test('the calendar shows the show and opens it', async () => {
    const today = { ...next, startDate: todayString(), entryDeadline: null };
    apiClient.get.mockImplementation((url) => Promise.resolve({ data: url === '/shows' ? [today] : [] }));
    render(<CalendarPage authToken="x" />);
    fireEvent.click(await screen.findByTitle('Show: Winter Show'));
    fireEvent.click(screen.getByRole('button', { name: 'Open show' }));
    expect(mockNavigate).toHaveBeenCalledWith('/shows/new');
});

test('without an earlier show the standard checklist is used', () => {
    expect(startChecklist([], ['A', 'B']).map((i) => [i.text, i.done])).toEqual([['A', false], ['B', false]]);
});
