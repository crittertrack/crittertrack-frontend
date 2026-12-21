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
const duplicates = [];

srcFiles.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = content.match(/import\s+\{\s*useTranslation\s*\}\s+from\s+['"]react-i18next['"]/g);
  if (matches && matches.length > 1) {
    duplicates.push(path.relative(path.join(__dirname, '..'), filePath));
  }
});

console.log(`Files with duplicate useTranslation import:`, duplicates);
