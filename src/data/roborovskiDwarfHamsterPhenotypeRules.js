/**
 * Roborovski Dwarf Hamster (Phodopus roborovskii) - phenotype rules.
 *
 * Built from docs/genetics/ROBOROVSKI_DWARF_HAMSTER_GENETICS_MAP.md. Roborovski genetics
 * are young and sources disagree, so this file follows the most widely accepted model and
 * attaches `notes` to results that depend on an unconfirmed gene. See the conflicts section
 * of the genetics map before changing any of it.
 *
 * Rule shape mirrors russianDwarfHamsterPhenotypeRules.js. Locus key convention: lowercase
 * mutant symbol. Genotype notation = `Allele1/Allele2`.
 *
 * Loci: d, b   (colour: Blue dilution, Cinnamon)
 *       h      (Husky, recessive whiteface)
 *       wf     (Whiteface, dominant, Wf/Wf lethal)
 *       s      (Pied / Mottled, recessive spotting)
 *       ds     (Dominant Spot, Ds/Ds treated as lethal)
 */
import { withListedWildtypes } from '../utils/geneLoci';

const BASE_RULES = [
  { match: { d: ['d/d'], b: ['b/b'] }, phenotype: 'Lilac' },
  { match: { b: ['b/b'] },             phenotype: 'Cinnamon' },
  { match: { d: ['d/d'] },             phenotype: 'Blue' },
  { match: {},                         phenotype: 'Agouti' },
];

// Genotype notations are matched as exact strings, so alleles in reverse order (e.g. 'd/D')
// are canonicalized first: dominant/uppercase allele first, then alphabetical.
function normalizeNotation(notation) {
  if (typeof notation !== 'string' || !notation.includes('/')) return notation;
  const [a, b] = notation.split('/');
  if (!a || !b) return notation;
  const aUpper = a[0] === a[0].toUpperCase() && a[0] !== a[0].toLowerCase();
  const bUpper = b[0] === b[0].toUpperCase() && b[0] !== b[0].toLowerCase();
  if (aUpper && !bUpper) return notation;
  if (!aUpper && bUpper) return `${b}/${a}`;
  return a.localeCompare(b) <= 0 ? notation : `${b}/${a}`;
}

function normalizeRoborovskiGenotype(genotype) {
  const normalized = {};
  for (const [locus, notation] of Object.entries(genotype)) {
    normalized[locus] = normalizeNotation(notation);
  }
  return normalized;
}

function computeBasePhenotype(genotype) {
  for (const rule of BASE_RULES) {
    const allMatch = Object.entries(rule.match).every(([locus, allowed]) => {
      const notation = genotype[locus];
      return notation != null && allowed.includes(notation);
    });
    if (allMatch) return rule.phenotype;
  }
  return 'Agouti';
}

// =========================================================
// CARRIERS - every recessive locus carried when het.
// =========================================================

const SIMPLE_RECESSIVE_CARRIERS = {
  d: { het: 'D/d', trait: 'Blue' },
  b: { het: 'B/b', trait: 'Cinnamon' },
  h: { het: 'H/h', trait: 'Husky' },
  s: { het: 'S/s', trait: 'Pied' },
};

// Recessive loci eligible for "possible het" (unconfirmed/probability-based carrier) notes.
export const ROBOROVSKI_DWARF_HAMSTER_POSSIBLE_HET_LOCI = Object.entries(SIMPLE_RECESSIVE_CARRIERS).map(([locus, { trait }]) => ({ locus, name: trait }));

export function getRoborovskiDwarfHamsterCarriers(genotype) {
  genotype = normalizeRoborovskiGenotype(genotype);
  const carriers = [];
  for (const [locus, { het, trait }] of Object.entries(SIMPLE_RECESSIVE_CARRIERS)) {
    if (genotype[locus] === het) carriers.push(trait);
  }
  return carriers;
}

// =========================================================
// NOTES - flag results that rest on an unconfirmed gene.
// =========================================================

function buildNotes(genotype) {
  const notes = [];
  if (genotype.d === 'd/d') {
    notes.push('Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.');
  }
  if (genotype.b === 'b/b') {
    notes.push('Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.');
  }
  if (genotype.h === 'H/h') {
    notes.push('Husky carriers (H/h) can already show a slightly lightened coat.');
  }
  if (genotype.ds === 'Ds/ds') {
    notes.push('Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.');
  }
  return notes;
}

/**
 * Evaluate a Roborovski Dwarf Hamster genotype against the documented phenotype rules.
 * @param {Object} genotype - e.g. { d: 'd/d', b: 'B/b', s: 's/s', ... }
 * @returns {{ phenotype: string, carriers: string[], notes: string[], breakdown: Object }}
 */
export function matchRoborovskiDwarfHamsterPhenotype(genotype) {
  genotype = normalizeRoborovskiGenotype(genotype);
  const carriers = getRoborovskiDwarfHamsterCarriers(genotype);

  if (genotype.wf === 'Wf/Wf') {
    return { phenotype: 'LETHAL (Wf/Wf)', carriers, notes: [] };
  }
  if (genotype.ds === 'Ds/Ds') {
    return { phenotype: 'LETHAL (Ds/Ds)', carriers, notes: ['Ds/Ds is treated as lethal; sources disagree on the homozygous effect.'] };
  }

  const colorPart = computeBasePhenotype(genotype);
  const ruby = genotype.b === 'b/b';
  const hasWf = genotype.wf === 'Wf/wf';
  const husky = genotype.h === 'h/h';
  const huskyHet = genotype.h === 'H/h';
  const pied = genotype.s === 's/s';
  const domSpot = genotype.ds === 'Ds/ds';
  const notes = buildNotes(genotype);

  // Named white / near-white combinations take priority over the base colour name.
  let named = null;
  if (hasWf && (husky || pied)) {
    named = ruby ? 'Ruby Eyed White' : 'Black Eyed White';
    if (husky) notes.push('Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).');
  } else if (domSpot && pied) {
    named = ruby ? 'Ruby Eyed Snowbear' : 'Snowbear';
  } else if (hasWf && huskyHet) {
    named = 'Platinum';
    notes.push('Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.');
  }

  if (named) {
    return {
      phenotype: named,
      carriers,
      notes: [...new Set(notes)],
      breakdown: { color: '', markings: named, coat: '', body: '' },
    };
  }

  const patterns = [];
  if (husky) patterns.push('Husky');
  if (hasWf) patterns.push('Whiteface');
  if (pied) patterns.push('Pied');
  if (domSpot) patterns.push('Dominant Spot');

  const markingsPart = patterns.join(' ');
  const phenotype = markingsPart ? `${colorPart} ${markingsPart}` : colorPart;

  return {
    phenotype,
    carriers,
    notes,
    breakdown: { color: colorPart, markings: markingsPart, coat: '', body: '' },
  };
}

// ---------------------------------------------------------------------------
// ROBOROVSKI DWARF HAMSTER GENE LOCI - metadata for GeneticCodeBuilder visual
// selector and GeneticsCalculator dropdowns. Lethal homozygous combinations are
// left out of `combinations` (same convention as the Russian Dwarf file), except
// Ds/Ds which the calculator reports as LETHAL.
// ---------------------------------------------------------------------------

export const ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI = withListedWildtypes({
  // --- Color genes ---
  d:  { name: 'Blue (Dilution)', description: 'Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.', combinations: ['D/D', 'D/d', 'd/d'] },
  b:  { name: 'Cinnamon', description: 'Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.', combinations: ['B/B', 'B/b', 'b/b'] },
  // --- Pattern/marking genes ---
  h:  { name: 'Husky', description: 'Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.', combinations: ['H/H', 'H/h', 'h/h'] },
  wf: { name: 'Whiteface (Dominant)', description: 'Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.', combinations: ['wf/wf', 'Wf/wf'] },
  s:  { name: 'Pied (Mottled)', description: 'Recessive. s/s = irregular colour patches with sharp edges.', combinations: ['S/S', 'S/s', 's/s'] },
  ds: { name: 'Dominant Spot', description: 'Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.', combinations: ['ds/ds', 'Ds/ds'] },
});