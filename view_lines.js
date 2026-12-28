const fs = require('fs');
const path = process.argv[2];
const start = parseInt(process.argv[3], 10);
const end = parseInt(process.argv[4], 10);
const s = fs.readFileSync(path, 'utf8');
const lines = s.split(/\r?\n/);
for (let i = start; i <= end && i < lines.length; i++) {
    console.log(`${i + 1}: ${lines[i]}`);
}
