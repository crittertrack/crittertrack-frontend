import { firstLanguage } from './index';

test('starts in the chosen language, else in the language of the browser, else in English', () => {
    expect(firstLanguage('nl', ['de-DE'])).toBe('nl');
    expect(firstLanguage(null, ['de-AT', 'en'])).toBe('de');
    expect(firstLanguage(null, ['sv-SE', 'pl', 'en'])).toBe('pl');
    expect(firstLanguage('xx', ['sv-SE'])).toBe('en');
    expect(firstLanguage(null, [undefined])).toBe('en');
});
