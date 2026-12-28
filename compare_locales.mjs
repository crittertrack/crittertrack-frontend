import en from './src/i18n/locales/en.js';
import fr from './src/i18n/locales/fr.js';
import nl from './src/i18n/locales/nl.js';

const flatten = (obj, prefix = '') => {
    const out = {};
    for (const [k, v] of Object.entries(obj || {})) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object') Object.assign(out, flatten(v, key));
        else out[key] = v;
    }
    return out;
};

const enKeys = new Set(Object.keys(flatten(en)));
const check = (locale, name, filter) => {
    const keys = Object.keys(flatten(locale));
    const missing = enKeys.filter(k => !keys.includes(k));
    const relevant = filter ? missing.filter(k => k.startsWith(filter)) : missing;
    console.log(`\n=== ${name}: ${missing.length} total missing keys (${relevant.length} matching "${filter || 'all'}") ===`);
    relevant.forEach(k => console.log('  MISSING:', k));
};

const filterArg = process.argv[2] || '';
check(fr, 'FR', filterArg);
check(nl, 'NL', filterArg);
