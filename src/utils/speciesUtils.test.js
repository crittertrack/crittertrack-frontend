import i18n from '../i18n';
import { getLocalizedSpeciesName, getSpeciesDisplayName } from './speciesUtils';

describe('species display names', () => {
    afterEach(async () => {
        await i18n.changeLanguage('en');
    });

    it('uses Dutch singular and plural names for the species list', async () => {
        await i18n.changeLanguage('nl');

        expect(getLocalizedSpeciesName('Fancy Mouse')).toBe('Kleurmuis');
        expect(getSpeciesDisplayName('Fancy Mouse')).toBe('Kleurmuizen');
    });

    it('preserves canonical names when no translation exists', async () => {
        await i18n.changeLanguage('fr');

        expect(getLocalizedSpeciesName('User Added Species')).toBe('User Added Species');
        expect(getSpeciesDisplayName('User Added Species')).toBe('User Added Species');
    });
});
