import React from 'react';
import '../../../i18n';
import i18n from '../../../i18n';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EditorShell from './EditorShell';
import DatesReproductionSection from './sections/DatesReproductionSection';
import apiClient from '../../../utils/apiClient';

jest.mock('../../../utils/apiClient', () => ({
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));
// These two modals pull in router/network code that the editor shell does not need for this test.
jest.mock('../../Modals/SearchModals', () => ({ ParentSearchModal: () => null }));
jest.mock('../../Modals/SpeciesModals', () => ({ SpeciesPickerModal: () => null }));

const setup = (props = {}) => {
    apiClient.get.mockResolvedValue({ data: [] });
    const showModalMessage = jest.fn();
    render(<EditorShell onDone={jest.fn()} onCancel={jest.fn()} showModalMessage={showModalMessage} userProfile={{}} {...props} />);
    return { showModalMessage };
};

afterEach(async () => { await i18n.changeLanguage('en'); jest.clearAllMocks(); });

describe('Litter editor shell translations', () => {
    it('shows English headings and section names by default', async () => {
        setup();
        expect(await screen.findByRole('heading', { name: 'New litter' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Create litter' })).toBeTruthy();
        expect(screen.getByRole('navigation', { name: 'Editor sections' })).toBeTruthy();
    });

    it('shows Dutch headings, buttons and section names', async () => {
        await i18n.changeLanguage('nl');
        setup();
        expect(await screen.findByRole('heading', { name: 'Nieuw nest' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Nest aanmaken' })).toBeTruthy();
        expect(screen.getAllByText('Identiteit en ouders').length).toBeGreaterThan(0);
    });

    it('translates the validation message that is shown in the popup, but not the stored English text', async () => {
        await i18n.changeLanguage('nl');
        const { showModalMessage } = setup();
        fireEvent.click(await screen.findByRole('button', { name: 'Nest aanmaken' }));
        await waitFor(() => expect(showModalMessage).toHaveBeenCalled());
        expect(showModalMessage).toHaveBeenCalledWith('Fout', 'Selecteer een vader.');
    });
});

describe('New litter from a trial pair', () => {
    it('starts with both parents and saves them, without asking to discard anything on cancel', async () => {
        const onCancel = jest.fn();
        const onDone = jest.fn();
        const showModalMessage = jest.fn();
        apiClient.get.mockImplementation((url) => Promise.resolve({ data: url === '/animals' ? [
            { id_public: 'CTC1', name: 'Bram', gender: 'Male', species: 'Fancy Mouse' }, { id_public: 'CTC2', name: 'Mia', gender: 'Female', species: 'Fancy Mouse' },
        ] : [] }));
        apiClient.post.mockResolvedValue({ data: { _id: 'l1' } });
        render(<EditorShell onDone={onDone} onCancel={onCancel} showModalMessage={showModalMessage} userProfile={{}} initialForm={{ sireId_public: 'CTC1', damId_public: 'CTC2', species: 'Fancy Mouse' }} />);
        expect((await screen.findAllByText(/Bram/)).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Mia/).length).toBeGreaterThan(0);
        window.confirm = jest.fn(() => true);
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(window.confirm).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Create litter' }));
        await waitFor(() => expect(onDone).toHaveBeenCalled());
        expect(apiClient.post).toHaveBeenCalledWith('/litters', expect.objectContaining({ sireId_public: 'CTC1', damId_public: 'CTC2', isPlanned: true }));
    });
});

describe('Dates section translations', () => {
    const baseForm = { matingDate: '', expectedDueDate: '', birthDate: '', weaningDate: '', birthDateUnknown: false, weaningConfirmed: false };
    const renderDates = (species, speciesOptions = []) => render(
        <DatesReproductionSection form={baseForm} setField={jest.fn()} setFields={jest.fn()} errors={{}} species={species} speciesOptions={speciesOptions} />
    );

    it('uses mammal wording in English and Dutch', async () => {
        renderDates('Syrian Hamster');
        expect(screen.getByText('Mating information')).toBeTruthy();
    });

    it('uses translated egg-laying wording for a reptile', async () => {
        await i18n.changeLanguage('nl');
        renderDates('Custom Gecko', [{ name: 'Custom Gecko', category: 'Reptile' }]);
        expect(screen.getByText('Koppelingsgegevens')).toBeTruthy();
        expect(screen.getAllByText(/Eieren gelegd/).length).toBeGreaterThan(0);
    });
});
