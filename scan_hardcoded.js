const fs = require('fs');
const path = 'C:/Projects/crittertrack-frontend/src/components/Profile/ProfileEditForm.jsx';
const content = fs.readFileSync(path, 'utf8');
const lines = content.split('\n');

// Collect candidate hardcoded string literals not inside t('...')
const candidates = [];
const seen = new Set();

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const ln = i + 1;

    // Skip comment-only lines
    if (/^\s*\/\//.test(line)) continue;
    // Skip import statements
    if (/^\s*import /.test(line)) continue;

    // Already using t() calls — skip whole line to avoid picking up import path strings etc.
    if (/t\(['"]/.test(line)) continue;

    // Find all double/single-quoted literals
    const re = /(['"])([^\1]+?)\1/g;
    let m;
    while ((m = re.exec(line)) !== null) {
        const str = m[2];
        if (!str || str.length < 2) continue;
        // Skip template literal pieces
        if (str.startsWith('${') || str.startsWith('\\')) continue;
        // Skip non-UI tokens
        const skipTokens = ['skip','overwrite','createNew','json','csv','xlsx','zip','clipboard','true','false','null','undefined','none','blank','offline','online','public','private','active','inactive','all','none','male','female','intersex','mixed','unknown','pet','growout','breeder','available','booked','retired','deceased','culled','rehomed','quarantine','treatment','inTreatment','pregnant','nursing','inMating','plannedMating','ownedAnimal','unownedAnimal','publicAnimal','privateAnimal','success','error','warning','info','loading','loading','save','cancel','delete','edit','update','create','add','remove','close','back','next','previous','search','filter','refresh','clear','done','confirm','loading','skip','copy','print','download','share','like','dislike','up','down','left','right','top','bottom','start','end','first','last','prev','next','open','hide','show','expand','collapse','toggle','enable','disable','lock','unlock','reset','submit','apply','reject','approve','deny','verify','verify','verify'];
        if (skipTokens.includes(str.toLowerCase())) continue;
        // Skip country codes / currency codes
        if (/^[A-Z]{2}$/.test(str)) continue;
        // Skip URL-like
        if (/^https?:\/\//.test(str)) continue;
        // Skip className-ish long css? ignore lines with className
        if (line.includes('className=')) continue;
        const key = ln + '|' + str;
        if (seen.has(key)) continue;
        seen.add(key);
        candidates.push({ ln, str, line: line.trim().slice(0, 180) });
    }
}

console.log(`Found ${candidates.length} candidate hardcoded strings:\n`);
candidates.forEach(c => console.log(`L${c.ln.toString().padStart(4)}: "${c.str}"  // ${c.line}`));
