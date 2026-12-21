// Full structural comparison of locale catalogs (parses actual nested objects).
// Usage: node compare-locales-full.js [fix]
//   fix  - also write the missing keys (with English fallback values) into fr/nl files.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'i18n', 'locales');
const load = (name) => {
    const mod = require(path.join(dir, name));
    return mod.default || mod;
};

const en = load('en.js');
const fr = load('fr.js');
const nl = load('nl.js');

// Flatten a nested object into dotted key paths (arrays treated as leaves).
function flatten(obj, prefix = '') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flatten(v, key));
        else out[key] = v;
    }
    return out;
}

const enFlat = flatten(en);
const frFlat = flatten(fr);
const nlFlat = flatten(nl);

console.log(`EN: ${Object.keys(enFlat).length} keys | FR: ${Object.keys(frFlat).length} | NL: ${Object.keys(nlFlat).length}`);

function report(name, targetFlat) {
    const missing = Object.keys(enFlat).filter(k => !(k in targetFlat));
    const extra = Object.keys(targetFlat).filter(k => !(k in enFlat));
    console.log(`\n=== ${name} ===`);
    console.log(`Missing keys (${missing.length}):`);
    missing.forEach(k => console.log(`  - ${k}`));
    console.log(`Extra keys not in EN (${extra.length}):`);
    extra.forEach(k => console.log(`  - ${k}`));
    return { missing, extra };
}

const frReport = report('FR (fr.js)', frFlat);
const nlReport = report('NL (nl.js)', nlFlat);

// Also check interpolation placeholders: {{x}} sets must match EN.
function placeholders(s) {
    return (String(s).match(/\{\{\s*([\w]+)\s*\}\}/g) || []).map(x => x.replace(/[{}\s]/g, '')).sort().join(',');
}
function checkPlaceholders(name, targetFlat) {
    const issues = [];
    for (const k of Object.keys(enFlat)) {
        if (!(k in targetFlat)) continue;
        const pe = placeholders(enFlat[k]);
        const pt = placeholders(targetFlat[k]);
        if (pe !== pt) issues.push(`  - ${k}: EN(${pe}) vs ${name}(${pt})`);
    }
    console.log(`\n=== ${name} placeholder mismatches (${issues.length}) ===`);
    issues.forEach(i => console.log(i));
}
checkPlaceholders('FR', frFlat);
checkPlaceholders('NL', nlFlat);
