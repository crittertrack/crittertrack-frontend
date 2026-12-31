import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '../i18n';
import i18n from '../i18n';
import SitterPage from './SitterPage';
import { sitterApi, sitterEnclosurePath } from '../utils/sitter';

let mockQuery = '';
jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn(), useParams: () => ({ token: 'abc' }), useSearchParams: () => [new URLSearchParams(mockQuery)] }), { virtual: true });
jest.mock('./LanguageSwitcher', () => () => null);

const feed = { key: 'feed:e1', kind: 'feeding', done: false, times: 1, foods: [{ food: 'Seeds (5 g)', names: ['Pip', 'Moss'] }] };
const med = { key: 'med:1', kind: 'medication', done: false, animal: 'Pip', title: 'Baytril', dose: '0.1 ml', time: '2026-07-10T07:00:00Z', enclosureId: 'e1', place: 'Cage 1' };
const view = (values) => ({
    ownerName: 'Eva', sitterName: 'Anna', from: '2026-07-10', to: '2026-07-12', today: '2026-07-10', day: '2026-07-10', timeZone: 'Europe/Amsterdam', canTick: true, instructions: 'Blue bin', phone: '06 12', messages: [], earlier: [],
    plan: { medication: [med], enclosures: [{ id: 'e1', name: 'Cage 1', animals: 2, items: [feed] }, { id: 'e2', name: 'Cage 2', animals: 1, items: [] }], general: [{ key: 'general:g', kind: 'task', title: 'Air the room', done: false }] }, ...values,
});
beforeEach(async () => {
    mockQuery = '';
    localStorage.clear();
    await i18n.changeLanguage('en');
    jest.spyOn(sitterApi, 'get').mockResolvedValue({ data: view() });
    jest.spyOn(sitterApi, 'post');
});

test('shows the day and ticks and takes back', async () => {
    render(<SitterPage />);
    await screen.findByText('Hello Anna');
    expect(screen.getByText('Pip, Moss: Seeds (5 g) per animal')).toBeTruthy();
    expect(screen.getByText(/^0?9:00.* · Cage 1$/)).toBeTruthy();
    expect(screen.getByText('0 of 3 done')).toBeTruthy();
    expect(screen.getByText('Nothing to do in: Cage 2.')).toBeTruthy();
    const ticked = view();
    ticked.plan.enclosures[0].items = [{ ...feed, done: true, eventId: 'ev' }];
    sitterApi.post.mockResolvedValue({ data: ticked });
    fireEvent.click(screen.getByLabelText(/Feeding/));
    await screen.findByText('1 of 3 done');
    expect(sitterApi.post).toHaveBeenCalledWith('/abc/done', { key: 'feed:e1' });
    sitterApi.post.mockResolvedValue({ data: view() });
    fireEvent.click(screen.getByLabelText('Take back: Feeding'));
    await screen.findByText('0 of 3 done');
    expect(sitterApi.post).toHaveBeenLastCalledWith('/abc/undo', { id: 'ev' });
});

test('one enclosure after scanning its code, and nothing to tick in the preview', async () => {
    mockQuery = 'enclosure=e1&preview=1';
    render(<SitterPage />);
    await screen.findByText('0 of 2 done');
    expect(screen.queryByText('Air the room')).toBeNull();
    expect(screen.queryByLabelText(/Feeding/)).toBeNull();
    expect(sitterEnclosurePath('e1')).toBeNull();
});

test('remembers the link until it stops working', async () => {
    const { unmount } = render(<SitterPage />);
    await screen.findByText('Hello Anna');
    expect(sitterEnclosurePath('e 1')).toBe('/sitter/abc?enclosure=e%201');
    unmount();
    sitterApi.get.mockRejectedValue({ response: { status: 404, data: { message: 'Stopped' } } });
    render(<SitterPage />);
    await screen.findByText('Stopped');
    expect(sitterEnclosurePath('e1')).toBeNull();
});

test('sends a message and keeps the text when that fails', async () => {
    render(<SitterPage />);
    const field = await screen.findByLabelText('Message for Eva');
    fireEvent.change(field, { target: { value: 'Pip sneezes' } });
    sitterApi.post.mockRejectedValueOnce(new Error('offline'));
    fireEvent.click(screen.getByText('Send'));
    await screen.findByText(/That did not work/);
    expect(field.value).toBe('Pip sneezes');
    sitterApi.post.mockResolvedValue({ data: view({ messages: [{ text: 'Pip sneezes', at: '2026-07-10T09:00:00Z' }] }) });
    fireEvent.click(screen.getByText('Send'));
    await screen.findByText('Sent. Eva gets a notification.');
    await waitFor(() => expect(field.value).toBe(''));
});
