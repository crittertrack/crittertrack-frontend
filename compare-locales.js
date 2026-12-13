const fs = require('fs');

// Read all three locale files
const enSrc = fs.readFileSync('c:\\Projects\\crittertrack-frontend\\src\\i18n\\locales\\en.js', 'utf8');
const frSrc = fs.readFileSync('c:\\Projects\\crittertrack-frontend\\src\\i18n\\locales\\fr.js', 'utf8');
const nlSrc = fs.readFileSync('c:\\Projects\\crittertrack-frontend\\src\\i18n\\locales\\nl.js', 'utf8');

// Extract keys using regex - find all 'key:' patterns with string values
function extractKeys(src) {
    const keys = [];
    // Match patterns like keyName: 'value' or keyName: "value" (top-level keys)
    // Also match nested keys
    const matches = src.matchAll(/^\s+([a-zA-Z_][\w]*):\s*['"]/gm);
    for (const m of matches) {
        keys.push(m[1]);
    }
    return keys;
}

const enKeys = extractKeys(enSrc);
const frKeys = extractKeys(frSrc);
const nlKeys = extractKeys(nlSrc);

console.log('=== EN keys count:', enKeys.length);
console.log('=== FR keys count:', frKeys.length);
console.log('=== NL keys count:', nlKeys.length);

// Find keys in EN but not in FR
const missingFromFr = enKeys.filter(k => !frKeys.includes(k));
console.log('\n=== Keys in EN but missing from FR (' + missingFromFr.length + '):');
missingFromFr.forEach(k => console.log('  - ' + k));

// Find keys in EN but not in NL
const missingFromNl = enKeys.filter(k => !nlKeys.includes(k));
console.log('\n=== Keys in EN but missing from NL (' + missingFromNl.length + '):');
missingFromNl.forEach(k => console.log('  - ' + k));