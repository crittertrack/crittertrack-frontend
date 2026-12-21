const fs = require('fs');
const path = require('path');

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!file.includes('locales') && !file.includes('node_modules') && !file.includes('build')) {
        getAllFiles(fullPath, arrayOfFiles);
      }
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

const allFiles = getAllFiles(path.join(__dirname, '../src'));
const unbound = [];

allFiles.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  const relPath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');

  // Check if file uses t( as a function call
  // e.g. \bt\s*\(
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // Match word boundary t followed by (
    if (/\bt\s*\(/.test(line)) {
      // Exclude valid uses like i18n.t, tt, getLitterFieldLabel, test('...', ...), etc.
      if (
        !line.includes('i18n.t') &&
        !line.includes('tt(') &&
        !line.includes('getLitterFieldLabel') &&
        !line.includes('translate') &&
        !line.includes('test(') &&
        !line.includes('it(') &&
        !line.includes('describe(') &&
        !line.includes('expect(')
      ) {
        // Check if t is defined in scope
        const hasUseTranslation = content.includes('useTranslation');
        const hasConstT = /\bconst\s+(\{\s*t\s*\}|t)\b/.test(content);
        const hasParamT = /\bfunction\s+\w+\s*\([^)]*\bt\b[^)]*\)/.test(content) || /\([^)]*\bt\b[^)]*\)\s*=>/.test(content) || /\bconst\s+\w+\s*=\s*\([^)]*\bt\b[^)]*\)\s*=>/.test(content);
        const hasImportI18n = content.includes('i18n');

        if (!hasUseTranslation && !hasConstT && !hasParamT && !hasImportI18n) {
          unbound.push({ file: relPath, line: idx + 1, code: line.trim() });
        }
      }
    }
  });
});

console.log(`Unbound t() calls found:`, unbound);
