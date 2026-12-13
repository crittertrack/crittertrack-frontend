/**
 * African Soft Fur Rat / Natal Multimammate Rat (Mastomys natalensis / M. coucha) -
 * phenotype rules.
 *
 * Built from docs/genetics/MASTOMYS_GENETICS_MAP.md. Mastomys genetics are breeder-
 * consistent but the exact captive species is uncertain (natalensis vs coucha vs
 * hybrids). This file follows the widely accepted breeder model.
 *
 * Rule shape mirrors russianDwarfHamsterPhenotypeRules.js:
 *   { match: { [locusKey]: string[] }, phenotype: string }
 *
 * Locus key convention: lowercase mutant symbol. Genotype notation = `Allele1/Allele2`.
 *
 * Loci: b, p, r, W
 *   b  Cinnamon (b recessive)
 *   p  Pink-Eyed Dilution / Argente (p recessive)
 *   r  Ruby Eye Dilution (r recessive)
 *   W  White spotting (W dominant; W/w headspot, W/W pied/white; w/w solid)
 */

const WILD = ['B/B', 'B/b'];
const CINNAMON = ['b/b'];
const ARGENTE = ['p/p'];
const RUBY = ['r/r'];
const SPOTTED = ['W/w', 'W/W'];
const SOLID = ['w/w'];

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

function normalizeMastomysGenotype(genotype) {
  const normalized = {};
  for (const [locus, notation] of Object.entries(genotype)) {
    normalized[locus] = normalizeNotation(notation);
  }
  return normalized;
}

const BASE_RULES = [
  { match: { b: CINNAMON, p: ARGENTE }, phenotype: 'Silver Fawn' },
  { match: { p: ARGENTE, r: RUBY }, phenotype: 'Silver Fawn' },
  { match: { b: CINNAMON }, phenotype: 'Cinnamon' },
  { match: { p: ARGENTE }, phenotype: 'Argente' },
  { match: { r: RUBY }, phenotype: 'Ruby Eye Dilution' },
  { match: {}, phenotype: 'Wild' },
];

function computeBasePhenotype(genotype) {
  for (const rule of BASE_RULES) {
    const allMatch = Object.entries(rule.match).every(([locus, allowed]) => {
      const notation = genotype[locus];
      return notation != null && allowed.includes(notation);
    });
    if (allMatch) return rule.phenotype;
  }
  return 'Wild';
}

function applyWhite(phenotype, genotype) {
  const w = genotype.W;
  if (w == null) return phenotype;
  if (SPOTTED.includes(w)) {
    const hasB = WILD.includes(genotype.b || '');
    const hasP = genotype.p === 'p/p';
    if (w === 'W/W') {
      if (hasP) return 'Pink Eyed White';
      if (hasB) return 'Platinum';
      return 'High White';
    }
    return `${phenotype} Headspot`;
  }
  return phenotype;
}
