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
const missingList = [];

srcFiles.forEach(filePath => {
  const relativePath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');

  // If file uses t(...) or i18n.t(...)
  const usesT = /\bt\(|\bi18n\.t\(/.test(content);
  const hasImport = content.includes('useTranslation');
  const hasCall = content.includes('useTranslation()');

  if (usesT && (!hasImport || !hasCall)) {
    missingList.push({ file: relativePath, reason: 'Uses t() but missing useTranslation import/call' });
  }
});

console.log(`Found ${missingList.length} files using t() without useTranslation setup:`);
missingList.forEach(m => console.log(`  - ${m.file}: ${m.reason}`));
