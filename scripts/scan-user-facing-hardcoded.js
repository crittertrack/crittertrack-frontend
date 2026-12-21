const fs = require('fs');
const path = require('path');

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (
        !file.includes('locales') &&
        !file.includes('legal') &&
        !file.includes('data') &&
        !file.includes('admin') &&
        !file.includes('moderation')
      ) {
        getAllFiles(fullPath, arrayOfFiles);
      }
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

const srcFiles = getAllFiles(path.join(__dirname, '../src'));
console.log(`Scanning ${srcFiles.length} user-facing source code files for hardcoded text...\n`);

const jsxTextMatches = [];
const attrMatches = [];
const alertMatches = [];

const JSX_TEXT_REGEX = />\s*([A-Za-z][A-Za-z0-9\s,.'"?!\-–—():;/]{2,})\s*</g;
const ATTR_REGEX = /\b(placeholder|title|aria-label|alt)\s*=\s*["']([A-Za-z][A-Za-z0-9\s,.'"?!\-–—():;/]{2,})["']/g;
const ALERT_REGEX = /\b(alert|confirm|showModalMessage|alertMessage)\(\s*["']([A-Za-z][^"']{2,})["']/g;

srcFiles.forEach((filePath) => {
  const relativePath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  lines.forEach((lineText, index) => {
    const lineNum = index + 1;
    if (lineText.trim().startsWith('//') || lineText.trim().startsWith('import') || lineText.includes('console.')) return;

    // 1. JSX Text
    let match;
    JSX_TEXT_REGEX.lastIndex = 0;
    while ((match = JSX_TEXT_REGEX.exec(lineText)) !== null) {
      const text = match[1].trim();
      if (
        text.length > 2 &&
        !text.startsWith('http') &&
        !text.includes('{') &&
        !text.includes('}') &&
        !/^[0-9\s\-+*/=%.]+$/.test(text) &&
        !['div', 'span', 'button', 'input', 'select', 'option', 'svg', 'path', 'g', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'flex', 'grid', 'hidden', 'text', 'true', 'false'].includes(text.toLowerCase())
      ) {
        jsxTextMatches.push({ file: relativePath, line: lineNum, text, lineText: lineText.trim() });
      }
    }

    // 2. User facing attributes
    ATTR_REGEX.lastIndex = 0;
    while ((match = ATTR_REGEX.exec(lineText)) !== null) {
      const attr = match[1];
      const text = match[2].trim();
      if (!text.startsWith('t(') && !text.includes('{')) {
        attrMatches.push({ file: relativePath, line: lineNum, attr, text, lineText: lineText.trim() });
      }
    }

    // 3. Alerts / confirms
    ALERT_REGEX.lastIndex = 0;
    while ((match = ALERT_REGEX.exec(lineText)) !== null) {
      const fnName = match[1];
      const text = match[2].trim();
      if (!text.includes('i18n.t') && !text.includes('t(')) {
        alertMatches.push({ file: relativePath, line: lineNum, fnName, text, lineText: lineText.trim() });
      }
    }
  });
});

console.log('==================================================');
console.log(`  USER-FACING JSX HARDCODED TEXT (${jsxTextMatches.length} occurrences)`);
console.log('==================================================');
jsxTextMatches.forEach(m => {
  console.log(`${m.file}:${m.line} -> "${m.text}"`);
  console.log(`    Code: ${m.lineText.slice(0, 100)}`);
});

console.log('\n==================================================');
console.log(`  USER-FACING HARDCODED ATTRIBUTES (${attrMatches.length} occurrences)`);
console.log('==================================================');
attrMatches.forEach(m => {
  console.log(`${m.file}:${m.line} -> ${m.attr}="${m.text}"`);
  console.log(`    Code: ${m.lineText.slice(0, 100)}`);
});

console.log('\n==================================================');
console.log(`  USER-FACING ALERTS & CONFIRMS (${alertMatches.length} occurrences)`);
console.log('==================================================');
alertMatches.forEach(m => {
  console.log(`${m.file}:${m.line} -> ${m.fnName}("${m.text}")`);
  console.log(`    Code: ${m.lineText.slice(0, 100)}`);
});
