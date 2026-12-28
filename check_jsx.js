const fs = require('fs');
const parser = require('@babel/parser');

const file = process.argv[2];
const src = fs.readFileSync(file, 'utf8');
try {
    parser.parse(src, { sourceType: 'module', plugins: ['jsx'] });
    console.log('PARSE OK: ' + file);
} catch (e) {
    console.log('PARSE ERROR in ' + file);
    console.log('  ' + e.message);
    if (e.loc) {
        console.log('  at line ' + e.loc.line + ', col ' + e.loc.column);
    }
}
