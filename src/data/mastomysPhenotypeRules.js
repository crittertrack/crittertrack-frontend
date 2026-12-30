/**
 * African Soft Fur Rat / Natal Multimammate Rat (Mastomys natalensis / M. coucha) -
 * phenotype rules.
 *
 * Built from docs/genetics/MASTOMYS_GENETICS_MAP.md. The genes are consistent between
 * breeders, but the exact captive species is uncertain (natalensis, coucha or hybrids).
 *
 * Locus key convention: lowercase mutant symbol (W is dominant and keeps its capital).
 * Genotype notation = `Allele1/Allele2`. A missing locus counts as wild type.
 *
 * Loci: b  Cinnamon (recessive)
 *       p  Pink-Eyed Dilution / Argente (recessive)
 *       r  Ruby Eye Dilution (recessive)
 *       W  White spotting (W/w = Headspot, W/W = Pied up to completely white)
 */
import { withListedWildtypes } from '../utils/geneLoci';

// Uppercase allele first, so 'b/B' and 'B/b' give the same result.
function normalizeMastomysGenotype(genotype) {
  const normalized = {};
  for (const [locus, notation] of Object.entries(genotype || {})) {
    if (notation) normalized[locus] = notation.split('/').sort().join('/');
  }
  return normalized;
}

const NOTES = {
  ruby: 'Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.',
  cinnamonRuby: 'This combination has no official name yet.',
  scanning: 'Health: "scanning" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.',
  cinnamonCarrier: 'Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.',
  platinum: 'W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.',
  highWhite: 'W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.',
  pinkEyedWhite: 'W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.',
};

function computeBase({ b, p, r }) {
  const cinnamon = b === 'b/b';
  const ruby = r === 'r/r';
  if (p === 'p/p') return cinnamon || ruby ? 'Silver Fawn' : 'Argente';
  if (cinnamon && ruby) return 'Cinnamon Ruby Eye Dilution';
  if (cinnamon) return 'Cinnamon';
  if (ruby) return 'Ruby Eye Dilution';
  return 'Agouti (Wild)';
}

function buildNotes({ b, p, r, W }) {
  const notes = [];
  const cinnamon = b === 'b/b';
  const argente = p === 'p/p';
  const ruby = r === 'r/r';
  if (cinnamon && ruby && !argente) notes.push(NOTES.cinnamonRuby);
  else if (ruby && !argente) notes.push(NOTES.ruby);
  if (cinnamon && argente) notes.push(NOTES.scanning);
  if (b === 'B/b') notes.push(NOTES.cinnamonCarrier);
  if (W === 'W/W') {
    if (argente) notes.push(NOTES.pinkEyedWhite);
    else notes.push(cinnamon || ruby ? NOTES.highWhite : NOTES.platinum);
  }
  return notes;
}

const SIMPLE_RECESSIVE_CARRIERS = {
  b: { het: 'B/b', trait: 'Cinnamon' },
  p: { het: 'P/p', trait: 'Argente' },
  r: { het: 'R/r', trait: 'Ruby Eye Dilution' },
};

// Recessive loci eligible for "possible het" (unconfirmed/probability-based carrier) notes.
export const MASTOMYS_POSSIBLE_HET_LOCI = Object.entries(SIMPLE_RECESSIVE_CARRIERS).map(([locus, { trait }]) => ({ locus, name: trait }));

export function getMastomysCarriers(genotype) {
  const normalized = normalizeMastomysGenotype(genotype);
  return Object.entries(SIMPLE_RECESSIVE_CARRIERS)
    .filter(([locus, { het }]) => normalized[locus] === het)
    .map(([, { trait }]) => trait);
}

/**
 * Evaluate a Mastomys genotype against the documented phenotype rules.
 * @param {Object} genotype - e.g. { b: 'b/b', p: 'P/p', W: 'W/w' }
 * @returns {{ phenotype: string, carriers: string[], notes: string[], breakdown: Object }}
 */
export function matchMastomysPhenotype(genotype) {
  const normalized = normalizeMastomysGenotype(genotype);
  const color = computeBase(normalized);
  const markings = { 'W/w': 'Headspot', 'W/W': 'Pied' }[normalized.W] || '';
  return {
    phenotype: markings ? `${color} ${markings}` : color,
    carriers: getMastomysCarriers(normalized),
    notes: buildNotes(normalized),
    breakdown: { color, markings, coat: '', body: '' },
  };
}

// ---------------------------------------------------------------------------
// MASTOMYS GENE LOCI - metadata for the GeneticsCalculator dropdowns and for reading
// genetic codes. The wild type comes first.
// ---------------------------------------------------------------------------

export const MASTOMYS_GENE_LOCI = withListedWildtypes({
  // --- Color genes ---
  b: { name: 'Cinnamon', description: 'Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.', combinations: ['B/B', 'B/b', 'b/b'] },
  p: { name: 'Argente (Pink-Eyed Dilution)', description: 'Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.', combinations: ['P/P', 'P/p', 'p/p'] },
  r: { name: 'Ruby Eye Dilution', description: 'Recessive. r/r = red eyes and a lighter coat.', combinations: ['R/R', 'R/r', 'r/r'] },
  // --- Pattern/marking genes ---
  W: { name: 'White Spotting', description: 'Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.', combinations: ['w/w', 'W/w', 'W/W'] },
});
