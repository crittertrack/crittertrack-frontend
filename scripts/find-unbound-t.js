const fs = require('fs');
const path = require('path');

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!file.includes('locales') && !file.includes('legal') && !file.includes('data')) {
        getAllFiles(fullPath, arrayOfFiles);
      }
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

const srcFiles = getAllFiles(path.join(__dirname, '../src'));
const unbound = [];

srcFiles.forEach(filePath => {
  const relPath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');

  // Check if t( is called
  // Match t( or t(` but not i18n.t or tt or getLitterFieldLabel or other functions ending in t
  const tCalls = content.match(/\bt\s*\(/g);
  if (tCalls) {
    // Check if t is defined in scope:
    // - const { t } = useTranslation()
    // - const t =
    // - function X(..., t, ...)
    // - import i18n from ... and i18n.t is used (not raw t)
    const hasUseTranslation = content.includes('useTranslation');
    const hasConstT = /\bconst\s+(\{\s*t\s*\}|t)\b/.test(content);
    const hasParamT = /\bfunction\s+\w+\s*\([^)]*\bt\b[^)]*\)/.test(content) || /\([^)]*\bt\b[^)]*\)\s*=>/.test(content);
    const hasImportI18n = content.includes('i18n');

    // If it calls t( but doesn't define t or import i18n properly
    if (!hasUseTranslation && !hasConstT && !hasParamT) {
      unbound.push(relPath);
    }
  }
});

console.log(`Files calling t() without binding t:`, unbound);
