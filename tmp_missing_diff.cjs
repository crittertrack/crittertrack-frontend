// Temporary analysis script: compare locale key sets
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'i18n', 'locales');

function loadLocale(file) {
    let s = fs.readFileSync(path.join(dir, file), 'utf8').replace(/^\uFEFF/, '');
    s = s.replace(/^\/\/.*$/gm, '').trim().replace(/^export default\s*/, '').replace(/;\s*$/, '').trim();
    return new Function('return (' + s + ')')();
}

function collect(obj, prefix, out) {
    for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? prefix + '.' + k : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) {
            collect(v, key, out);
        } else {
            out[key] = v;
        }
    }
}

const en = loadLocale('en.js');
const nl = loadLocale('nl.js');
const fr = loadLocale('fr.js');

const enKeys = {}, nlKeys = {}, frKeys = {};
collect(en, '', enKeys);
collect(nl, '', nlKeys);
collect(fr, '', frKeys);

function diff(base, other) {
    return Object.keys(other).filter(k => !(k in base));
}

const nlMissing = diff(enKeys, nlKeys); // keys in nl not in en (extras)
const frMissing = diff(enKeys, frKeys);

const enMissingNl = diff(nlKeys, enKeys); // keys in en not in nl (missing in nl)
const enMissingFr = diff(frKeys, enKeys); // keys in en not in fr

console.log('EN keys:', Object.keys(enKeys).length);
console.log('NL keys:', Object.keys(nlKeys).length);
console.log('FR keys:', Object.keys(frKeys).length);
console.log('\nMissing in NL (' + enMissingNl.length + '):');
console.log(enMissingNl.join('\n'));
console.log('\nMissing in FR (' + enMissingFr.length + '):');
console.log(enMissingFr.join('\n'));
console.log('\nExtra in NL (' + nlMissing.length + '):');
console.log(nlMissing.join('\n'));
console.log('\nExtra in FR (' + frMissing.length + '):');
console.log(frMissing.join('\n'));
