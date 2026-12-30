import privacyDe from './privacy.de';
import privacyEn from './privacy.en';
import privacyFr from './privacy.fr';
import privacyIt from './privacy.it';
import privacyNl from './privacy.nl';
import termsDe from './terms.de';
import termsEn from './terms.en';
import termsFr from './terms.fr';
import termsIt from './terms.it';
import termsNl from './terms.nl';

const DOCS = {
    privacy: { de: privacyDe, en: privacyEn, fr: privacyFr, it: privacyIt, nl: privacyNl },
    terms: { de: termsDe, en: termsEn, fr: termsFr, it: termsIt, nl: termsNl },
};

// Returns the legal document ('privacy' | 'terms') in the given language, falling back to English.
export const getLegalDoc = (kind, language) => {
    const byLang = DOCS[kind] || {};
    return byLang[String(language || 'en').slice(0, 2)] || byLang.en;
};
