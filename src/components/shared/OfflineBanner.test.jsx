import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '../../i18n';
import i18n from '../../i18n';
import OfflineBanner from './OfflineBanner';
import NotSentBadge, { RecordId } from './NotSentBadge';
import { discardQueuedWrite, getQueuedWrites } from '../../utils/offlineQueue';
import { resolveConflict, retryWrite } from '../../utils/offlineSync';

jest.mock('../../utils/offlineQueue', () => ({
    getQueuedWrites: jest.fn(), discardQueuedWrite: jest.fn(), getLists: jest.fn(),
}));
jest.mock('../../utils/offlineSync', () => ({
    resolveConflict: jest.fn(), retryWrite: jest.fn(), sendWaiting: jest.fn(), refreshPages: jest.fn(),
}));

const conflict = {
    id: '1', kind: 'update', type: 'animals', url: '/animals/CTC1', name: 'Pip', timestamp: 1, status: 'conflict',
    conflicts: [{ field: 'sireId_public', mine: 'CTC5', theirs: 'CTC6' }, { field: 'imageUrl', mine: null, theirs: 'http://x/a.jpg' }, { field: 'photoUrl', mine: null, theirs: 'http://x/a.jpg' }],
};
const refused = { id: '2', kind: 'create', type: 'litters', url: '/litters', name: '', timestamp: 2, status: 'failed', message: 'Exists', duplicate: true, temp: { _id: 'TMP-AAAAAAAA' } };
const waiting = { id: '3', kind: 'create', type: 'animals', url: '/animals', name: 'Nieuw', timestamp: 3, temp: { _id: 'TMP-BBBBBBBB', id_public: 'TMP-CCCCCCCC' } };

beforeEach(async () => {
    jest.resetAllMocks();
    require('../../utils/offlineQueue').getLists.mockResolvedValue({ animals: [{ id_public: 'CTC5', name: 'Opa' }, { id_public: 'CTC6', name: 'Oom' }] });
    [discardQueuedWrite, resolveConflict, retryWrite].forEach((fn) => fn.mockResolvedValue());
    await i18n.changeLanguage('nl');
});
const show = async (queue, node = <OfflineBanner />) => {
    getQueuedWrites.mockResolvedValue(queue);
    render(node);
    await act(async () => { window.dispatchEvent(new CustomEvent('offline-queue-changed')); });
};

test('nothing waiting shows nothing', async () => {
    await show([]);
    expect(document.body.textContent).toBe('');
});

test('both versions are shown with names; saving needs a choice for every difference', async () => {
    await show([conflict]);
    fireEvent.click(screen.getByRole('button', { name: 'Bekijken' }));
    const dialog = screen.getByRole('dialog');
    await waitFor(() => expect(within(dialog).getByText('Opa')).toBeTruthy());
    expect(within(dialog).getByText('Oom')).toBeTruthy();
    expect(within(dialog).getAllByRole('group')).toHaveLength(2); // the photo is asked once
    const save = within(dialog).getByRole('button', { name: 'Keuze bewaren' });
    fireEvent.click(within(dialog).getAllByRole('radio')[0]);
    expect(save.disabled).toBe(true);
    fireEvent.click(within(dialog).getAllByRole('radio')[3]);
    await act(async () => { fireEvent.click(save); });
    expect(resolveConflict).toHaveBeenCalledWith(conflict, { sireId_public: 'mine', imageUrl: 'theirs', photoUrl: 'theirs' });
});

test('something refused can be added anyway or left out, after a question', async () => {
    await show([refused, waiting]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Bekijken' })[0]);
    expect(document.body.textContent).not.toContain('TMP-');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Toch toevoegen' })); });
    expect(retryWrite).toHaveBeenCalledWith(refused, { addAnyway: true });
    window.confirm = jest.fn(() => false);
    fireEvent.click(screen.getAllByRole('button', { name: 'Weglaten' })[0]);
    expect(discardQueuedWrite).not.toHaveBeenCalled();
    window.confirm = jest.fn(() => true);
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: 'Weglaten' })[0]); });
    expect(discardQueuedWrite).toHaveBeenCalledWith('2');
});

test('the badge is shown only for what is waiting, and a temporary id is never shown', async () => {
    await show([waiting, { ...waiting, id: '4', kind: 'update', url: '/enclosures/e1/tasks/t/complete', temp: {} }], (
        <><p data-testid="new"><RecordId record={{ id_public: 'TMP-CCCCCCCC' }} /></p><p data-testid="known"><RecordId record={{ id_public: 'CTC9' }} /></p><p data-testid="cage"><NotSentBadge record={{ _id: 'e1' }} /></p></>
    ));
    expect(screen.getByTestId('new').textContent.trim()).toBe('Nog niet verstuurd');
    expect(screen.getByTestId('known').textContent).toBe('CTC9');
    expect(screen.getByTestId('cage').textContent.trim()).toBe('Nog niet verstuurd');
});
