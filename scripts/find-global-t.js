const fs = require('fs');
const path = require('path');

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!file.includes('locales') && !file.includes('node_modules')) {
        getAllFiles(fullPath, arrayOfFiles);
      }
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

const allFiles = getAllFiles(path.join(__dirname, '../src'));
const suspectFiles = [];

allFiles.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  const relPath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');

  // Find lines with t( but not i18n.t, tt, getLitterFieldLabel, etc.
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // Match standalone t( or t(` or t('
    if (/\bt\s*\(/.test(line)) {
      // Check if line contains i18n.t, tt, etc.
      if (!line.includes('i18n.t') && !line.includes('tt(') && !line.includes('getLitterFieldLabel') && !line.includes('translate') && !line.includes('useTranslation')) {
        // Check if file defines t
        const definesT = content.includes('useTranslation') || content.includes('const t') || content.includes('function') && line.includes('t');
        if (!definesT) {
          suspectFiles.push({ file: relPath, line: idx + 1, code: line.trim() });
        }
      }
    }
  });
});

console.log(`Suspect t() calls without definition:`, suspectFiles);
