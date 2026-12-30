import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import i18n from '../../i18n';
import CommunicationTab from './CommunicationTab';

beforeEach(async () => {
    await i18n.changeLanguage('en');
    global.fetch = jest.fn(async () => ({ ok: true, headers: { get: () => 'application/json' }, json: async () => ({ recipientCount: 3 }) }));
});

const sent = () => JSON.parse(global.fetch.mock.calls[0][1].body);
const choose = () => {
    const { container } = render(<CommunicationTab API_BASE_URL="/api" authToken="x" />);
    fireEvent.change(container.querySelector('select'), { target: { value: 'notice' } });
};

test('the ready-made reminder needs no text and cannot be scheduled', async () => {
    choose();
    expect(screen.queryByPlaceholderText('Brief subject line')).toBeNull();
    expect(screen.queryByText(i18n.t('adminUi.scheduleForLater'))).toBeNull();
    fireEvent.click(screen.getByLabelText('Only accounts without a breeding status'));
    fireEvent.click(screen.getByText(i18n.t('adminUi.sendNow')));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect(sent()).toMatchObject({ type: 'notice', template: 'breederStatus', onlyUnlisted: true });
    expect(await screen.findByText(/to 3 users/)).toBeTruthy();
});

test('a notice with your own text needs a subject and a message', async () => {
    choose();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: '' } });
    fireEvent.click(screen.getByText(i18n.t('adminUi.sendNow')));
    expect(await screen.findByText(new RegExp(i18n.t('adminUi.subjectAndMessageAreRequired')))).toBeTruthy();
    expect(global.fetch).not.toHaveBeenCalled();
});
