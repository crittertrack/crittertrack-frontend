import i18n from '../i18n';
import { translateGeneText } from '../i18n/geneText';
import { parseGerbilGeneticCode, parseMastomysGeneticCode } from '../components/GeneticCodeBuilder';
import { getAnimalPhenotypeDisplay } from '../utils/animalPhenotypeDisplay';
import { matchGerbilPhenotype, getGerbilCarriers, GERBIL_GENE_LOCI } from './gerbilPhenotypeRules';
import { matchMastomysPhenotype, getMastomysCarriers, MASTOMYS_GENE_LOCI } from './mastomysPhenotypeRules';

jest.mock('react-router-dom', () => ({ useNavigate: () => () => {} }), { virtual: true });

const gerbil = (code) => matchGerbilPhenotype(parseGerbilGeneticCode(code));
const mastomys = (code) => matchMastomysPhenotype(parseMastomysGeneticCode(code));

describe('Gerbil', () => {
  // Every row of the NGS table in docs/genetics/GERBIL_GENETICS_MAP.md, written out in full.
  it.each([
    ['A/a C/C D/D E/E G/G P/P', 'Golden Agouti'],
    ['A/A C/C D/D E/e g/g P/p', 'Grey Agouti'],
    ['A/A C/C D/D E/E G/g p/p', 'Argente Golden'],
    ['A/A C/chh D/D E/E G/G p/p', 'Argente Cream'],
    ['A/A C/C D/D E/E g/g p/p', 'Cream'],
    ['A/A C/C D/D e/e G/G P/P', 'Dark Eyed Honey'],
    ['A/A C/C D/D e/e G/G p/p', 'Yellow Fox'],
    ['a/a C/C D/D e/e G/G P/P', 'Nutmeg'],
    ['a/a C/C D/D e/e g/g P/P', 'Silver Nutmeg'],
    ['a/a C/C D/D e/e G/G p/p', 'Saffron'],
    ['a/a C/C D/D E/E G/G P/P', 'Black'],
    ['A/A chm/chh D/D E/E G/G P/P', 'Pearl'],
    ['a/a C/C D/D E/E g/g P/P', 'Slate'],
    ['a/a C/C D/D E/E G/G p/p', 'Lilac'],
    ['a/a C/chh D/D E/E G/G p/p', 'Dove'],
    ['a/a C/C D/D E/E g/g p/p', 'Ruby Eyed White'],
    ['a/a chm/chm D/D E/E G/G P/P', 'Burmese'],
    ['a/a chm/chh D/D E/E G/G P/P', 'Siamese'],
    ['a/a chh/chh D/D E/E g/g p/p', 'Pink Eyed White'],
    ['A/A chh/chh D/D E/E G/G P/P', 'Dark Tailed White'],
    ['a/a chm/chh D/D e/e g/g P/P', 'Black Eyed White'],
    ['A/A chm/chh D/D e/e g/g P/P', 'Black Eyed White'],
  ])('%s = %s', (code, phenotype) => {
    expect(gerbil(code).phenotype).toBe(phenotype);
  });

  // Combinations only listed in the AGS table.
  it.each([
    ['ef/ef', 'Schimmel'],
    ['ef/ef p/p', 'Red Eyed Schimmel'],
    ['ef/ef g/g', 'Black Eyed White'],
    ['ef/ef g/g p/p', 'Ruby Eyed White'],
    ['e/ef', 'Dark Eyed Honey'],
    ['e/e g/g', 'Polar Fox'],
    ['e/e g/g p/p', 'Red Eyed Polar Fox'],
    ['a/a e/e g/g p/p', 'Red Eyed Silver Nutmeg'],
    ['C/chm p/p', 'Topaz'],
    ['a/a C/chm p/p', 'Sapphire'],
    ['chm/chm', 'Colorpoint Agouti'],
    ['chm/chm g/g', 'Colorpoint Grey Agouti'],
    ['a/a chm/chh g/g', 'Light Colorpoint Slate'],
    ['a/a chm/chm e/e', 'Colorpoint Nutmeg'],
    ['a/a chm/chm e/e g/g', 'Colorpoint Silver Nutmeg'],
    ['chm/chm e/e', 'Black Eyed White'],
    ['chm/chh p/p', 'Pink Eyed White'],
    ['a/a d/d', 'Blue'],
    ['d/d', 'Dilute Agouti'],
    ['a/a e/e d/d', 'Dilute Nutmeg'],
    ['chh/chh d/d', 'Dark Tailed White'],
    ['a/a Sp/ns', 'Black Spotted'],
    ['chh/chh Sp/ns', 'Dark Tailed White'],
  ])('%s = %s', (code, phenotype) => {
    expect(gerbil(code).phenotype).toBe(phenotype);
  });

  it('accepts alleles in reverse order and missing genes', () => {
    expect(matchGerbilPhenotype({ a: 'a/a', c: 'chh/chm' }).phenotype).toBe('Siamese');
    expect(gerbil('a/a chh/C p/p').phenotype).toBe('Dove');
    expect(matchGerbilPhenotype({ c: 'chm/chm', a: '' }).phenotype).toBe('Colorpoint Agouti');
    expect(matchGerbilPhenotype({}).phenotype).toBe('Golden Agouti');
  });

  it('reports Sp/Sp as lethal and lists carriers', () => {
    expect(matchGerbilPhenotype({ sp: 'Sp/Sp' }).phenotype).toBe('LETHAL (Sp/Sp)');
    expect(getGerbilCarriers({ a: 'a/A', c: 'C/chh', d: 'D/d', e: 'E/ef', g: 'G/g', p: 'P/P' }))
      .toEqual(['Black (Non-agouti)', 'Himalayan', 'Blue (Dilute)', 'Schimmel (Fading)', 'Grey']);
  });
});

describe('Mastomys', () => {
  it.each([
    ['B/B P/P R/R w/w', 'Agouti (Wild)'],
    ['b/b', 'Cinnamon'],
    ['p/p', 'Argente'],
    ['r/r', 'Ruby Eye Dilution'],
    ['b/b p/p', 'Silver Fawn'],
    ['p/p r/r', 'Silver Fawn'],
    ['b/b r/r', 'Cinnamon Ruby Eye Dilution'],
    ['W/w', 'Agouti (Wild) Headspot'],
    ['b/b w/W', 'Cinnamon Headspot'],
    ['p/p W/W', 'Argente Pied'],
  ])('%s = %s', (code, phenotype) => {
    expect(mastomys(code).phenotype).toBe(phenotype);
  });

  it.each([
    ['B/B W/W', 'Platinum'],
    ['b/b W/W', 'High White'],
    ['r/r W/W', 'High White'],
    ['p/p W/W', 'Pink Eyed White'],
  ])('%s names the completely white version %s in a note', (code, name) => {
    expect(mastomys(code).notes.join(' ')).toContain(`is called ${name}.`);
  });

  it('lists carriers and also works for the species name used in the database', () => {
    expect(getMastomysCarriers({ b: 'b/B', p: 'P/p', r: 'r/r' })).toEqual(['Cinnamon', 'Argente']);
    expect(getAnimalPhenotypeDisplay({ species: 'Natal Rats', geneticCode: 'b/b' }).phenotype).toBe('Cinnamon');
  });
});

it('translates every description and note', async () => {
  const texts = new Set();
  [[GERBIL_GENE_LOCI, matchGerbilPhenotype], [MASTOMYS_GENE_LOCI, matchMastomysPhenotype]].forEach(([loci, match]) => {
    Object.values(loci).forEach(({ description }) => texts.add(description));
    Object.entries(loci)
      .reduce((all, [locus, { combinations }]) => all.flatMap(g => combinations.map(c => ({ ...g, [locus]: c }))), [{}])
      .forEach(genotype => match(genotype).notes.forEach(note => texts.add(note)));
  });
  const previous = i18n.language;
  for (const language of ['nl', 'fr', 'de', 'it', 'es', 'pl']) {
    await i18n.changeLanguage(language);
    expect([...texts].filter(text => translateGeneText(text) === text)).toEqual([]);
  }
  await i18n.changeLanguage(previous);
});
