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
const report = [];

srcFiles.forEach(filePath => {
  const relPath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  const importSources = new Map(); // source -> count

  lines.forEach(line => {
    const match = line.match(/^import\s+.*?from\s+['"]([^'"]+)['"]/);
    if (match) {
      const source = match[1];
      importSources.set(source, (importSources.get(source) || 0) + 1);
    }
  });

  const duplicates = [];
  for (const [source, count] of importSources.entries()) {
    if (count > 1) {
      duplicates.push(`${source} (${count} times)`);
    }
  }

  if (duplicates.length > 0) {
    report.push({ file: relPath, duplicates });
  }
});

console.log(`Files with duplicate module imports: ${report.length}`);
report.forEach(r => {
  console.log(`  - ${r.file}: ${r.duplicates.join(', ')}`);
});
