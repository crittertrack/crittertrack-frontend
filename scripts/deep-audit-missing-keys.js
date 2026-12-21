const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadCatalog(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const transformed = code.replace(/export\s+default\s+/, 'var catalog = ');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(transformed, sandbox);
  return sandbox.catalog;
}

const enPath = path.join(__dirname, '../src/i18n/locales/en.js');
const en = loadCatalog(enPath);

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

const enLeafMap = getLeafPaths(en);
const enKeys = new Set(enLeafMap.keys());
const enSections = new Set(Object.keys(en));

console.log(`Loaded ${enKeys.size} translation keys from en.js`);

// Find all source files in src/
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
console.log(`Scanning ${srcFiles.length} source code files in src/...\n`);

const exactMissing = new Map(); // key -> list of { file, line, code }
const dynamicPatterns = new Map(); // pattern -> list of { file, line, pattern }

// Check if a key exists in catalog (or has _one/_other plural variants)
function catalogHasKey(key) {
  if (enKeys.has(key)) return true;
  if (enKeys.has(`${key}_one`) || enKeys.has(`${key}_other`)) return true;
  if (enKeys.has(`${key}_zero`)) return true;
  // Check if it's a section object (e.g. t('common') or t('animalList.sortOptions'))
  const parts = key.split('.');
  let curr = en;
  for (const p of parts) {
    if (curr && typeof curr === 'object' && p in curr) {
      curr = curr[p];
    } else {
      return false;
    }
  }
  return true;
}

// Regex patterns for matching translation usages
const LITERAL_T_REGEX = /(?:\bt|i18n\.t)\(\s*['"]([a-zA-Z0-9_\-.]+?)['"]/g;
const KEY_PROP_REGEX = /\b[a-zA-Z0-9_]*Key:\s*['"]([a-zA-Z0-9_\-.]+?)['"]/g;
const DYNAMIC_T_REGEX = /(?:\bt|i18n\.t)\(\s*[`'"]([a-zA-Z0-9_\-.]+?)(?:\$\{|\+)/g;

srcFiles.forEach((filePath) => {
  const relativePath = path.relative(path.join(__dirname, '..'), filePath).replace(/\\/g, '/');
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  lines.forEach((lineText, index) => {
    const lineNum = index + 1;

    // 1. Check literal t('...') calls
    let match;
    LITERAL_T_REGEX.lastIndex = 0;
    while ((match = LITERAL_T_REGEX.exec(lineText)) !== null) {
      const key = match[1];
      if (key.includes('.') && !catalogHasKey(key)) {
        if (!exactMissing.has(key)) exactMissing.set(key, []);
        exactMissing.get(key).push({ file: relativePath, line: lineNum, text: lineText.trim() });
      }
    }

    // 2. Check *Key: '...' properties (e.g. labelKey: 'litters.overview.markWeaned')
    KEY_PROP_REGEX.lastIndex = 0;
    while ((match = KEY_PROP_REGEX.exec(lineText)) !== null) {
      const key = match[1];
      if (key.includes('.') && !catalogHasKey(key)) {
        if (!exactMissing.has(key)) exactMissing.set(key, []);
        exactMissing.get(key).push({ file: relativePath, line: lineNum, text: lineText.trim() });
      }
    }

    // 3. Check dynamic key prefixes like t(`notifications.bar.${type}`)
    DYNAMIC_T_REGEX.lastIndex = 0;
    while ((match = DYNAMIC_T_REGEX.exec(lineText)) !== null) {
      const prefix = match[1];
      if (prefix.includes('.')) {
        if (!dynamicPatterns.has(prefix)) dynamicPatterns.set(prefix, []);
        dynamicPatterns.get(prefix).push({ file: relativePath, line: lineNum, text: lineText.trim() });
      }
    }
  });
});

console.log('==================================================');
console.log(`  EXACT MISSING KEYS REPORT (${exactMissing.size} keys)`);
console.log('==================================================');
for (const [key, occurrences] of exactMissing.entries()) {
  console.log(`\nKEY MISSING: "${key}" (${occurrences.length} occurrences)`);
  occurrences.slice(0, 3).forEach(occ => {
    console.log(`  - ${occ.file}:${occ.line} -> ${occ.text}`);
  });
}

console.log('\n==================================================');
console.log(`  DYNAMIC KEY PREFIXES FOUND (${dynamicPatterns.size} prefixes)`);
console.log('==================================================');
for (const [prefix, occurrences] of dynamicPatterns.entries()) {
  // Check how many keys starting with this prefix exist in catalog
  const matchingCatalogKeys = [...enKeys].filter(k => k.startsWith(prefix));
  console.log(`\nPREFIX: "${prefix}" -> ${matchingCatalogKeys.length} catalog keys found`);
  console.log(`  Example occurrence: ${occurrences[0].file}:${occurrences[0].line} -> ${occurrences[0].text}`);
}
