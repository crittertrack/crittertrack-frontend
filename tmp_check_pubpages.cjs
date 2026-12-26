const fs = require('fs');
const s = fs.readFileSync('src/PublicPages.jsx', 'utf8');
const lines = s.split(/\r?\n/);
console.log('--- component starts + useTranslation occurrences ---');
lines.forEach((l, i) => {
    if (/const (PrivateAnimalScreen|PublicAnimalPage|PublicProfilePage)/.test(l)) console.log((i + 1) + ' [COMPONENT] ' + l.trim());
    if (l.includes('useTranslation')) console.log((i + 1) + ' [useTranslation] ' + l.trim());
});
console.log('--- lines 91-96 ---');
for (let i = 90; i < 96; i++) console.log((i + 1) + ': ' + lines[i]);
console.log('--- lines 292-300 ---');
for (let i = 291; i < 300; i++) console.log((i + 1) + ': ' + lines[i]);
