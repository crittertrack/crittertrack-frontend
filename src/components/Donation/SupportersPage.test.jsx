import React from 'react';
import { render, screen } from '@testing-library/react';
import '../../i18n';
import SupportersPage from './SupportersPage';
import apiClient from '../../utils/apiClient';

jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn() } }));

test('shows every supporter, however many there are', async () => {
    const list = Array.from({ length: 12 }, (_, i) => ({ name: `Donor ${i + 1}`, isSubscription: true }));
    apiClient.get.mockResolvedValue({ data: list });
    render(<SupportersPage />);
    expect(await screen.findByText('Donor 12')).toBeTruthy();
    expect(screen.getByText('Loki')).toBeTruthy();
    expect(screen.getAllByRole('listitem').length).toBe(14);
});
