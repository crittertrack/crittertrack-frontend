import { act, render, waitFor } from '@testing-library/react';
import i18n from '../i18n';
import apiClient from '../utils/apiClient';
import { useLanguageSync } from './useLanguageSync';

jest.mock('../utils/apiClient', () => ({ __esModule: true, default: { put: jest.fn() } }));

const Probe = ({ userId }) => { useLanguageSync(userId); return null; };

beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    apiClient.put.mockReset().mockResolvedValue({});
    await i18n.changeLanguage('nl');
});
afterAll(() => i18n.changeLanguage('en'));

test('sends the language once, and again after a change', async () => {
    const view = render(<Probe userId="CTU1" />);
    await waitFor(() => expect(localStorage.getItem('ct_lang_synced')).toBe('CTU1:nl'));
    view.unmount();
    render(<Probe userId="CTU1" />);
    expect(apiClient.put).toHaveBeenCalledTimes(1);
    await act(async () => { await i18n.changeLanguage('fr'); });
    expect(apiClient.put).toHaveBeenLastCalledWith('/push/language', { language: 'fr' });
});

test('tries again later when the backend refused it', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    apiClient.put.mockRejectedValue(new Error('404'));
    await act(async () => { render(<Probe userId="CTU1" />); });
    expect(localStorage.getItem('ct_lang_synced')).toBe(null);
});

test('does nothing when logged out or inside another account as admin', () => {
    render(<Probe userId={undefined} />);
    sessionStorage.setItem('adminAccountMode', 'active');
    render(<Probe userId="CTU1" />);
    expect(apiClient.put).not.toHaveBeenCalled();
});
