import i18n from '../i18n';

/**
 * Locale for showing dates: the language of the app. The browser's own locale is used when it
 * is in that same language, so regional habits (en-US or en-GB, nl-NL or nl-BE) are kept.
 * English without an English browser is day first, as in most of Europe.
 */
export const getDateLocale = () => {
    const language = (i18n.language || 'en').slice(0, 2);
    const browserLocale = navigator.language || '';
    if (browserLocale.slice(0, 2).toLowerCase() === language) return browserLocale;
    return language === 'en' ? 'en-GB' : language;
};
