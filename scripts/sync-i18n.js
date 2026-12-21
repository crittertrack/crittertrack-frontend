const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadLocaleFile(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const transformed = code.replace(/export\s+default\s+/, 'var catalog = ');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(transformed, sandbox);
  return sandbox.catalog;
}

const enPath = path.join(__dirname, '../src/i18n/locales/en.js');
const frPath = path.join(__dirname, '../src/i18n/locales/fr.js');
const nlPath = path.join(__dirname, '../src/i18n/locales/nl.js');

const en = loadLocaleFile(enPath);
const fr = loadLocaleFile(frPath);
const nl = loadLocaleFile(nlPath);

function getLeafPaths(obj, prefix = '') {
  const map = new Map();
  for (const key of Object.keys(obj)) {
    const currentPath = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      const childMap = getLeafPaths(val, currentPath);
      for (const [k, v] of childMap.entries()) {
        map.set(k, v);
      }
    } else {
      map.set(currentPath, val);
    }
  }
  return map;
}

const enLeaves = getLeafPaths(en);
const frLeaves = getLeafPaths(fr);
const nlLeaves = getLeafPaths(nl);
const allLocaleKeys = new Set([...enLeaves.keys(), ...frLeaves.keys(), ...nlLeaves.keys()]);

// Scan all .js and .jsx files in src for t('...') / i18n.t('...') keys
function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!file.includes('locales') && !file.includes('legal')) {
        getAllFiles(fullPath, arrayOfFiles);
      }
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

const srcFiles = getAllFiles(path.join(__dirname, '../src'));
console.log(`Found ${srcFiles.length} source code files in src/`);

const codeKeys = new Set();
const regexes = [
  /\bt\(['"]([a-zA-Z0-9_\-.]+?)['"]/g,
  /\bi18n\.t\(['"]([a-zA-Z0-9_\-.]+?)['"]/g,
  /\bgetLitterFieldLabel\([^,]+,[^,]+,\s*['"]([a-zA-Z0-9_\-.]+?)['"]/g
];

srcFiles.forEach((file) => {
  const content = fs.readFileSync(file, 'utf8');
  regexes.forEach((regex) => {
    let match;
    while ((match = regex.exec(content)) !== null) {
      const key = match[1];
      // Filter out dynamic keys with template variables like ${...} or non-key strings
      if (key && key.includes('.') && !key.includes(' ') && !key.includes('${')) {
        codeKeys.add(key);
      }
    }
  });
});

console.log(`Extracted ${codeKeys.size} translation keys from source code.`);

const missingInCatalog = [];
for (const key of codeKeys) {
  if (!allLocaleKeys.has(key)) {
    missingInCatalog.push(key);
  }
}

console.log(`\nKeys found in code but missing in all 3 catalogs: ${missingInCatalog.length}`);
if (missingInCatalog.length > 0) {
  console.log(missingInCatalog);
}
