import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '../../i18n';
import i18n from '../../i18n';
import apiClient from '../../utils/apiClient';
import CalendarFeed, { feedUrl } from './CalendarFeed';

jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() }, isAdminAccountMode: () => false }));

const checked = () => screen.getAllByRole('checkbox').map((box) => box.checked);
beforeEach(() => i18n.changeLanguage('en'));

test('makes a link with the chosen parts and copies it', async () => {
    apiClient.get.mockResolvedValue({ data: null });
    render(<CalendarFeed onClose={() => {}} />);
    fireEvent.click(await screen.findByLabelText('Supplies to order'));
    expect(checked()).toEqual([true, true, true, true, true, false, false, false]);
    const parts = ['litters', 'shows', 'quarantine', 'milestones', 'supplies'];
    apiClient.post.mockResolvedValue({ data: { token: 'abc', parts, lastReadAt: null } });
    fireEvent.click(screen.getByText('Make a link'));
    expect((await screen.findByLabelText('Your secret link')).value).toBe('http://localhost/api/calendar/abc.ics');
    expect(apiClient.post).toHaveBeenCalledWith('/calendar-feed', { parts });
    const writeText = jest.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    fireEvent.click(screen.getByText('Copy link'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith(feedUrl('abc'));
});

test('changes parts at once, keeps at least one, makes a new link and switches off', async () => {
    window.confirm = jest.fn(() => true);
    apiClient.get.mockResolvedValue({ data: { token: 'abc', parts: ['litters'], lastReadAt: '2026-06-01T10:00:00Z' } });
    render(<CalendarFeed onClose={() => {}} />);
    fireEvent.click(await screen.findByLabelText(/^Litters/));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(apiClient.post).not.toHaveBeenCalled();
    apiClient.post.mockResolvedValue({ data: { token: 'abc', parts: ['litters', 'birthdays'], lastReadAt: null } });
    fireEvent.click(screen.getByLabelText('Birthdays'));
    await waitFor(() => expect(checked()[7]).toBe(true));
    expect(apiClient.post).toHaveBeenLastCalledWith('/calendar-feed', { parts: ['litters', 'birthdays'] });
    apiClient.post.mockResolvedValue({ data: { token: 'new', parts: ['litters'], lastReadAt: null } });
    fireEvent.click(screen.getByText('Make a new link'));
    await waitFor(() => expect(screen.getByLabelText('Your secret link').value).toMatch(/new\.ics$/));
    apiClient.post.mockResolvedValue({ data: null });
    fireEvent.click(screen.getByText('Switch off'));
    await screen.findByText('Make a link');
    expect(checked()).toEqual([true, true, true, true, false, false, false, false]);
});
