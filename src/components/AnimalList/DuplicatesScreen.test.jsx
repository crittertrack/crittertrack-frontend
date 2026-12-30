import React from 'react';
import { render, screen, waitFor, within, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import i18n from '../../i18n';
import apiClient from '../../utils/apiClient';
import DuplicatesScreen from './DuplicatesScreen';

jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../shared/AnimalImage', () => ({ alt }) => <span>{alt}</span>);

const mies = { id_public: 'CTC1', name: 'Mies', species: 'Fancy Mouse', gender: 'Female', status: 'Pet' };
const copy = { ...mies, id_public: 'CTC2', name: 'Miesje' };
const colour = (kept, removed) => ({ choices: [{ key: 'color', fields: [{ field: 'color', kept, removed }] }, { key: 'enclosureId', fields: [{ field: 'enclosureId', kept: 'x', removed: 'y' }] }], names: {} });

const setup = async () => {
    const onMerged = jest.fn();
    const showModalMessage = jest.fn();
    apiClient.get.mockResolvedValue({ data: { groups: [{ primary: mies, duplicates: [{ animal: copy, reasons: ['exact_name'] }] }] } });
    apiClient.post.mockImplementation(async (url, body) => ({ data: url.endsWith('preview') ? (body.keepId === 'CTC1' ? colour('Black', 'Blue') : colour('Blue', 'Black')) : { message: 'ok' } }));
    render(<DuplicatesScreen onBack={() => {}} backLabel="Back" onMerged={onMerged} showModalMessage={showModalMessage} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Merge' }));
    await screen.findByRole('group', { name: 'Color' });
    return { onMerged, showModalMessage };
};
const merges = () => apiClient.post.mock.calls.filter(([url]) => url.endsWith('/merge')).map(([, body]) => body);

beforeEach(async () => { jest.clearAllMocks(); await i18n.changeLanguage('en'); });

test('nothing is merged before the owner confirms, and cancelling merges nothing', async () => {
    await setup();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(merges()).toEqual([]);
});

test('sends the animal to keep and the values taken from the other', async () => {
    const { onMerged } = await setup();
    const group = screen.getByRole('group', { name: 'Color' });
    expect(within(group).getByLabelText('Black')).toBeChecked();
    fireEvent.click(within(group).getByLabelText('Blue'));
    expect(screen.getByText(/1 other small difference/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Merge' }));
    await waitFor(() => expect(onMerged).toHaveBeenCalled());
    expect(merges()).toEqual([{ keepId: 'CTC1', deleteId: 'CTC2', take: ['color'] }]);
});

test('choosing the other animal starts again with its values', async () => {
    await setup();
    fireEvent.click(within(screen.getByRole('group', { name: 'Color' })).getByLabelText('Blue'));
    fireEvent.click(screen.getByLabelText(/Miesje/));
    await waitFor(() => expect(within(screen.getByRole('group', { name: 'Color' })).getByLabelText('Blue')).toBeChecked());
    // Same sides as before: Black belongs to the first animal.
    expect(within(screen.getByRole('group', { name: 'Color' })).getAllByRole('radio')[0].closest('label')).toHaveTextContent('Black');
    fireEvent.click(screen.getByRole('button', { name: 'Merge' }));
    await waitFor(() => expect(merges()).toEqual([{ keepId: 'CTC2', deleteId: 'CTC1', take: [] }]));
});
