import React, { act } from 'react';
import { render, screen } from '@testing-library/react';
import i18n from '../../i18n';
import AssignHealthStatusModal from './AssignHealthStatusModal';

beforeEach(async () => {
    await i18n.changeLanguage('en');
});

it('updates health-assignment labels when the selected language changes', async () => {
    render(
        <AssignHealthStatusModal
            isOpen
            onClose={jest.fn()}
            animals={[]}
            onSubmit={jest.fn()}
            saving={false}
        />
    );

    expect(screen.getByText('Additional Notes')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Preventive - New Arrival' })).not.toBeNull();

    await act(async () => {
        await i18n.changeLanguage('nl');
    });

    expect(screen.getByText('Aanvullende opmerkingen')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Preventief - Nieuwe aankomst' })).not.toBeNull();
});
