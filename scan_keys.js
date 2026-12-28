const fs = require('fs');

const filePath = 'C:/Projects/crittertrack-frontend/src/components/Profile/ProfileEditForm.jsx';
const enPath = 'C:/Projects/crittertrack-frontend/src/i18n/locales/en.js';

const content = fs.readFileSync(filePath, 'utf8');
// Extract all t('key...') and i18n.t('key') keys (key may have interpolation like {name})
const keysUsed = new Set();
const re = /\b(?:t|useTranslation\s*\(\s*\)\s*\.\s*t|i18n\.t)\(\s*'([^']+)'/g;
let m;
while ((m = re.exec(content)) !== null) {
    keysUsed.add(m[1]);
}
// Also handle i18n.t('...') patterns
const re2 = /\bi18n\.t\(\s*'([^']+)'/g;
while ((m = re2.exec(content)) !== null) keysUsed.add(m[1]);

// Load en.js and flatten all keys
const enContent = fs.readFileSync(enPath, 'utf8');
// Very simple parse: collect all 'dotted.key' patterns within string literals
const enKeys = new Set();
const re3 = /'((?:[a-zA-Z0-9_\.])+?)'/g;
while ((m = re3.exec(enContent)) !== null) {
    const key = m[1];
    if (key.includes('.') || key.includes('_')) enKeys.add(key);
}

console.log('Keys used in ProfileEditForm.jsx that are NOT found in en.js as literal dotted keys:');
const missing = [];
for (const k of keysUsed) {
    if (!enKeys.has(k)) missing.push(k);
}
missing.forEach(k => console.log('  ' + k));
console.log('\nTotal keys used:', keysUsed.size, 'Total en keys:', enKeys.size);
