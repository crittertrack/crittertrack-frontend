/**
 * Gerbil (Meriones unguiculatus) - phenotype rules.
 *
 * Built from docs/genetics/GERBIL_GENETICS_MAP.md: names follow the National Gerbil Society
 * (NGS) standard table, combinations it does not list follow the American Gerbil Society
 * (AGS) colour table. Where the two disagree the NGS name is used and a note is added.
 *
 * Locus key convention: lowercase mutant symbol. Genotype notation = `Allele1/Allele2`.
 * A locus that is missing from the genotype counts as wild type.
 *
 * Loci: a   Agouti (a = non-agouti)
 *       c   Colour (C > chm > chh; chm = c[chm] colourpoint, chh = c[h] Himalayan)
 *       d   Dilute
 *       e   Extension (E > e > ef; ef = e[f] fading)
 *       g   Grey (called underwhite dense, uw[d], by the AGS)
 *       p   Pink-Eyed Dilution
 *       sp  Spotting (Sp/ns = spotted, Sp/Sp lethal, ns = non-spotted)
 *
 * Not modelled: underwhite cream (uw) and Rexoid (Re).
 */
import { withListedWildtypes } from '../utils/geneLoci';

const ALLELES = {
  a: ['A', 'a'],
  c: ['C', 'chm', 'chh'],
  d: ['D', 'd'],
  e: ['E', 'e', 'ef'],
  g: ['G', 'g'],
  p: ['P', 'p'],
  sp: ['Sp', 'ns'],
};

// Writes both alleles in dominance order, so 'chh/chm' and 'chm/chh' give the same result.
function normalizeGerbilGenotype(genotype) {
  const normalized = {};
  for (const [locus, notation] of Object.entries(genotype || {})) {
    if (!notation) continue;
    const order = ALLELES[locus];
    normalized[locus] = order
      ? notation.split('/').sort((x, y) => order.indexOf(x) - order.indexOf(y)).join('/')
      : notation;
  }
  return normalized;
}

const NOTES = {
  light: 'With one chm or chh allele this colour is usually paler; the AGS puts "Light" in front of the name.',
  silverNutmeg: 'The AGS calls this combination Light Colorpoint Silver Nutmeg.',
  silverSchimmel: 'The AGS calls this combination Silver Schimmel.',
  redEyedSilverSchimmel: 'The AGS calls this combination Red-Eyed Silver Schimmel.',
  schimmel: 'Schimmel gerbils are born coloured; the colour fades with age.',
  dilute: 'There is no generally accepted name for the dilute (d/d) version of this colour.',
  champagne: 'The AGS calls this spotted combination Champagne.',
  honeyCream: 'The AGS calls this spotted combination Honey Cream.',
  strawberryCream: 'The AGS calls this spotted combination Strawberry Cream.',
  spotted: 'Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.',
};

const WHITES = ['Pink Eyed White', 'Dark Tailed White', 'Black Eyed White', 'Ruby Eyed White'];

function computeBase({ a, c = 'C/C', e = 'E/E', g, p }) {
  const agouti = a !== 'a/a';
  const grey = g === 'g/g';
  const pink = p === 'p/p';
  const fading = e === 'ef/ef';
  const nonExtension = e === 'e/e' || e === 'e/ef';

  // --- Himalayan and colourpoint series (no full-colour allele) ---
  if (c === 'chh/chh') return [pink ? 'Pink Eyed White' : 'Dark Tailed White'];
  if (c === 'chm/chm' || c === 'chm/chh') {
    const light = c === 'chm/chh';
    const prefix = light ? 'Light Colorpoint' : 'Colorpoint';
    if (pink) return ['Pink Eyed White'];
    if (fading || (nonExtension && agouti)) return ['Black Eyed White'];
    if (nonExtension) {
      if (!grey) return [`${prefix} Nutmeg`];
      return light ? ['Black Eyed White', NOTES.silverNutmeg] : ['Colorpoint Silver Nutmeg'];
    }
    if (grey) return [`${prefix} ${agouti ? 'Grey Agouti' : 'Slate'}`];
    if (agouti) return [light ? 'Pearl' : 'Colorpoint Agouti'];
    return [light ? 'Siamese' : 'Burmese'];
  }

  // --- Full colour ---
  if (fading) {
    if (grey) return pink ? ['Ruby Eyed White', NOTES.redEyedSilverSchimmel] : ['Black Eyed White', NOTES.silverSchimmel];
    return [pink ? 'Red Eyed Schimmel' : 'Schimmel', NOTES.schimmel];
  }
  if (nonExtension) {
    const names = agouti
      ? ['Dark Eyed Honey', 'Yellow Fox', 'Polar Fox', 'Red Eyed Polar Fox']
      : ['Nutmeg', 'Saffron', 'Silver Nutmeg', 'Red Eyed Silver Nutmeg'];
    const name = names[(grey ? 2 : 0) + (pink ? 1 : 0)];
    return c === 'C/C' ? [name] : [name, NOTES.light];
  }
  if (grey) {
    if (pink) return [agouti ? 'Cream' : 'Ruby Eyed White'];
    return [agouti ? 'Grey Agouti' : 'Slate'];
  }
  if (pink) {
    const byColour = agouti
      ? { 'C/C': 'Argente Golden', 'C/chm': 'Topaz', 'C/chh': 'Argente Cream' }
      : { 'C/C': 'Lilac', 'C/chm': 'Sapphire', 'C/chh': 'Dove' };
    return [byColour[c] || byColour['C/C']];
  }
  return [agouti ? 'Golden Agouti' : 'Black'];
}

function applyDilute(colour) {
  if (WHITES.includes(colour)) return [colour];
  if (colour === 'Black') return ['Blue'];
  if (colour === 'Golden Agouti') return ['Dilute Agouti'];
  return [`Dilute ${colour}`, NOTES.dilute];
}

// Names the AGS uses for specific spotted combinations.
function spottedNameNote({ a, c = 'C/C', e, g, p }) {
  if (g === 'g/g') return null;
  if (e === 'ef/ef' && p !== 'p/p' && c.startsWith('C/')) return NOTES.champagne;
  if (a !== 'a/a' && c === 'C/chh' && e === 'e/e') {
    return p === 'p/p' ? NOTES.strawberryCream : NOTES.honeyCream;
  }
  return null;
}

// =========================================================
// CARRIERS - every recessive allele carried when het.
// =========================================================

const SIMPLE_RECESSIVE_CARRIERS = {
  a: { het: 'A/a', trait: 'Black (Non-agouti)' },
  d: { het: 'D/d', trait: 'Blue (Dilute)' },
  e: { het: 'E/e', trait: 'Non-extension' },
  g: { het: 'G/g', trait: 'Grey' },
  p: { het: 'P/p', trait: 'Pink-Eyed Dilution' },
};

const MULTI_ALLELE_CARRIERS = {
  'C/chm': 'Colorpoint',
  'C/chh': 'Himalayan',
  'E/ef': 'Schimmel (Fading)',
};

// Recessive loci eligible for "possible het" (unconfirmed/probability-based carrier) notes.
export const GERBIL_POSSIBLE_HET_LOCI = Object.entries(SIMPLE_RECESSIVE_CARRIERS).map(([locus, { trait }]) => ({ locus, name: trait }));

export function getGerbilCarriers(genotype) {
  const normalized = normalizeGerbilGenotype(genotype);
  const carriers = [];
  for (const locus of Object.keys(ALLELES)) {
    const simple = SIMPLE_RECESSIVE_CARRIERS[locus];
    if (simple && normalized[locus] === simple.het) carriers.push(simple.trait);
    else if (MULTI_ALLELE_CARRIERS[normalized[locus]]) carriers.push(MULTI_ALLELE_CARRIERS[normalized[locus]]);
  }
  return carriers;
}

/**
 * Evaluate a Gerbil genotype against the documented phenotype rules.
 * @param {Object} genotype - e.g. { a: 'a/a', c: 'chm/chh', sp: 'Sp/ns', ... }
 * @returns {{ phenotype: string, carriers: string[], notes: string[], breakdown: Object }}
 */
export function matchGerbilPhenotype(genotype) {
  const normalized = normalizeGerbilGenotype(genotype);
  const carriers = getGerbilCarriers(normalized);

  if (normalized.sp === 'Sp/Sp') {
    return { phenotype: 'LETHAL (Sp/Sp)', carriers, notes: [] };
  }

  const [base, baseNote] = computeBase(normalized);
  const [color, diluteNote] = normalized.d === 'd/d' ? applyDilute(base) : [base];
  const notes = [baseNote, diluteNote];

  // Spotting cannot be seen on a white gerbil, but the gene is still there.
  const spotted = normalized.sp === 'Sp/ns';
  const markings = spotted && !WHITES.includes(color) ? 'Spotted' : '';
  if (markings) notes.push(spottedNameNote(normalized));
  if (spotted) notes.push(NOTES.spotted);

  return {
    phenotype: markings ? `${color} ${markings}` : color,
    carriers,
    notes: notes.filter(Boolean),
    breakdown: { color, markings, coat: '', body: '' },
  };
}

// ---------------------------------------------------------------------------
// GERBIL GENE LOCI - metadata for the GeneticsCalculator dropdowns and for reading
// genetic codes. The wild type comes first; lethal Sp/Sp is left out.
// ---------------------------------------------------------------------------

export const GERBIL_GENE_LOCI = withListedWildtypes({
  // --- Color genes ---
  a:  { name: 'Agouti', description: 'A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.', combinations: ['A/A', 'A/a', 'a/a'] },
  c:  { name: 'Colorpoint / Himalayan', description: 'Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.', combinations: ['C/C', 'C/chm', 'C/chh', 'chm/chm', 'chm/chh', 'chh/chh'] },
  d:  { name: 'Dilute', description: 'Recessive. d/d lightens the colour; on Black it gives Blue.', combinations: ['D/D', 'D/d', 'd/d'] },
  e:  { name: 'Extension of Black', description: 'Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.', combinations: ['E/E', 'E/e', 'E/ef', 'e/e', 'e/ef', 'ef/ef'] },
  g:  { name: 'Grey', description: 'Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).', combinations: ['G/G', 'G/g', 'g/g'] },
  p:  { name: 'Pink-Eyed Dilution', description: 'Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.', combinations: ['P/P', 'P/p', 'p/p'] },
  // --- Pattern/marking genes ---
  sp: { name: 'Spotting', description: 'Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.', combinations: ['ns/ns', 'Sp/ns'] },
});
