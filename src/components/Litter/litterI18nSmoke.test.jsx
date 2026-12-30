import React from 'react';
import { render, screen } from '@testing-library/react';
import i18n from '../../i18n';
import MatingBirthSection from './editor/sections/MatingBirthSection';
import StatsSection from './editor/sections/StatsSection';
import ObjectivesPanel from './details/ObjectivesPanel';
import EventDetailsRow from './details/EventDetailsRow';
import { optionLabel } from '../../utils/litterOptionLabels';
import { reconcileLitterFormCounts } from './editor/litterFormModel';
import { createLitter } from './editor/litterSave';
import apiClient from '../../utils/apiClient';

jest.mock('../../utils/apiClient', () => ({ __esModule: true, default: { post: jest.fn(), put: jest.fn(), get: jest.fn() } }));

// Smoke test: the converted litter screens follow the language switch, stored values stay English,
// and the egg-laying wording is used for egg-laying species.
describe('litter screens follow the language', () => {
    afterEach(async () => { await i18n.changeLanguage('en'); });

    it('translates option labels but keeps the stored value', async () => {
        await i18n.changeLanguage('nl');
        expect(optionLabel('birthMethod', 'C-Section')).toBe('Keizersnede');
        expect(optionLabel('birthMethod', 'C-Section', true)).toBe('Chirurgische hulp');
        expect(optionLabel('goal', 'Temperament')).toBe('Temperament');
        await i18n.changeLanguage('fr');
        expect(optionLabel('birthOutcome', 'All lost')).toBe('Tout perdu');
        expect(optionLabel('birthOutcome', 'All lost', true)).toBe('Tous les œufs / toute la ponte perdus');
        expect(optionLabel('birthOutcome', 'Something new')).toBe('Something new');
    });

    it('shows the objectives panel in Dutch with stored defaults translated', async () => {
        await i18n.changeLanguage('nl');
        render(<ObjectivesPanel litter={{ breedingObjectives: ['Pet Quality', 'My own goal'], keepersGrowouts: 'No grow-outs planned' }} onEdit={() => {}} />);
        expect(screen.getByText('Fokdoelen')).toBeTruthy();
        expect(screen.getByText('Huisdierkwaliteit')).toBeTruthy();
        expect(screen.getByText('My own goal')).toBeTruthy();
        expect(screen.getByText('Nee, geen plannen om jongen aan te houden')).toBeTruthy();
        expect(screen.getByText('Nog niet geëvalueerd')).toBeTruthy();
    });

    it('shows the egg-laying counts wording in French', async () => {
        await i18n.changeLanguage('fr');
        render(<StatsSection form={{}} setForm={() => {}} setField={() => {}} linkedCounts={{}} warnings={[]} species="Ball Python" speciesOptions={[{ name: 'Ball Python', category: 'Reptile' }]} />);
        expect(screen.getByText('Effectifs de la ponte / des éclosions')).toBeTruthy();
        expect(screen.getByText('Œufs non éclos / non viables')).toBeTruthy();
    });

    it('translates mating & birth section headings for an egg-laying species', async () => {
        await i18n.changeLanguage('nl');
        render(<MatingBirthSection form={{}} setField={() => {}} species="Ball Python" speciesOptions={[{ name: 'Ball Python', category: 'Reptile' }]} isEdit={false} />);
        expect(screen.getByText('Koppeling, legsel en uitkomst')).toBeTruthy();
    });

    it('translates stored event values on the details page and keeps egg wording', async () => {
        await i18n.changeLanguage('nl');
        render(<EventDetailsRow litter={{ species: 'Ball Python', birthMethod: 'C-Section', birthOutcome: 'All lost', weaningConfirmed: false }} status="born" speciesOptions={[{ name: 'Ball Python', category: 'Reptile' }]} />);
        expect(screen.getByText('Chirurgische hulp')).toBeTruthy();
        expect(screen.getByText('Alle eieren / het hele legsel verloren')).toBeTruthy();
    });

    it('shows the save-time warning confirm in the current language and posts nothing when declined', async () => {
        await i18n.changeLanguage('nl');
        const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
        const result = await createLitter(
            { litterSizeBorn: 4, stillbornCount: 5, linkedOffspringIds: [] },
            { myAnimals: [], pendingImages: [], createCounts: {}, sire: null, dam: null, userProfile: {}, authToken: 't', API_BASE_URL: '' },
        );
        expect(result).toEqual({ status: 'cancelled' });
        expect(confirmSpy.mock.calls[0][0]).toContain('Het aantal doodgeboren jongen (5) is hoger dan het totaal aantal geboren jongen (4).');
        expect(apiClient.post).not.toHaveBeenCalled();
        confirmSpy.mockRestore();
    });

    it('keeps English warning text for the model and exposes keys for translation', async () => {
        const { warnings, warningItems } = reconcileLitterFormCounts({ litterSizeBorn: 4, stillbornCount: 5 });
        expect(warnings[0]).toMatch(/Stillborn \(5\) exceeds Total Born \(4\)/);
        expect(warningItems[0]).toEqual({ key: 'stillbornExceedsTotal', params: { stillborn: 5, total: 4 } });
        await i18n.changeLanguage('nl');
        expect(i18n.t(`litters.warn.${warningItems[0].key}`, warningItems[0].params)).toBe('Het aantal doodgeboren jongen (5) is hoger dan het totaal aantal geboren jongen (4).');
    });
});
