import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en';
import nl from './locales/nl';
import fr from './locales/fr';

export const SUPPORTED_LANGUAGES = [
    { code: 'en', label: 'English', flag: 'gb' },
    { code: 'nl', label: 'Nederlands', flag: 'nl' },
    { code: 'fr', label: 'Français', flag: 'fr' },
];

export const STORAGE_KEY = 'ct_lang';

// Read the saved language synchronously before init so the very first React
// render already uses the correct language — no flash of English before Dutch/FR.
let initialLng = 'en';
if (typeof window !== 'undefined') {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && ['en', 'nl', 'fr'].includes(saved)) {
            initialLng = saved;
        }
    } catch {
        // localStorage unavailable (e.g. private mode / blocked) — fall back to 'en'
    }
}

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            nl: { translation: nl },
            fr: { translation: fr },
        },
        lng: initialLng,
        fallbackLng: 'en',
        supportedLngs: ['en', 'nl', 'fr'],
        load: 'languageOnly',
        interpolation: {
            escapeValue: false,
        },
        detection: {
            order: ['localStorage', 'navigator', 'htmlTag'],
            caches: ['localStorage'],
            lookupLocalStorage: STORAGE_KEY,
            lookupQuerystring: 'lang',
        },
    });

export default i18n;
