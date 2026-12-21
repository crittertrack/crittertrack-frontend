const fs = require('fs');
const path = require('path');

const homeDir = path.join(__dirname, '../src/components/pages/home');
const files = fs.readdirSync(homeDir).filter(f => f.endsWith('.jsx'));

const JSX_TEXT_REGEX = />\s*([A-Za-z][A-Za-z0-9\s,.'"?!\-–—():;/&]{1,})\s*</g;
const ATTR_REGEX = /\b(placeholder|title|aria-label|alt)\s*=\s*["']([A-Za-z][A-Za-z0-9\s,.'"?!\-–—():;/&]{1,})["']/g;

const report = [];

files.forEach(file => {
  const filePath = path.join(homeDir, file);
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  const fileMatches = [];

  lines.forEach((lineText, index) => {
    const lineNum = index + 1;
    if (lineText.trim().startsWith('//') || lineText.trim().startsWith('import') || lineText.includes('console.')) return;

    let match;
    JSX_TEXT_REGEX.lastIndex = 0;
    while ((match = JSX_TEXT_REGEX.exec(lineText)) !== null) {
      const text = match[1].trim();
      if (
        text.length > 1 &&
        !text.includes('{') &&
        !text.includes('}') &&
        !['div', 'span', 'button', 'input', 'select', 'option', 'svg', 'path', 'g', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'flex', 'grid', 'hidden', 'text', 'true', 'false', 'nil', 'null'].includes(text.toLowerCase())
      ) {
        fileMatches.push({ lineNum, type: 'text', text, lineText: lineText.trim() });
      }
    }

    ATTR_REGEX.lastIndex = 0;
    while ((match = ATTR_REGEX.exec(lineText)) !== null) {
      const attr = match[1];
      const text = match[2].trim();
      if (!text.startsWith('t(') && !text.includes('{')) {
        fileMatches.push({ lineNum, type: `attr:${attr}`, text, lineText: lineText.trim() });
      }
    }
  });

  if (fileMatches.length > 0) {
    report.push({ file, matches: fileMatches });
  }
});

console.log(`Found hardcoded strings in ${report.length} files in src/components/pages/home/\n`);

report.forEach(item => {
  console.log(`==================================================`);
  console.log(`FILE: ${item.file} (${item.matches.length} items)`);
  console.log(`==================================================`);
  item.matches.forEach(m => {
    console.log(`  L${m.lineNum} [${m.type}] "${m.text}"`);
  });
  console.log('');
});
