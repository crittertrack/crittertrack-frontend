const fs = require('fs');
const file = process.argv[2];
const from = parseInt(process.argv[3], 10) - 1;
const to = parseInt(process.argv[4], 10) - 1;
const src = fs.readFileSync(file, 'utf8');
const lines = src.split(/\r?\n/);
const region = lines.slice(from, to + 1);
const re = /<div\b[^>]*>|<\/div>/g;
const stack = [];
for (let i = 0; i < region.length; i++) {
    const line = region[i];
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(line)) !== null) {
        const ln = i + from + 1;
        const tok = m[0];
        if (tok.startsWith('</')) {
            if (stack.length) {
                const top = stack.pop();
                console.log('line ' + ln + ': </div>  (closes div from line ' + top.line + ')');
            } else {
                console.log('line ' + ln + ': </div>  (EXTRA close)');
            }
        } else if (!/\/>\s*$/.test(tok)) {
            stack.push({ line: i + from + 1, tok: tok.slice(0, 100) });
        } else {
            console.log('line ' + ln + ': <div .../>  (self)');
        }
    }
}
console.log('--- unclosed at end:');
stack.forEach(s => console.log('  opened at line ' + s.line + ' : ' + s.tok));
