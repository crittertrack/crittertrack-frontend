import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LatestNewsCard from './LatestNewsCard';
import apiClient from '../utils/apiClient';

jest.mock('../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn() } }));
jest.mock('react-router-dom', () => ({ Link: ({ to, children }) => <a href={to}>{children}</a> }), { virtual: true });

const show = (daysAgo) => {
    apiClient.get.mockResolvedValue({ data: [{ title: 'Out of beta', message: 'The whole story', createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString() }] });
    return render(<LatestNewsCard compact />);
};

test('the small news line opens the whole article', async () => {
    show(1);
    fireEvent.click(await screen.findByRole('button', { name: /Out of beta/ }));
    expect(screen.getByRole('dialog').textContent).toContain('The whole story');
});

test('news older than 30 days is not shown in the bar', async () => {
    const { container } = show(31);
    await waitFor(() => expect(apiClient.get).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.innerHTML).toBe('');
});
