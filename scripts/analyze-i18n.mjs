import en from '../src/i18n/locales/en.js';
import fr from '../src/i18n/locales/fr.js';
import nl from '../src/i18n/locales/nl.js';

function getPaths(obj, prefix = '') {
  let paths = [];
  for (const key of Object.keys(obj)) {
    const currentPath = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      paths.push(...getPaths(obj[key], currentPath));
    } else {
      paths.push(currentPath);
    }
  }
  return paths;
}

const enPaths = new Set(getPaths(en));
const frPaths = new Set(getPaths(fr));
const nlPaths = new Set(getPaths(nl));

console.log(`EN total keys: ${enPaths.size}`);
console.log(`FR total keys: ${frPaths.size}`);
console.log(`NL total keys: ${nlPaths.size}`);

const allPaths = new Set([...enPaths, ...frPaths, ...nlPaths]);
console.log(`Total unique key paths across all locales: ${allPaths.size}`);

const missingInEn = [...allPaths].filter(p => !enPaths.has(p));
const missingInFr = [...allPaths].filter(p => !frPaths.has(p));
const missingInNl = [...allPaths].filter(p => !nlPaths.has(p));

console.log(`\nKeys missing in EN: ${missingInEn.length}`);
if (missingInEn.length > 0) console.log(missingInEn);

console.log(`\nKeys missing in FR: ${missingInFr.length}`);
if (missingInFr.length > 0) console.log(missingInFr.slice(0, 30));

console.log(`\nKeys missing in NL: ${missingInNl.length}`);
if (missingInNl.length > 0) console.log(missingInNl.slice(0, 30));
