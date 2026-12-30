import i18n from '../i18n';
import { getDateLocale } from './dateLocale';
import { formatDate, formatDateShort, formatLocalDate } from './dateFormatter';

const setBrowser = (locale) => jest.spyOn(window.navigator, 'language', 'get').mockReturnValue(locale);

afterEach(async () => {
    jest.restoreAllMocks();
    await i18n.changeLanguage('en');
});

it.each([
    ['nl', 'en-US', 'nl'],
    ['nl', 'nl-BE', 'nl-BE'],
    ['fr', 'nl-NL', 'fr'],
    ['en', 'en-US', 'en-US'],
    ['en', 'nl-NL', 'en-GB'],
])('app %s with browser %s uses %s', async (language, browser, expected) => {
    setBrowser(browser);
    await i18n.changeLanguage(language);
    expect(getDateLocale()).toBe(expected);
});

it('shows dates in the language of the app', async () => {
    setBrowser('en-US');
    await i18n.changeLanguage('nl');
    expect(formatDateShort('2026-05-03')).toBe('3 mei 2026');
    expect(formatDate('2026-05-03')).toBe('03-05-2026');
    expect(formatLocalDate('2026-05-03')).toBe('3-5-2026');
    await i18n.changeLanguage('en');
    expect(formatDateShort('2026-05-03')).toBe('May 3, 2026');
});
