import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import i18n from '../../i18n';
import apiClient from '../../utils/apiClient';
import TableImport from './TableImport';

jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));

const table = { headers: ['Naam', 'M/V', 'Kooi'], rows: [['Bram', 'M', '1'], ['Mies', 'zz', '2']], sheets: [], sheet: '', tooMany: false };
const row = (number, name, more) => ({ row: number, name, action: 'import', duplicateOf: null, issues: [], species: 'Fancy Mouse', gender: 'Male', status: 'Unknown', birthDate: null, sire: null, dam: null, ...more });
const calls = (url) => apiClient.post.mock.calls.filter(([to]) => to === url).map(([, body]) => body);
let preview;
const showModalMessage = jest.fn();

beforeEach(async () => {
    jest.clearAllMocks();
    localStorage.clear();
    await i18n.changeLanguage('en');
    preview = { dateOrder: null, rows: [row(1, 'Bram', { action: 'skip', duplicateOf: { id_public: 'CTC1', name: 'Bram' } }), row(2, 'Mies')] };
    apiClient.post.mockImplementation(async (url) => ({ data: url.endsWith('/read') ? table : url.endsWith('/preview') ? preview : { created: 1, skipped: 1, failed: [] } }));
});

const open = async () => {
    render(<TableImport speciesList={[{ name: 'Fancy Mouse' }]} showModalMessage={showModalMessage} />);
    fireEvent.change(screen.getByLabelText('Choose a CSV or Excel file'), { target: { files: [new File(['x'], 'mice.csv')] } });
    await screen.findByLabelText('Meaning of Naam');
};
const check = async () => {
    fireEvent.change(screen.getByLabelText(/Species of all these animals/), { target: { value: 'Fancy Mouse' } });
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));
    await screen.findByRole('button', { name: /^Import \d/ });
};

test('guesses the columns, wants a species and writes nothing before the import button', async () => {
    await open();
    expect(screen.getByLabelText('Meaning of Naam')).toHaveValue('name');
    expect(screen.getByLabelText('Meaning of Kooi')).toHaveValue('');
    expect(screen.getByLabelText('zz')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('zz'), { target: { value: 'Female' } });
    await check();
    expect(calls('/import/table/preview')[0]).toMatchObject({ columns: ['name', 'gender', ''], species: 'Fancy Mouse', values: { gender: { M: 'Male', zz: 'Female' } } });
    expect(calls('/import/table')).toHaveLength(0);
});

test('a duplicate is off until it is ticked, and the choice is sent along', async () => {
    const changed = jest.fn();
    window.addEventListener('animals-changed', changed);
    await open();
    await check();
    expect(screen.getByLabelText('Import Bram')).not.toBeChecked();
    fireEvent.click(screen.getByLabelText('Import Bram'));
    fireEvent.click(screen.getByRole('button', { name: 'Import 2 animals' }));
    await screen.findByRole('status');
    expect(calls('/import/table')[0].choices).toEqual({ 1: 'import' });
    expect(changed).toHaveBeenCalledTimes(1);
    window.removeEventListener('animals-changed', changed);
});

test('an unclear date order is asked and checked again', async () => {
    preview.dateOrder = 'unclear';
    await open();
    await check();
    fireEvent.change(screen.getByLabelText(/not clear how the dates/), { target: { value: 'MDY' } });
    await waitFor(() => expect(calls('/import/table/preview')).toHaveLength(2));
    expect(calls('/import/table/preview')[1].dateOrder).toBe('MDY');
});

test('a failure shows the reason and keeps the screen', async () => {
    await open();
    await check();
    apiClient.post.mockRejectedValueOnce({ response: { data: { message: 'Stopped' } } });
    fireEvent.click(screen.getByRole('button', { name: 'Import 1 animal' }));
    await waitFor(() => expect(showModalMessage).toHaveBeenCalledWith(expect.any(String), 'Stopped'));
    expect(screen.getByRole('button', { name: 'Import 1 animal' })).toBeEnabled();
});

test('an animal of another member is shown as such and can still be added', async () => {
    preview = { dateOrder: null, rows: [row(1, 'MM Savvy', { action: 'skip', duplicateOf: { id_public: 'CTC1961', name: 'MM Savvy', otherMember: true } }), row(2, 'Mies', { dam: { name: 'MM Savvy', linked: true, id_public: 'CTC1961' } })] };
    await open();
    await check();
    expect(screen.getByText(/Another member already has this animal on CritterTrack: MM Savvy \(CTC1961\)/)).toBeInTheDocument();
    expect(screen.getByText(/mother: MM Savvy \(CTC1961\)/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Import 1 animal' })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/MM Savvy/));
    expect(screen.getByRole('button', { name: 'Import 2 animals' })).toBeInTheDocument();
});
