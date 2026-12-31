import privacyDe from './privacy.de';
import privacyEn from './privacy.en';
import privacyEs from './privacy.es';
import privacyFr from './privacy.fr';
import privacyIt from './privacy.it';
import privacyNl from './privacy.nl';
import privacyPl from './privacy.pl';
import termsDe from './terms.de';
import termsEn from './terms.en';
import termsEs from './terms.es';
import termsFr from './terms.fr';
import termsIt from './terms.it';
import termsNl from './terms.nl';
import termsPl from './terms.pl';

const DOCS = {
    privacy: { de: privacyDe, en: privacyEn, es: privacyEs, fr: privacyFr, it: privacyIt, nl: privacyNl, pl: privacyPl },
    terms: { de: termsDe, en: termsEn, es: termsEs, fr: termsFr, it: termsIt, nl: termsNl, pl: termsPl },
};

// Returns the legal document ('privacy' | 'terms') in the given language, falling back to English.
export const getLegalDoc = (kind, language) => {
    const byLang = DOCS[kind] || {};
    return byLang[String(language || 'en').slice(0, 2)] || byLang.en;
};
