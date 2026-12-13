const fs=require('fs');
const grab=(file,marker,open)=>{const t=fs.readFileSync(file,'utf8');const i=t.indexOf(marker);if(i<0)throw new Error('no '+marker);const s=t.indexOf(open,i);const close=open==='{'?'}':']';let d=0,j=s;for(;j<t.length;j++){const c=t[j];if(c===open)d++;else if(c===close){d--;if(d===0)break}else if(c==="'"){j++;while(t[j]!=="'"){if(t[j]==='\\')j++;j++}}else if(c==='"'){j++;while(t[j]!=='"'){if(t[j]==='\\')j++;j++}}else if(c==='`'){j++;while(t[j]!=='`'){if(t[j]==='\\')j++;j++}}else if(c==='/'&&t[j+1]==='/'){while(t[j]!=='\n')j++}else if(c==='/'&&t[j+1]==='*'){j=t.indexOf('*/',j)+1}}return new Function('return '+t.slice(s,j+1))();};
const out={};
out.mouse=grab('components/GeneticsCalculator.jsx','const GENE_LOCI = {','{');
out.rat=grab('data/fancyRatPhenotypeRules.js','export const RAT_GENE_LOCI = {','{');
out.syrian=grab('data/syrianHamsterPhenotypeRules.js','export const SYRIAN_HAMSTER_GENE_LOCI = {','{');
out.russian=grab('data/russianDwarfHamsterPhenotypeRules.js','export const RUSSIAN_DWARF_HAMSTER_GENE_LOCI = {','{');
out.campbells=grab('data/campbellsDwarfHamsterPhenotypeRules.js','export const CAMPBELLS_DWARF_HAMSTER_GENE_LOCI = {','{');
out.ballpython=grab('data/ballPythonPhenotypeRules.js','export const BALL_PYTHON_GENE_LOCI = {','{');
out.mouseHets=grab('components/GeneticsCalculator.jsx','const MOUSE_POSSIBLE_HET_LOCI = [','[');
const slim={};for(const [sp,v] of Object.entries(out)){if(Array.isArray(v)){slim[sp]=v;continue}slim[sp]={};for(const [k,l] of Object.entries(v))slim[sp][k]={name:l.name,description:l.description||null}}
fs.writeFileSync('../tmp-genetics.json',JSON.stringify(slim,null,1));
for(const sp of ['mouse','rat','syrian','russian','campbells']){console.log('## '+sp);for(const [k,l] of Object.entries(slim[sp]))console.log(k+' | '+l.name+' | '+(l.description||''))}
console.log('## ballpython names:',Object.keys(slim.ballpython).length,'with desc:',Object.values(slim.ballpython).filter(l=>l.description).length);
console.log('## mouseHets:',slim.mouseHets.map(h=>h.locus+'='+h.name).join(', '));
