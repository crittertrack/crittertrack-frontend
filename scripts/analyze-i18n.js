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
const frPath = path.join(__dirname, '../src/i18n/locales/fr.js');
const nlPath = path.join(__dirname, '../src/i18n/locales/nl.js');

const en = loadCatalog(enPath);
const fr = loadCatalog(frPath);
const nl = loadCatalog(nlPath);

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

console.log(`EN total leaf keys: ${enLeaves.size}`);
console.log(`FR total leaf keys: ${frLeaves.size}`);
console.log(`NL total leaf keys: ${nlLeaves.size}`);

const enKeys = [...enLeaves.keys()];
const frKeys = [...frLeaves.keys()];
const nlKeys = [...nlLeaves.keys()];

let identicalOrder = true;
if (enKeys.length !== frKeys.length || enKeys.length !== nlKeys.length) {
  identicalOrder = false;
} else {
  for (let i = 0; i < enKeys.length; i++) {
    if (enKeys[i] !== frKeys[i] || enKeys[i] !== nlKeys[i]) {
      identicalOrder = false;
      console.log(`Mismatch at index ${i}: EN='${enKeys[i]}', FR='${frKeys[i]}', NL='${nlKeys[i]}'`);
      break;
    }
  }
}

console.log(`Identical Key Order across EN, FR, NL: ${identicalOrder ? 'YES (100% Identical!)' : 'NO'}`);
