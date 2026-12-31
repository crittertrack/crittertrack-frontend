import React from 'react';
import { render, screen } from '@testing-library/react';
import i18n from '../../i18n';
import LegalDocument from './LegalDocument';

describe('LegalDocument', () => {
    afterEach(() => i18n.changeLanguage('en'));

    it.each([
        ['en', 'privacy', '1. Information We Collect'],
        ['fr', 'privacy', '1. Informations que nous collectons'],
        ['nl', 'privacy', '1. Gegevens die we verzamelen'],
        ['de', 'privacy', '1. Welche Daten wir erheben'],
        ['de', 'terms', '1. CritterTrack nutzen'],
        ['it', 'privacy', '1. Dati che raccogliamo'],
        ['it', 'terms', '1. Usare CritterTrack'],
        ['es', 'privacy', '1. Datos que recogemos'],
        ['es', 'terms', '1. Usar CritterTrack'],
        ['pl', 'privacy', '1. Jakie dane zbieramy'],
        ['pl', 'terms', '1. Korzystanie z CritterTrack'],
        ['en', 'terms', '1. Using CritterTrack'],
        ['fr', 'terms', '1. Utiliser CritterTrack'],
        ['nl', 'terms', '1. CritterTrack gebruiken'],
    ])('renders the %s %s document with the contact email link', async (lang, kind, heading) => {
        await i18n.changeLanguage(lang);
        render(<LegalDocument kind={kind} />);
        expect(screen.getByText(heading)).toBeTruthy();
        const link = screen.getByRole('link', { name: 'crittertrackowner@gmail.com' });
        expect(link.getAttribute('href')).toBe('mailto:crittertrackowner@gmail.com');
    });
});
