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

// Persisted preference key. The detector's localStorage lookup reads this key,
// and the language switcher writes to it via i18n.changeLanguage().
export const STORAGE_KEY = 'ct_lang';

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            nl: { translation: nl },
            fr: { translation: fr },
        },
        fallbackLng: 'en',
        supportedLngs: ['en', 'nl', 'fr'],
        // Normalise region codes (nl-BE, fr-FR, en-US) to their language part
        // so a French browser resolves to `fr` instead of falling back to English.
        load: 'languageOnly',
        interpolation: {
            // React already escapes rendered output, so keep values unescaped to
            // allow rich text / <Trans> usage without double-escaping.
            escapeValue: false,
        },
        detection: {
            // initImmediate: true forces the detector to run synchronously during
            // i18n.init() (reading localStorage/navigator) so the first React render
            // already uses the correct language — no flash of English before Dutch/FR.
            initImmediate: true,
            order: ['localStorage', 'navigator', 'htmlTag'],
            caches: ['localStorage'],
            lookupLocalStorage: STORAGE_KEY,
            lookupQuerystring: 'lang',
        },
    });

export default i18n;