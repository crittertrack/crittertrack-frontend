const fs = require('fs');
const path = require('path');

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!file.includes('locales') && !file.includes('legal') && !file.includes('data') && !file.includes('node_modules')) {
        getAllFiles(fullPath, arrayOfFiles);
      }
    } else if (file.endsWith('.jsx')) {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

const jsxFiles = getAllFiles(path.join(__dirname, '../src'));
const unbounds = [];

jsxFiles.forEach(filePath => {
  const relPath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');

  // Check if file uses t('...') or t(`...`) in JSX or component functions
  // but doesn't have `const { t } = useTranslation()` or `useTranslation()`
  const hasTCall = /\bt\s*\(\s*['"`]/.test(content);
  const hasUseTranslation = content.includes('useTranslation');

  if (hasTCall && !hasUseTranslation) {
    unbounds.push(relPath);
  }
});

console.log(`JSX files calling t('...') without useTranslation:`, unbounds);
