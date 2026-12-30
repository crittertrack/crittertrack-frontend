/**
 * Chinese Dwarf Hamster (Cricetulus griseus) - phenotype rules.
 *
 * Built from docs/genetics/CHINESE_HAMSTER_GENETICS_MAP.md. Chinese hamster genetics are
 * sparse and partly debated, so this file only models the widely accepted genes:
 * Sapphire (d) and Dominant Spot (ds, with Ds/Ds = Black Eyed White).
 * Piebald and Striped are deliberately NOT modelled - sources disagree on whether they are
 * separate genes at all.
 *
 * Rule shape mirrors russianDwarfHamsterPhenotypeRules.js. Locus key convention: lowercase
 * mutant symbol. Genotype notation = `Allele1/Allele2`.
 *
 * Loci: d   (Sapphire dilution, recessive)
 *       ds  (Dominant Spot; Ds/Ds = Black Eyed White)
 */
import { withListedWildtypes } from '../utils/geneLoci';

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

function normalizeChineseGenotype(genotype) {
  const normalized = {};
  for (const [locus, notation] of Object.entries(genotype)) {
    normalized[locus] = normalizeNotation(notation);
  }
  return normalized;
}

// =========================================================
// CARRIERS - Sapphire is the only silent recessive.
// =========================================================

const SIMPLE_RECESSIVE_CARRIERS = {
  d: { het: 'D/d', trait: 'Sapphire' },
};

// Recessive loci eligible for "possible het" (unconfirmed/probability-based carrier) notes.
export const CHINESE_DWARF_HAMSTER_POSSIBLE_HET_LOCI = Object.entries(SIMPLE_RECESSIVE_CARRIERS).map(([locus, { trait }]) => ({ locus, name: trait }));

export function getChineseDwarfHamsterCarriers(genotype) {
  genotype = normalizeChineseGenotype(genotype);
  const carriers = [];
  for (const [locus, { het, trait }] of Object.entries(SIMPLE_RECESSIVE_CARRIERS)) {
    if (genotype[locus] === het) carriers.push(trait);
  }
  return carriers;
}

/**
 * Evaluate a Chinese Dwarf Hamster genotype against the documented phenotype rules.
 * @param {Object} genotype - e.g. { d: 'D/d', ds: 'Ds/ds' }
 * @returns {{ phenotype: string, carriers: string[], notes: string[], breakdown: Object }}
 */
export function matchChineseDwarfHamsterPhenotype(genotype) {
  genotype = normalizeChineseGenotype(genotype);
  const carriers = getChineseDwarfHamsterCarriers(genotype);
  const notes = [];

  const sapphire = genotype.d === 'd/d';

  // Ds/Ds: Black Eyed White. The underlying colour is hidden.
  if (genotype.ds === 'Ds/Ds') {
    notes.push('Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.');
    return {
      phenotype: 'Black Eyed White',
      carriers,
      notes,
      breakdown: { color: '', markings: 'Black Eyed White', coat: '', body: '' },
    };
  }

  const colorPart = sapphire ? 'Sapphire' : 'Agouti';
  const markingsPart = genotype.ds === 'Ds/ds' ? 'Dominant Spot' : '';
  if (sapphire && markingsPart) {
    notes.push('Sapphire combined with Dominant Spot is not yet confirmed by all sources.');
  }

  return {
    phenotype: markingsPart ? `${colorPart} ${markingsPart}` : colorPart,
    carriers,
    notes,
    breakdown: { color: colorPart, markings: markingsPart, coat: '', body: '' },
  };
}

// ---------------------------------------------------------------------------
// CHINESE DWARF HAMSTER GENE LOCI - metadata for GeneticCodeBuilder visual
// selector and GeneticsCalculator dropdowns.
// ---------------------------------------------------------------------------

export const CHINESE_DWARF_HAMSTER_GENE_LOCI = withListedWildtypes({
  d:  { name: 'Sapphire (Dilution)', description: 'Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.', combinations: ['D/D', 'D/d', 'd/d'] },
  ds: { name: 'Dominant Spot', description: 'Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).', combinations: ['ds/ds', 'Ds/ds', 'Ds/Ds'] },
});
