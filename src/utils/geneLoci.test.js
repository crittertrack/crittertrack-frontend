import { getWildtypeCombination } from './geneLoci';
import { createCombinedPunnettSquare } from './punnettSquare';
import { SYRIAN_HAMSTER_GENE_LOCI, matchSyrianHamsterPhenotype } from '../data/syrianHamsterPhenotypeRules';
import { CAMPBELLS_DWARF_HAMSTER_GENE_LOCI, matchCampbellsDwarfHamsterPhenotype } from '../data/campbellsDwarfHamsterPhenotypeRules';
import { RUSSIAN_DWARF_HAMSTER_GENE_LOCI, matchRussianDwarfHamsterPhenotype } from '../data/russianDwarfHamsterPhenotypeRules';
import { ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI, matchRoborovskiDwarfHamsterPhenotype } from '../data/roborovskiDwarfHamsterPhenotypeRules';
import { CHINESE_DWARF_HAMSTER_GENE_LOCI, matchChineseDwarfHamsterPhenotype } from '../data/chineseDwarfHamsterPhenotypeRules';
import { BALL_PYTHON_GENE_LOCI, matchBallPythonPhenotype } from '../data/ballPythonPhenotypeRules';
import { RAT_GENE_LOCI, matchFancyRatPhenotype } from '../data/fancyRatPhenotypeRules';
import { GERBIL_GENE_LOCI, matchGerbilPhenotype } from '../data/gerbilPhenotypeRules';
import { MASTOMYS_GENE_LOCI, matchMastomysPhenotype } from '../data/mastomysPhenotypeRules';

// Filling in the wild type for a gene must not change how the animal looks or what it carries.
it.each([
  ['Syrian Hamster', SYRIAN_HAMSTER_GENE_LOCI, matchSyrianHamsterPhenotype],
  ['Campbells Dwarf Hamster', CAMPBELLS_DWARF_HAMSTER_GENE_LOCI, matchCampbellsDwarfHamsterPhenotype],
  ['Russian Dwarf Hamster', RUSSIAN_DWARF_HAMSTER_GENE_LOCI, matchRussianDwarfHamsterPhenotype],
  ['Roborovski Dwarf Hamster', ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI, matchRoborovskiDwarfHamsterPhenotype],
  ['Chinese Dwarf Hamster', CHINESE_DWARF_HAMSTER_GENE_LOCI, matchChineseDwarfHamsterPhenotype],
  ['Ball Python', BALL_PYTHON_GENE_LOCI, matchBallPythonPhenotype],
  ['Fancy Rat', RAT_GENE_LOCI, matchFancyRatPhenotype],
  ['Gerbil', GERBIL_GENE_LOCI, matchGerbilPhenotype],
  ['Mastomys', MASTOMYS_GENE_LOCI, matchMastomysPhenotype],
])('%s: the wild type of every gene is the normal one', (species, loci, match) => {
  // These species need their base genes before the normal colour can be named.
  const base = species === 'Fancy Rat' ? { A: 'a/a', C: 'C/C', M: 'm/m' } : loci.a ? { a: 'A/A' } : {};
  const normal = match(base);
  const wrong = Object.keys(loci).filter(locus => {
    if (base[locus]) return false;
    const result = match({ ...base, [locus]: getWildtypeCombination(loci, locus) });
    return result?.phenotype !== normal?.phenotype || (result?.carriers || []).length !== (normal?.carriers || []).length;
  });
  expect(wrong).toEqual([]);
});

it('uses the normal genotype for a parent whose dominant gene is not filled in', () => {
  const square = createCombinedPunnettSquare({ W: 'W/w' }, { b: 'b/b' }, ['b', 'W'], MASTOMYS_GENE_LOCI);
  const genotypes = square.cells.flat().map(cell => `${cell.genotype.b} ${cell.genotype.W}`);
  expect(new Set(genotypes)).toEqual(new Set(['B/b W/w', 'B/b w/w']));
});

it('writes the gerbil colour alleles in order of dominance', () => {
  const square = createCombinedPunnettSquare({ c: 'chm/chm' }, { c: 'chh/chh' }, ['c'], GERBIL_GENE_LOCI);
  expect(square.cells[0][0].genotype.c).toBe('chm/chh');
});

it('falls back to the uppercase combination for loci without a marked wild type', () => {
  expect(getWildtypeCombination({ B: { combinations: ['b/b', 'B/b', 'B/B'] } }, 'B')).toBe('B/B');
  expect(getWildtypeCombination({}, 'B')).toBe('');
});
