const fs = require('fs');
const parser = require('@babel/parser');

const file = process.argv[2];
const targetLine = parseInt(process.argv[3], 10);
const src = fs.readFileSync(file, 'utf8');
const ast = parser.parse(src, { sourceType: 'module', plugins: ['jsx'] });

function collectJSXElements(node, acc) {
    if (!node || typeof node.type !== 'string') return acc;
    if (node.type === 'JSXElement') {
        acc.push(node);
    }
    for (const key of Object.keys(node)) {
        if (key === 'loc' || key === 'range' || key === 'start' || key === 'end') continue;
        const v = node[key];
        if (Array.isArray(v)) {
            for (const c of v) {
                if (c && typeof c.type === 'string') collectJSXElements(c, acc);
            }
        } else if (v && typeof v.type === 'string') {
            collectJSXElements(v, acc);
        }
    }
    return acc;
}

const all = [];
collectJSXElements(ast, all);
const target = all.find(el => el.openingElement.loc.start.line === targetLine);
if (!target) { console.log('not found: line ' + targetLine); process.exit(0); }

function nameOf(opening) {
    if (!opening.name) return '?';
    if (opening.name.type === 'JSXIdentifier') return opening.name.name;
    if (opening.name.type === 'JSXMemberExpression') return nameOf(opening.name.object) + '.' + opening.name.property.name;
    return '?';
}

function print(el, depth) {
    const pad = '  '.repeat(depth);
    const opening = el.openingElement;
    console.log(pad + '<' + nameOf(opening) + '> line ' + opening.loc.start.line + (opening.selfClosing ? ' (self)' : ''));
    for (const child of el.children) {
        if (child.type === 'JSXElement') print(child, depth + 1);
    }
}

print(target, 0);

