import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '../../i18n';
import AnimalManagementPanel from './AnimalManagementPanel';

jest.mock('jspdf', () => jest.fn());
jest.mock('html2canvas', () => jest.fn());
jest.mock('react-router-dom', () => ({ Link: ({ children }) => children, useNavigate: () => () => {}, useLocation: () => ({ pathname: '/' }) }), { virtual: true });
jest.mock('../../utils/apiClient', () => ({
    __esModule: true,
    default: Object.fromEntries(['get', 'post', 'put', 'patch', 'delete'].map((method) => [method, () => Promise.resolve({ data: [] })])),
}));

const spooky = { _id: 'a1', id_public: 'CTC1', name: 'Spooky', species: 'Fancy Mouse', gender: 'Male', status: 'Rehomed', birthDate: '2026-01-01', creatorId: { _id: 'u1', personalName: 'Jo', id_public: 'CTU1' }, creatorId_public: 'CTU1', healthStatus: 'Monitoring', photoUrl: 'https://example.com/a.jpg', isDisplay: false };

test('giving an animal another owner changes nothing else and needs no reason', async () => {
    const sent = [];
    global.fetch = jest.fn((url, options = {}) => {
        if (options.method === 'PATCH') sent.push(JSON.parse(options.body));
        const data = /users/.test(url) ? [{ _id: 'u2', personalName: 'Anna', id_public: 'CTU2' }] : { animals: [spooky], animal: spooky, total: 1, totalPages: 1, pagination: { total: 1, pages: 1 } };
        return Promise.resolve({ ok: true, status: 200, headers: { get: () => 'application/json' }, json: () => Promise.resolve(data) });
    });
    render(<AnimalManagementPanel API_BASE_URL="/api" authToken="t" userRole="admin" />);
    await screen.findByText('Spooky');
    fireEvent.click(document.querySelector('button[title*="Edit"]'));
    fireEvent.click((await screen.findAllByText('Continue'))[0]);
    fireEvent.change(await screen.findByPlaceholderText(/reassign owner/i), { target: { value: 'Anna' } });
    expect(screen.getByText(/No field changes/i)).toBeTruthy();
    fireEvent.click(screen.getByText('CTU2'));
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].fieldEdits).toEqual({ creatorId: 'u2', creatorId_public: 'CTU2', isOwned: true });
});
