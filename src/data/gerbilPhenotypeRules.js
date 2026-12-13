/**
 * Gerbil (Meriones unguiculatus) - phenotype rules.
 *
 * Built from docs/genetics/GERBIL_GENETICS_MAP.md. Gerbil coat color is controlled by
 * well-documented genes; this file follows the American Gerbil Society and National
 * Gerbil Society standard tables.
 *
 * Rule shape mirrors russianDwarfHamsterPhenotypeRules.js:
 *   { match: { [locusKey]: string[] }, phenotype: string }
 *
 * Locus key convention: lowercase mutant symbol. Genotype notation = `Allele1/Allele2`.
 * Multi-letter alleles: chm = Chinchilla Medium, chh = Himalayan, ef = Fading.
 *
 * Loci: a, c, d, e, g, p, sp
 *   a  Agouti (A dominant, a recessive non-agouti)
 *   c  Color/Albino (C dominant > c[chm] > c[h]; chm/chh = chinchilla medium,
 *      chh/chh = Himalayan)
 *   d  Dilute (D dominant, d recessive)
 *   e  Extension of Black (E dominant, e recessive non-extension, ef fading)
 *   g  Grey (G dominant, g recessive)
 *   p  Pink-Eyed Dilution (P dominant, p recessive)
 *   sp Spotting (Sp dominant, ns non-spotted, Sp/Sp lethal - omitted from combinations)
 */

const AGOUTI = ['A/A', 'A/a'];
const NONAGOUTI = ['a/a'];
const FULL_COLOR = ['C/C', 'C/chm', 'C/chh'];
const CHINCHILLA_MEDIUM = ['chm/chm', 'chm/chh'];
const HIMALAYAN = ['chh/chh'];
const DILUTE = ['D/D', 'D/d'];
const NONDILUTE = ['d/d'];
const EXTENSION = ['E/E', 'E/e', 'E/ef'];
const NONEXTENSION = ['e/e', 'e/ef', 'ef/ef'];
const NONGREY = ['G/G', 'G/g'];
const GREY = ['g/g'];
const NONPINK = ['P/P', 'P/p'];
const PINK = ['p/p'];
const SPOTTED = ['Sp/ns'];
const NONSPOTTED = ['ns/ns'];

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

function normalizeGerbilGenotype(genotype) {
  const normalized = {};
  for (const [locus, notation] of Object.entries(genotype)) {
    normalized[locus] = normalizeNotation(notation);
  }
  return normalized;
}

const BASE_RULES = [
  { match: { c: HIMALAYAN, p: PINK }, phenotype: 'Pink Eyed White' },
  { match: { c: HIMALAYAN }, phenotype: 'Dark Tailed White' },
  { match: { c: CHINCHILLA_MEDIUM, e: NONEXTENSION, g: GREY }, phenotype: 'Black Eyed White' },
  { match: { a: NONAGOUTI, c: CHINCHILLA_MEDIUM }, phenotype: 'Burmese' },
  { match: { a: AGOUTI, c: CHINCHILLA_MEDIUM }, phenotype: 'Pearl' },
  { match: { a: NONAGOUTI, c: ['chm/chh'] }, phenotype: 'Siamese' },
  { match: { a: NONAGOUTI, c: FULL_COLOR, d: DILUTE, e: EXTENSION, g: NONGREY, p: NONPINK }, phenotype: 'Black' },
  { match: { a: NONAGOUTI, c: FULL_COLOR, d: DILUTE, e: NONEXTENSION, g: NONGREY, p: NONPINK }, phenotype: 'Nutmeg' },
  { match: { a: NONAGOUTI, c: FULL_COLOR, d: DILUTE, e: NONEXTENSION, g: GREY, p: NONPINK }, phenotype: 'Silver Nutmeg' },
  { match: { a: NONAGOUTI, c: FULL_COLOR, d: DILUTE, e: NONEXTENSION, g: NONGREY, p: PINK }, phenotype: 'Saffron' },
  { match: { a: NONAGOUTI, c: FULL_COLOR, d: DILUTE, e: EXTENSION, g: GREY, p: NONPINK }, phenotype: 'Slate' },
  { match: { a: NONAGOUTI, c: ['C/C'], d: DILUTE, e: EXTENSION, g: NONGREY, p: PINK }, phenotype: 'Lilac' },
  { match: { a: NONAGOUTI, c: ['C/chh'], d: DILUTE, e: EXTENSION, g: NONGREY, p: PINK }, phenotype: 'Dove' },
  { match: { a: AGOUTI, c: FULL_COLOR, d: DILUTE, e: EXTENSION, g: NONGREY, p: NONPINK }, phenotype: 'Golden Agouti' },
  { match: { a: AGOUTI, c: FULL_COLOR, d: DILUTE, e: EXTENSION, g: GREY, p: NONPINK }, phenotype: 'Grey Agouti' },
  { match: { a: AGOUTI, c: ['C/C'], d: DILUTE, e: EXTENSION, g: NONGREY, p: PINK }, phenotype: 'Argente Golden' },
  { match: { a: AGOUTI, c: ['C/chh'], d: DILUTE, e: EXTENSION, g: NONGREY, p: PINK }, phenotype: 'Argente Cream' },
  { match: { a: AGOUTI, c: FULL_COLOR, d: DILUTE, e: EXTENSION, g: GREY, p: PINK }, phenotype: 'Cream' },
  { match: { a: AGOUTI, c: FULL_COLOR, d: DILUTE, e: NONEXTENSION, g: NONGREY, p: NONPINK }, phenotype: 'Dark Eyed Honey' },
  { match: { a: AGOUTI, c: FULL_COLOR, d: DILUTE, e: NONEXTENSION, g: NONGREY, p: PINK }, phenotype: 'Yellow Fox' },
  { match: {}, phenotype: 'Agouti' },
];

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

function applySpotting(phenotype, genotype) {
  const isSpotted = genotype.sp != null && SPOTTED.includes(genotype.sp);
  const isWhiteSeries = [
    'Pink Eyed White', 'Dark Tailed White', 'Black Eyed White'
  ].includes(phenotype);
  if (isSpotted && !isWhiteSeries) return `${phenotype} Spotted`;
  return phenotype;
}
