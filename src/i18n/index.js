import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en';

export const SUPPORTED_LANGUAGES = [
    { code: 'en', label: 'English', flag: 'gb' },
    { code: 'nl', label: 'Nederlands', flag: 'nl' },
    { code: 'fr', label: 'Français', flag: 'fr' },
    { code: 'de', label: 'Deutsch', flag: 'de' },
    { code: 'it', label: 'Italiano', flag: 'it' },
    { code: 'es', label: 'Español', flag: 'es' },
    { code: 'pl', label: 'Polski', flag: 'pl' },
];

export const STORAGE_KEY = 'ct_lang';

// English is part of the app, because a missing text falls back to it. Every other language is
// only downloaded when somebody uses it.
const LOADERS = {
    nl: () => [import('./locales/nl'), import('./more/nl')],
    fr: () => [import('./locales/fr'), import('./more/fr')],
    de: () => [import('./locales/de'), import('./more/de')],
    it: () => [import('./locales/it'), import('./more/it')],
    es: () => [import('./locales/es'), import('./more/es')],
    pl: () => [import('./locales/pl'), import('./more/pl')],
};
const more = {};

/** The texts of the current language that are looked up by their English sentence; {} in English. */
export const moreText = () => more[(i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2)] || {};

const lazyLanguages = {
    type: 'backend',
    init: () => {},
    read: (language, namespace, done) => {
        if (!LOADERS[language]) { done(null, {}); return; }
        Promise.all(LOADERS[language]()).then(([texts, extra]) => {
            more[language] = extra.default;
            done(null, texts.default);
        }, (error) => {
            console.error(`Could not load language ${language}:`, error);
            done(error, false);
        });
    },
};

/** The language to start in: the one chosen before, else the first browser language we have, else English. */
export const firstLanguage = (saved, browserLanguages = []) => [saved, ...browserLanguages]
    .map((language) => String(language || '').slice(0, 2).toLowerCase())
    .find((language) => SUPPORTED_LANGUAGES.some(({ code }) => code === language)) || 'en';

let initialLng = 'en';
if (typeof window !== 'undefined') {
    let saved = null;
    try {
        saved = localStorage.getItem(STORAGE_KEY);
    } catch {
        // localStorage unavailable (e.g. private mode / blocked)
    }
    initialLng = firstLanguage(saved, navigator.languages?.length ? navigator.languages : [navigator.language]);
}

// Tells browsers and screen readers which language the page is in, so they do not offer to translate it.
i18n.on('languageChanged', (lng) => { document.documentElement.lang = lng; });

/** Resolves when the saved language is loaded; the app waits for it, so there is no flash of English. */
export const i18nReady = i18n
    .use(lazyLanguages)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: { en: { translation: en } },
        partialBundledLanguages: true,
        initImmediate: false,
        lng: initialLng,
        fallbackLng: 'en',
        supportedLngs: SUPPORTED_LANGUAGES.map(({ code }) => code),
        load: 'languageOnly',
        interpolation: {
            escapeValue: false,
        },
        react: { useSuspense: false },
        detection: {
            order: ['localStorage', 'navigator', 'htmlTag'],
            caches: ['localStorage'],
            lookupLocalStorage: STORAGE_KEY,
            lookupQuerystring: 'lang',
        },
    });

export default i18n;
