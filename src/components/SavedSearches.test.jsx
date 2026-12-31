import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '../i18n';
import i18n from '../i18n';
import apiClient from '../utils/apiClient';
import Marketplace from './Marketplace';
import { filterKey } from './SavedSearches';

let mockQuery = '';
jest.mock('react-router-dom', () => { const cache = {}; return { useNavigate: () => jest.fn(), useSearchParams: () => [cache[mockQuery] || (cache[mockQuery] = new URLSearchParams(mockQuery))] }; }, { virtual: true });
jest.mock('./AnimalDetail/ViewAnimalModalV2', () => () => null);
jest.mock('../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() }, isAdminAccountMode: () => false }));

const saved = { _id: 's1', filters: { type: 'sale', variety: 'rex', country: 'NL' }, label: 'x', notify: true, newIds: ['CTC7', 'CTC8'] };
let list;
const lastSearch = () => Object.fromEntries(new URLSearchParams(apiClient.get.mock.calls.map(([url]) => url).filter((url) => url.startsWith('/public/marketplace?')).pop().split('?')[1]));
beforeEach(async () => {
    await i18n.changeLanguage('en');
    mockQuery = '';
    list = [];
    apiClient.get.mockImplementation((url) => Promise.resolve({ data: url === '/saved-searches' ? list : url.startsWith('/public/marketplace?') ? { animals: [], pagination: { page: 1, limit: 21, total: 0, totalPages: 0 } } : [] }));
});

test('saves the filters that are on', async () => {
    render(<Marketplace authToken="t" userProfile={{}} />);
    await waitFor(() => expect(lastSearch()).toEqual({ page: '1', limit: '21', type: 'all' }));
    expect(screen.queryByText('Save search')).toBeNull();
    fireEvent.click(screen.getByText('For Stud'));
    fireEvent.click(screen.getByText('Filters'));
    fireEvent.change(screen.getByLabelText('Colour or variety'), { target: { value: 'Siamese' } });
    await waitFor(() => expect(lastSearch().variety).toBe('Siamese'));
    apiClient.post.mockResolvedValue({ data: [{ ...saved, filters: { type: 'stud', variety: 'Siamese' } }] });
    fireEvent.click(screen.getByText('Save search'));
    await waitFor(() => expect(screen.queryByText('Save search')).toBeNull());
    expect(apiClient.post).toHaveBeenCalledWith('/saved-searches', { filters: { type: 'stud', variety: 'Siamese' }, label: 'For Stud · Siamese' });
    expect(screen.getByText('For Stud · Siamese')).toBeTruthy();
});

test('a notification shows only the new animals, until all are asked for', async () => {
    mockQuery = 'saved=s1';
    list = [saved];
    render(<Marketplace authToken="t" userProfile={{}} />);
    await waitFor(() => expect(lastSearch()).toEqual({ page: '1', limit: '21', type: 'sale', variety: 'rex', country: 'NL', ids: 'CTC7,CTC8' }));
    fireEvent.click(screen.getByText('Show all results'));
    await waitFor(() => expect(lastSearch().ids).toBeUndefined());
    expect(lastSearch().variety).toBe('rex');
    fireEvent.click((await screen.findAllByText(/^clear filters$/i))[0]);
    await waitFor(() => expect(lastSearch()).toEqual({ page: '1', limit: '21', type: 'all' }));
});

test('without an account nothing can be saved', async () => {
    render(<Marketplace />);
    fireEvent.click(screen.getByText('For Stud'));
    await waitFor(() => expect(lastSearch().type).toBe('stud'));
    expect(screen.queryByText('Save search')).toBeNull();
    expect(filterKey({ type: 'all', gender: 'Male', species: '' })).toBe(filterKey({ gender: 'Male' }));
});
