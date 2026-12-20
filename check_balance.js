const fs = require('fs');
const src = fs.readFileSync('src/components/pages/home/PlannedLitters.jsx', 'utf8');
const lines = src.split('\n');
let inStr = null, esc = false, inLineComment = false, inBlockComment = false;
let p = 0, b = 0, c = 0;
const pairs = { ')': '(', ']': '[', '}': '{' };
const opens = { '(': ')', '[': ']', '{': '}' };
for (let li = 0; li < lines.length; li++) {
  const line = lines[li];
  const start = { p, b, c };
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inBlockComment) { if (ch === '*' && line[i + 1] === '/') { inBlockComment = false; i++; } continue; }
    if (inLineComment) { continue; }
    if (inStr) { if (esc) { esc = false; } else if (ch === '\\') esc = true; else if (ch === inStr) inStr = null; continue; }
    if (ch === '/' && line[i + 1] === '/') { inLineComment = true; i++; continue; }
    if (ch === '/' && line[i + 1] === '*') { inBlockComment = true; i++; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }
    if (opens[ch]) { if (ch === '(') p++; else if (ch === '[') b++; else c++; }
    else if (pairs[ch]) { if (ch === ')') p--; else if (ch === ']') b--; else c--; }
  }
  inLineComment = false;
  console.log('L' + (li + 1) + ' p=' + p + ' b=' + b + ' c=' + c + ' | ' + line.slice(0, 60));
}
console.log('FINAL p=' + p + ' b=' + b + ' c=' + c);
