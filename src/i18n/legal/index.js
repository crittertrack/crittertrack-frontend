import privacyEn from './privacy.en';
import privacyFr from './privacy.fr';
import privacyNl from './privacy.nl';
import termsEn from './terms.en';
import termsFr from './terms.fr';
import termsNl from './terms.nl';

const DOCS = {
    privacy: { en: privacyEn, fr: privacyFr, nl: privacyNl },
    terms: { en: termsEn, fr: termsFr, nl: termsNl },
};

// Returns the legal document ('privacy' | 'terms') in the given language, falling back to English.
export const getLegalDoc = (kind, language) => {
    const byLang = DOCS[kind] || {};
    return byLang[String(language || 'en').slice(0, 2)] || byLang.en;
};
