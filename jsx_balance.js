const fs = require('fs');
const file = process.argv[2];
const src = fs.readFileSync(file, 'utf8');
const lines = src.split(/\r?\n/);

// Tokenize JSX div tags in order, tracking a stack.
const tokenRe = /<\/?div\b[^>]*>/g;
let m;
const stack = [];
let line = 1;
const events = [];
while ((m = tokenRe.exec(src)) !== null) {
    // determine line of match
    const before = src.slice(0, m.index);
    const lineNo = before.split('\n').length;
    const tok = m[0];
    if (tok.startsWith('</')) {
        if (stack.length === 0) {
            events.push({ type: 'extra-close', line: lineNo, tok });
        } else {
            stack.pop();
        }
    } else if (!/\/>$/.test(tok)) {
        stack.push({ line: lineNo, tok });
    }
}
// any unclosed remain
const unclosed = stack.slice(-10);
console.log('unclosed divs (first 10):');
unclosed.forEach(u => console.log('  opened at line ' + u.line + ' : ' + u.tok.slice(0, 100)));
console.log('total unclosed: ' + unclosed.length);
