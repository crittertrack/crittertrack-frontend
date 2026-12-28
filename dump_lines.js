const fs = require('fs');
const file = 'c:/Projects/crittertrack-frontend/src/components/AnimalForm/AnimalFormModalV2.jsx';
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
const from = parseInt(process.argv[2], 10) - 1;
const to = parseInt(process.argv[3], 10) - 1;
const out = process.argv[4] || 'c:/tmp/chunk.txt';
const text = lines.slice(from, to + 1).map((l, i) => String(from + i + 1) + ': ' + l).join('\n');
fs.writeFileSync(out, text);
console.log('wrote ' + (to - from + 1) + ' lines to ' + out);
