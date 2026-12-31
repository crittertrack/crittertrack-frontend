import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '../../i18n';
import i18n from '../../i18n';
import apiClient from '../../utils/apiClient';
import SittersPage from './SittersPage';

jest.mock('react-router-dom', () => ({ useNavigate: () => jest.fn() }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() }, isAdminAccountMode: () => false }));

const link = {
    _id: 'l1', token: 'tok', state: 'active', sitterName: 'Anna', from: '2026-07-10', to: '2026-07-12', enclosureIds: ['e1'], instructions: '', phone: '', showMedication: true, lastOpenedAt: null,
    events: [{ _id: 'm', kind: 'message', day: '2026-07-10', at: '2026-07-10T09:00:00Z', text: 'Pip sneezes' }, { _id: 'd', kind: 'done', day: '2026-07-10', at: '2026-07-10T08:00:00Z', item: { kind: 'feeding', title: '', animal: '', dose: '', place: 'Cage 1' } }],
};
beforeEach(async () => {
    await i18n.changeLanguage('en');
    apiClient.get.mockImplementation((url) => Promise.resolve({ data: url === '/sitters' ? [link] : [{ _id: 'e1', name: 'Cage 1' }, { _id: 'e2', name: 'Cage 2' }] }));
});

test('shows what the sitter did, and makes a new link', async () => {
    render(<SittersPage />);
    await screen.findByText('Anna');
    expect(screen.getByText('1 task done')).toBeTruthy();
    expect(screen.getByText(/Pip sneezes/)).toBeTruthy();
    expect(screen.getByText(/Cage 1 · Feeding/)).toBeTruthy();
    expect(screen.getByText('Not opened yet')).toBeTruthy();
    fireEvent.click(screen.getByText('New link'));
    fireEvent.change(screen.getByLabelText('Name of your sitter'), { target: { value: 'Tom' } });
    fireEvent.change(screen.getByLabelText('First day'), { target: { value: '2099-01-01' } });
    fireEvent.change(screen.getByLabelText('Last day'), { target: { value: '2099-01-05' } });
    fireEvent.click(screen.getByLabelText('Only these'));
    expect(screen.getByText('Make link').disabled).toBe(true);
    fireEvent.click(screen.getByLabelText('Cage 2'));
    apiClient.post.mockResolvedValue({ data: { links: [link, { ...link, _id: 'l2', sitterName: 'Tom', events: [] }] } });
    fireEvent.click(screen.getByText('Make link'));
    await screen.findByText('Tom');
    expect(apiClient.post).toHaveBeenCalledWith('/sitters', expect.objectContaining({ sitterName: 'Tom', from: '2099-01-01', to: '2099-01-05', enclosureIds: ['e2'], showMedication: true }));
});

test('stops a link only after a question', async () => {
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    render(<SittersPage />);
    fireEvent.click(await screen.findByText('Stop link'));
    expect(apiClient.post).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    apiClient.post.mockResolvedValue({ data: { links: [{ ...link, state: 'revoked' }] } });
    fireEvent.click(screen.getByText('Stop link'));
    await waitFor(() => expect(screen.queryByText('Copy link')).toBeNull());
    expect(apiClient.post).toHaveBeenCalledWith('/sitters/l1/stop', {});
});
