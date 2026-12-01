import React, { act } from 'react';
import { render, screen } from '@testing-library/react';
import i18n from '../i18n';
import GeneralTaskModal from './GeneralTaskModal';

beforeEach(async () => {
    await i18n.changeLanguage('en');
});

it('translates task labels while preserving saved task-type values', async () => {
    render(
        <GeneralTaskModal
            isOpen
            onClose={jest.fn()}
            onSave={jest.fn()}
            task={null}
            animals={[]}
        />
    );

    expect(screen.getByText('Task Name')).not.toBeNull();

    await act(async () => {
        await i18n.changeLanguage('nl');
    });

    expect(screen.getByText('Taaknaam')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Voeding' }).value).toBe('Feeding');
});
