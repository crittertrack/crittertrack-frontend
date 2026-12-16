// Analyze CTU34 planned litters across daily backups
// Usage: node analyze_backups.js

const fs = require('fs');
const path = require('path');

const CTU34_CREATOR_ID = '6987f87a27ce20c05433aede';

// Broad sweep: which creatorIds have planned litters in these backups?
const creatorPlanned = new Map();

const backupFiles = [
  '2026-12-11',
  '2026-12-12',
  '2026-12-13',
  '2026-12-14',
  '2026-12-15',
].map(d => `backups_auto-backup-${d}T03-00-00_litters.json`);

function revive(key, value) {
  if (value && typeof value === 'object') {
    if ('$oid' in value) return String(value.$oid);
    if ('$date' in value) {
      const d = value.$date;
      if (d && typeof d === 'object' && '$numberLong' in d) return new Date(parseInt(d.$numberLong, 10));
      if (typeof d === 'number') return new Date(d);
      return new Date(d);
    }
    if ('$numberInt' in value) return parseInt(value.$numberInt, 10);
    if ('$numberDouble' in value) return parseFloat(value.$numberDouble);
  }
  return value;
}

function load(file) {
  const text = fs.readFileSync(path.join('c:\\Projects\\crittertrack-frontend', file), 'utf8');
  return JSON.parse(text, revive);
}

function iso(d) {
  if (!d) return '';
  return d.toISOString().slice(0, 10);
}

// daily plan: date -> Map(litter_id_public => litter)
const dailyPlan = new Map();
const allSeen = new Map(); // litter_id_public -> { firstSeen, lastSeen, sire, dam, notes, matingDate, dates: Set }

for (const file of backupFiles) {
  const date = file.match(/(\d{4}-\d{2}-\d{2})/)[1];
  let litters;
  try {
    litters = load(file);
  } catch (e) {
    console.error(`ERROR parsing ${file}:`, e.message);
    continue;
  }
  const dayMap = new Map();
  for (const l of litters) {
    if (l.creatorId !== CTU34_CREATOR_ID) continue;
    if (l.isPlanned !== true) continue;
    const lid = l.litter_id_public;
    dayMap.set(lid, l);
    if (!allSeen.has(lid)) {
      allSeen.set(lid, {
        firstSeen: date,
        lastSeen: date,
        sire: l.sirePrefixName,
        dam: l.damPrefixName,
        notes: l.notes || '',
        matingDate: iso(new Date(l.matingDate)) || '',
        pregnancyDate: iso(new Date(l.pregnancyDate)) || '',
        expectedDueDate: iso(new Date(l.expectedDueDate)) || '',
        birthDate: iso(new Date(l.birthDate)) || '',
        outcome: l.outcome || '',
        isPlanned: l.isPlanned,
        dates: new Set([date]),
      });
    } else {
      const info = allSeen.get(lid);
      info.lastSeen = date;
      info.dates.add(date);
    }
  }
  dailyPlan.set(date, dayMap);
  console.log(`${date}: ${dayMap.size} planned litters for CTU34`);

  // broad sweep of all creatorIds with planned litters
  for (const l of litters) {
    if (l.isPlanned !== true) continue;
    const cid = l.creatorId;
    if (!creatorPlanned.has(cid)) creatorPlanned.set(cid, new Set());
    creatorPlanned.get(cid).add(l.litter_id_public);
  }
}

console.log('\n=== CTU34 Planned Litter Timeline ===');
console.log('| Litter ID | Sire x Dam | Mating Date | 12-11 | 12-12 | 12-13 | 12-14 | 12-15 | Notes |');
console.log('|---|---|---|---|---|---|---|---|---|---|');

const dates = ['2026-12-11','2026-12-12','2026-12-13','2026-12-14','2026-12-15'];
for (const [lid, info] of allSeen) {
  const row = `| ${lid} | ${info.sire} × ${info.dam} | ${info.matingDate} | ` +
    dates.map(d => info.dates.has(d) ? '✅' : '❌').join(' | ') +
    ` | ${info.notes.slice(0, 60)} |`;
  console.log(row);
}

console.log('\n=== Disappearances (planned then gone) ===');
for (const [lid, info] of allSeen) {
  const present = dates.filter(d => info.dates.has(d));
  if (present.length > 0 && present[present.length - 1] !== '2026-12-15') {
    const last = present[present.length - 1];
    const goneAfter = dates[dates.indexOf(last) + 1];
    console.log(`- ${lid} (${info.sire} × ${info.dam}): planned through ${last}, GONE by ${goneAfter}. Mating date was: ${info.matingDate || '(none recorded)'}`);
    console.log(`  Notes: ${info.notes}`);
    console.log(`  pregnancyDate: ${info.pregnancyDate}, expectedDue: ${info.expectedDueDate}, birthDate: ${info.birthDate}, outcome: ${info.outcome}`);
  }
}

console.log('\n=== Litters still planned as of 12-15 ===');
for (const [lid, info] of allSeen) {
  if (info.dates.has('2026-12-15')) {
    console.log(`- ${lid} (${info.sire} × ${info.dam}), mating: ${info.matingDate || 'n/a'}, notes: ${info.notes}`);
  }
}

console.log('\n=== BROAD SWEEP: all creatorIds with planned litters in backups ===');
for (const [cid, lids] of [...creatorPlanned.entries()].sort((a,b) => b[1].size - a[1].size)) {
  console.log(`creatorId ${cid}: ${lids.size} unique planned litter IDs across backups`);
}
console.log('CTU34 creatorId present as planned?', creatorPlanned.has(CTU34_CREATOR_ID));

// Show timeline for the largest creator's planned litters to confirm the bug pattern
const topCid = [...creatorPlanned.entries()].sort((a,b) => b[1].size - a[1].size)[0][0];
// Also inspect CURRENT litters.json: CTU34 creatorId presence & planned litters
const current = load('litters.json');
const ctu34Current = current.filter(l => l.creatorId === CTU34_CREATOR_ID);
console.log(`\n=== CURRENT litters.json: creatorId ${CTU34_CREATOR_ID} has ${ctu34Current.length} litters ===`);
const plannedNow = ctu34Current.filter(l => l.isPlanned === true);
console.log(`  planned: ${plannedNow.length}`);
plannedNow.forEach(l => console.log(`  ${l.litter_id_public} ${l.sirePrefixName}×${l.damPrefixName} mating:${iso(new Date(l.matingDate))||'n/a'} notes:${l.notes||''}`));
// creatorId distribution of planned litters in current file
const curPlannedByCreator = new Map();
for (const l of current) if (l.isPlanned === true) { curPlannedByCreator.set(l.creatorId, (curPlannedByCreator.get(l.creatorId)||0)+1); }
console.log('\n=== Planned litters by creatorId in CURRENT litters.json ===');
for (const [cid, n] of [...curPlannedByCreator.entries()].sort((a,b)=>b[1]-a[1])) {
  console.log(`  ${cid}: ${n}`);
}
console.log('CTU34 planned in current?', curPlannedByCreator.get(CTU34_CREATOR_ID)||0);

// Deep dive: ALL CTU34 litters across backups — look for mating dates / notes / changes
console.log('\n=== CTU34 ALL litters per backup (count, mating dates, notes) ===');
for (const file of backupFiles) {
  const date = file.match(/(\d{4}-\d{2}-\d{2})/)[1];
  const litters = load(file);
  const ctu = litters.filter(l => l.creatorId === CTU34_CREATOR_ID);
  const withMating = ctu.filter(l => l.matingDate);
  const withNotes = ctu.filter(l => l.notes && l.notes.trim() && !l.notes.includes('Reconstructed from backup'));
  console.log(`${date}: ${ctu.length} litters, ${withMating.length} with matingDate, ${withNotes.length} with notes`);
  withMating.forEach(l => console.log(`   ${l.litter_id_public} ${l.sirePrefixName}×${l.damPrefixName} mating:${iso(new Date(l.matingDate))} isPlanned:${l.isPlanned} outcome:${l.outcome} notes:${(l.notes||'').slice(0,40)}`));
  withNotes.forEach(l => console.log(`   NOTES ${l.litter_id_public} ${l.sirePrefixName}×${l.damPrefixName} :: ${(l.notes||'').slice(0,80)}`));
}

// Compare litter_id sets across backups for CTU34 to find deletions
console.log('\n=== CTU34 litter ID set changes across backups ===');
let prevSet = null;
for (const file of backupFiles) {
  const date = file.match(/(\d{4}-\d{2}-\d{2})/)[1];
  const litters = load(file);
  const ids = new Set(litters.filter(l => l.creatorId === CTU34_CREATOR_ID).map(l => l.litter_id_public));
  if (prevSet) {
    const added = [...ids].filter(x => !prevSet.has(x));
    const removed = [...prevSet].filter(x => !ids.has(x));
    if (added.length || removed.length) {
      console.log(`${date}: ADDED ${added.join(', ')} REMOVED ${removed.join(', ')}`);
    } else {
      console.log(`${date}: no change (${ids.size} litters)`);
    }
  }
  prevSet = ids;
}

// Cross-account check: any planned litter (any creator) that went planned->gone inside the window?
console.log('\n=== Any planned litter disappearing mid-window (all accounts) ===');
const planLife = new Map(); // lid => {cid, sire, dam, dates:Set, mating, notes}
for (const file of backupFiles) {
  const date = file.match(/(\d{4}-\d{2}-\d{2})/)[1];
  const litters = load(file);
  for (const l of litters) {
    if (l.isPlanned !== true) continue;
    const lid = l.litter_id_public;
    if (!planLife.has(lid)) planLife.set(lid, {cid: l.creatorId, sire: l.sirePrefixName, dam: l.damPrefixName, dates: new Set(), mating: iso(new Date(l.matingDate))||'', notes: l.notes||''});
    planLife.get(lid).dates.add(date);
  }
}
const disappearing = [...planLife.entries()].filter(([lid, info]) => {
  const d = dates.map(x => info.dates.has(x));
  return d.includes(true) && d.includes(false);
});
console.log(`Planned litters that appear then vanish inside 12-11..12-15: ${disappearing.length}`);
for (const [lid, info] of disappearing) {
  const present = dates.filter(x => info.dates.has(x));
  console.log(`  ${lid} (${info.cid}) ${info.sire}×${info.dam} mating:${info.mating} present ${present.join(',')} notes:${(info.notes||'').slice(0,50)}`);
}
const topSeen = new Map();
for (const file of backupFiles) {
  const date = file.match(/(\d{4}-\d{2}-\d{2})/)[1];
  const litters = load(file);
  for (const l of litters) {
    if (l.creatorId !== topCid || l.isPlanned !== true) continue;
    const lid = l.litter_id_public;
    if (!topSeen.has(lid)) topSeen.set(lid, {sire: l.sirePrefixName, dam: l.damPrefixName, dates: new Set(), notes: l.notes||'', mating: iso(new Date(l.matingDate))||''});
    topSeen.get(lid).dates.add(date);
  }
}
for (const [lid, info] of topSeen) {
  const present = dates.filter(d => info.dates.has(d));
  const status = present.length===5 ? 'STILL PLANNED' : `GONE after ${present[present.length-1]}`;
  console.log(`${lid} ${info.sire}×${info.dam} mating:${info.mating} | ${dates.map(d=>info.dates.has(d)?'✅':'❌').join(' ')} | ${status} | notes: ${info.notes}`);
}
