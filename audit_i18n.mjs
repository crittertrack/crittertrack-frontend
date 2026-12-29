import fs from 'fs';
import path from 'path';

const ROOT = 'C:/Projects/crittertrack-frontend';
const SRC = path.join(ROOT, 'src');

// Exclusions (per the two reference audit files):
//   hardcoded_text_audit_admin.md      -> src/components/admin/, src/components/moderation/,
//                                         src/components/EnhancedAdminPanel.jsx
//   hardcoded_text_audit_morningstar.md -> src/components/pages/ (incl. pages/home/)
const EXCLUDE_DIR_PREFIXES = [
    'src/components/admin',
    'src/components/moderation',
    'src/components/pages',
    'src/i18n',
];
const EXCLUDE_FILES = new Set([
    'src/components/EnhancedAdminPanel.jsx',
]);

function rel(p) { return path.relative(ROOT, p).replace(/\\/g, '/'); }

function isExcluded(filePath) {
    const r = rel(filePath);
    for (const prefix of EXCLUDE_DIR_PREFIXES) {
        if (r === prefix || r.startsWith(prefix + '/')) return true;
    }
    if (EXCLUDE_FILES.has(r)) return true;
    if (/\.test\.(js|jsx|ts|tsx)$/.test(r)) return true;
    return false;
}

const exts = new Set(['.js', '.jsx', '.ts', '.tsx']);
const files = [];
function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (exts.has(path.extname(entry.name))) files.push(full);
    }
}
walk(SRC);
files.sort();

// Load English source-of-truth catalog as data.
// (file is .js with ESM `export default`; package.json has no "type":"module", so read+eval the object literal)
const enSrc = fs.readFileSync(path.join(ROOT, 'src/i18n/locales/en.js'), 'utf8')
    .replace(/^[\s\S]*?export default\s*/s, '')
    .replace(/;\s*$/, '');
const en = new Function('return ' + enSrc)();

function flatten(obj, prefix = '') {
    const out = {};
    for (const [k, v] of Object.entries(obj || {})) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flatten(v, key));
        else out[key] = v;
    }
    return out;
}
const EN_KEYS = new Set(Object.keys(flatten(en)));

// Helpers
const HAS_LETTER = /\p{L}/u;
const ID_PATTERN = /^(?=.*\d)[A-Z][A-Z0-9\-]{2,}$/;
const COUNTRY_CODE = /^[A-Z]{2}$/;
const URL_RE = /^https?:\/\//;

const SKIP_TOKENS = new Set([
    'skip', 'overwrite', 'createnew', 'json', 'csv', 'xlsx', 'zip', 'clipboard',
    'true', 'false', 'null', 'undefined', 'none', 'blank', 'offline', 'online',
]);

function stripNonText(line) {
    let work = line
        .replace(/className\s*=\s*(['"]).*?\1/g, '')
        .replace(/className\s*=\s*\{[^}]*\}/g, '')
        .replace(/\bstyle\s*=\s*\{[^}]*\}/g, '');
    work = work
        .replace(/\b(?:t|i18n\.t)\s*\(\s*(['"]).*?\1\s*\)/g, '')
        .replace(/\buseTranslation\s*\(\s*\)\s*\.\s*t\s*\(\s*(['"]).*?\1\s*\)/g, '');
    return work;
}

function extractHardcoded(content) {
    const findings = [];
    const seen = new Set();
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const ln = i + 1;
        if (/^\s*\/\//.test(line)) continue;
        if (/^\s*import /.test(line)) continue;
        const work = stripNonText(line);
        const re = /(['"])([^\1]*?)\1/g;
        let m;
        while ((m = re.exec(work)) !== null) {
            const str = m[2];
            if (!str || str.length < 2) continue;
            if (str.startsWith('${') || str.startsWith('\\')) continue;
            const lower = str.toLowerCase();
            if (SKIP_TOKENS.has(lower)) continue;
            if (COUNTRY_CODE.test(str)) continue;
            if (ID_PATTERN.test(str)) continue;
            if (URL_RE.test(str)) continue;
            if (!HAS_LETTER.test(str)) continue;
            const key = `${ln}|${str}`;
            if (seen.has(key)) continue;
            seen.add(key);
            findings.push({ ln, str, line: line.trim().slice(0, 200) });
        }
    }
    return findings;
}

const T_KEY_RE = /\b(?:t|useTranslation\s*\(\s*\)\s*\.\s*t|i18n\.t)\s*\(\s*(['"])([^'"]*?)\1\s*/g;
const DYNAMIC_T_RE = /\b(?:t|useTranslation\s*\(\s*\)\s*\.\s*t|i18n\.t)\s*\(\s*(?!['"])/;

function extractTKeys(content) {
    const keys = [];
    let m;
    while ((m = T_KEY_RE.exec(content)) !== null) keys.push(m[2]);
    const dynamic = DYNAMIC_T_RE.test(content);
    return { keys, dynamic };
}

// ---------------------------------------------------------------------------
// Run audit
// ---------------------------------------------------------------------------
const hardcodedResults = {};   // relPath -> findings[]
const missingKeyResults = {};  // relPath -> { missing: [], dynamic: bool, used: [] }
let fileCount = 0;

for (const file of files) {
    if (isExcluded(file)) continue;
    fileCount++;
    const content = fs.readFileSync(file, 'utf8');
    const r = rel(file);

    const hc = extractHardcoded(content);
    if (hc.length) hardcodedResults[r] = hc;

    const { keys, dynamic } = extractTKeys(content);
    const missing = keys.filter(k => !EN_KEYS.has(k));
    if (missing.length || dynamic) {
        missingKeyResults[r] = { missing: [...new Set(missing)], dynamic, used: [...new Set(keys)] };
    }
}
// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const out = [];
out.push('# i18n Audit Report');
out.push('');
out.push(`Generated: ${new Date().toISOString()}`);
out.push(`Audited source files: ${fileCount}`);
out.push(`Locale catalog: src/i18n/locales/en.js (${EN_KEYS.size} flattened keys)`);
out.push('');
out.push('## Excluded (already audited / not user-facing UI)');
out.push('- `src/components/admin/**` (hardcoded_text_audit_admin.md)');
out.push('- `src/components/moderation/**` (hardcoded_text_audit_admin.md)');
out.push('- `src/components/EnhancedAdminPanel.jsx` (hardcoded_text_audit_admin.md)');
out.push('- `src/components/pages/**` incl. `src/components/pages/home/**` (hardcoded_text_audit_morningstar.md)');
out.push('- `src/i18n/**` (locale data, not UI)');
out.push('- `*.test.*` files (not runtime UI)');
out.push('- Emoji / symbols / numbers-only strings');
out.push('');

function tableHeader() {
    return ['| File | Line | Text |', '|---|---|---|'];
}

// --- Missing t() calls ---
out.push('## 1. Missing `t(` calls — hardcoded user-facing text not wrapped in `t()`');
out.push('');
const hcFiles = Object.keys(hardcodedResults).sort();
out.push(`Files with hardcoded text: ${hcFiles.length}`);
out.push(`Total hardcoded occurrences: ${Object.values(hardcodedResults).reduce((a, b) => a + b.length, 0)}`);
out.push('');
for (const r of hcFiles) {
    out.push(`### ${r}`);
    out.push(...tableHeader());
    for (const f of hardcodedResults[r]) {
        out.push(`| ${r} | L${f.ln.toString().padStart(4)} | "${f.str.replace(/\|/g, '\\|')}" |`);
        out.push(`| &nbsp; | &nbsp; | ${f.line.replace(/\|/g, '\\|')} |`);
    }
    out.push('');
}

// --- Missing keys ---
out.push('## 2. Missing keys — `t()` keys NOT present in `en.js`');
out.push('');
const mkFiles = Object.keys(missingKeyResults).sort();
out.push(`Files with missing keys: ${mkFiles.length}`);
out.push(`Total missing key occurrences: ${Object.values(missingKeyResults).reduce((a, b) => a + b.missing.length, 0)}`);
out.push('');
for (const r of mkFiles) {
    const { missing, dynamic, used } = missingKeyResults[r];
    out.push(`### ${r}`);
    if (missing.length) {
        out.push('Missing keys:');
        for (const k of missing) out.push(`- \`t('${k.replace(/\|/g, '\\|')})'\``);
    }
    if (dynamic) {
        out.push('Dynamic / variable keys (could not be validated):');
        out.push('- `t()` called with a non-literal / variable key');
    }
    out.push('');
}

// --- Notes ---
out.push('## Notes');
out.push('- Only string-literal keys passed to `t()`, `i18n.t()`, or `useTranslation().t()` are validated against `en.js`.');
out.push('- Template-literal or variable keys (e.g. `t(\`...\`)`, `t(someVar)`) cannot be statically validated.');
out.push('- Lines containing a `t(` call have their `t()` arguments masked before scanning for hardcoded text.');
out.push('- CSS class names (`className=`) and inline `style={}` are excluded from hardcoded-text detection.');
out.push('- Strings that are pure emoji / symbols / numbers (no letters) are excluded per the audit scope.');
out.push('');

const report = out.join('\n');
const reportPath = path.join(ROOT, 'i18n_audit_report.md');
fs.writeFileSync(reportPath, report, 'utf8');

console.log('=== i18n AUDIT SUMMARY ===');
console.log(`Audited files: ${fileCount}`);
console.log(`en.js keys: ${EN_KEYS.size}`);
console.log(`\n[1] Missing t() calls (hardcoded text):`);
console.log(`  Files: ${hcFiles.length}, Occurrences: ${Object.values(hardcodedResults).reduce((a, b) => a + b.length, 0)}`);
console.log(`\n[2] Missing keys (t() key not in en.js):`);
console.log(`  Files: ${mkFiles.length}, Missing occurrences: ${Object.values(missingKeyResults).reduce((a, b) => a + b.missing.length, 0)}`);
console.log(`\nReport written to: ${reportPath}`);

