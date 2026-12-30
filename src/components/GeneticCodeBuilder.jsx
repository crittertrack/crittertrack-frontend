import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isLethalLabel, translateGeneText } from '../i18n/geneText';
import { ChevronDown, ChevronUp, Info, HelpCircle } from 'lucide-react';
import { calculatePhenotype, GENE_LOCI, MOUSE_POSSIBLE_HET_LOCI, getLastMousePhenotypeBreakdown } from './GeneticsCalculator';
import { matchFancyRatPhenotype, RAT_GENE_LOCI, RAT_POSSIBLE_HET_LOCI } from '../data/fancyRatPhenotypeRules';
import { matchSyrianHamsterPhenotype, SYRIAN_HAMSTER_GENE_LOCI, SYRIAN_HAMSTER_POSSIBLE_HET_LOCI } from '../data/syrianHamsterPhenotypeRules';
import { matchCampbellsDwarfHamsterPhenotype, CAMPBELLS_DWARF_HAMSTER_GENE_LOCI, CAMPBELLS_DWARF_HAMSTER_POSSIBLE_HET_LOCI } from '../data/campbellsDwarfHamsterPhenotypeRules';
import { matchRussianDwarfHamsterPhenotype, RUSSIAN_DWARF_HAMSTER_GENE_LOCI, RUSSIAN_DWARF_HAMSTER_POSSIBLE_HET_LOCI } from '../data/russianDwarfHamsterPhenotypeRules';
import { matchRoborovskiDwarfHamsterPhenotype, ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI, ROBOROVSKI_DWARF_HAMSTER_POSSIBLE_HET_LOCI } from '../data/roborovskiDwarfHamsterPhenotypeRules';
import { matchChineseDwarfHamsterPhenotype, CHINESE_DWARF_HAMSTER_GENE_LOCI, CHINESE_DWARF_HAMSTER_POSSIBLE_HET_LOCI } from '../data/chineseDwarfHamsterPhenotypeRules';
import { matchGerbilPhenotype, GERBIL_GENE_LOCI, GERBIL_POSSIBLE_HET_LOCI } from '../data/gerbilPhenotypeRules';
import { matchMastomysPhenotype, MASTOMYS_GENE_LOCI, MASTOMYS_POSSIBLE_HET_LOCI } from '../data/mastomysPhenotypeRules';
import { matchBallPythonPhenotype, BALL_PYTHON_GENE_LOCI, getBallPythonComboLabel, parseBallPythonGeneticCode, BALL_PYTHON_POSSIBLE_HET_LOCI } from '../data/ballPythonPhenotypeRules';

// Shared "Possible Hets" (unconfirmed/probability-based carrier) editor used across every species'
// genetic code builder modal. Lets a breeder note e.g. "66% Het. Clown" without asserting a
// confirmed genotype.
function PossibleHetsEditor({ possibleHets, lociList, onAdd, onChange, onRemove, title }) {
  const { t } = useTranslation();
  return (
    <div className="bg-white dark:bg-dark-surface p-4 rounded border border-gray-200 dark:border-dark-border">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{title || t('animalForm.appearance.genetics.possibleHets')}</h3>
        <button
          type="button"
          onClick={onAdd}
          className="px-3 py-1 text-sm bg-gray-100 dark:bg-dark-card-bg hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded transition"
        >
          + {t('animalForm.appearance.genetics.add')}
        </button>
      </div>
      <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-3">
        {t('animalForm.appearance.genetics.possibleHetsDescription')}
      </p>
      {possibleHets.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.noneAdded')}</p>
      ) : (
        <div className="space-y-2">
          {possibleHets.map((entry, index) => (
            <div key={index} className="flex gap-2 items-center">
              <select
                value={entry.locus}
                onChange={(e) => onChange(index, 'locus', e.target.value)}
                className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent"
              >
                {lociList.map(({ locus, name }) => (
                  <option key={locus} value={locus}>{name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="px-2 py-1 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition"
              >
                {t('animalForm.appearance.genetics.remove')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Generic add/change/remove helpers shared by every species' Possible Hets editor (Ball Python's
// own handlers are left as-is for backward compatibility, but behave identically).
function addPossibleHetEntry(setter, lociList) {
  const firstLocus = lociList[0]?.locus;
  if (!firstLocus) return;
  setter(prev => [...prev, { locus: firstLocus, percent: 50 }]);
}

function changePossibleHetEntry(setter, index, field, val) {
  setter(prev => prev.map((entry, i) => (
    i === index ? { ...entry, [field]: field === 'percent' ? Number(val) : val } : entry
  )));
}

function removePossibleHetEntry(setter, index) {
  setter(prev => prev.filter((_, i) => i !== index));
}

const RAT_GENE_ORDER = ['A', 'B', 'Be', 'Bu', 'C', 'D', 'G', 'M', 'Mo', 'P', 'Pe', 'R', 'Me', 'Dal', 'Dw', 'H', 'Hs', 'Ma', 'Ro', 'Sf', 'Wh', 'Ws', 'Re', 'Ve', 'Sm', 'Lu', 'Sy', 'Sk', 'hr', 'hrl', 'sa', 'nz', 'fz', 'pw', 'Du', 'dr', 'Mx'];

export function parseRatGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(RAT_GENE_LOCI)) {
      if (data.combinations.includes(part)) { genotype[locus] = part; return; }
      if (data.combinations.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildRatGeneticCode(genotype) {
  return RAT_GENE_ORDER
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

const HAMSTER_GENE_ORDER = ['a', 'b', 'cd', 'ce', 'd', 'dg', 'e', 'p', 'sg', 'lg', 'u', 'ba', 'ds', 'wh', 's', 'rd', 'hr', 'l', 'rx', 'sa', 'to'];

export function parseHamsterGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(SYRIAN_HAMSTER_GENE_LOCI)) {
      const allCombos = data.maleCombinations ? [...data.combinations, ...data.maleCombinations] : data.combinations;
      if (allCombos.includes(part)) { genotype[locus] = part; return; }
      if (allCombos.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildHamsterGeneticCode(genotype) {
  return HAMSTER_GENE_ORDER
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

const CAMPBELLS_GENE_ORDER = ['a', 'b', 'd', 'p', 'c', 'di', 'dg', 'u', 'mo', 'mi', 'si', 'rx', 'sa', 'wa'];

export function parseCampbellsGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(CAMPBELLS_DWARF_HAMSTER_GENE_LOCI)) {
      if (data.combinations.includes(part)) { genotype[locus] = part; return; }
      if (data.combinations.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildCampbellsGeneticCode(genotype) {
  return CAMPBELLS_GENE_ORDER
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

const RUSSIAN_DWARF_GENE_ORDER = ['a', 'd', 'p', 'm', 'ma', 'pe', 'me', 'u', 'mi', 's', 'wh', 'rx', 'sa', 'wa'];

export function parseRussianDwarfGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(RUSSIAN_DWARF_HAMSTER_GENE_LOCI)) {
      if (data.combinations.includes(part)) { genotype[locus] = part; return; }
      if (data.combinations.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildRussianDwarfGeneticCode(genotype) {
  return RUSSIAN_DWARF_GENE_ORDER
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

const ROBOROVSKI_DWARF_GENE_ORDER = ['d', 'b', 'h', 'wf', 's', 'ds'];

export function parseRoborovskiDwarfGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI)) {
      if (data.combinations.includes(part)) { genotype[locus] = part; return; }
      if (data.combinations.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildRoborovskiDwarfGeneticCode(genotype) {
  return ROBOROVSKI_DWARF_GENE_ORDER
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

const CHINESE_DWARF_GENE_ORDER = ['d', 'ds'];

export function parseChineseDwarfGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(CHINESE_DWARF_HAMSTER_GENE_LOCI)) {
      if (data.combinations.includes(part)) { genotype[locus] = part; return; }
      if (data.combinations.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildChineseDwarfGeneticCode(genotype) {
  return CHINESE_DWARF_GENE_ORDER
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

export function parseGerbilGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(GERBIL_GENE_LOCI)) {
      if (data.combinations.includes(part)) { genotype[locus] = part; return; }
      if (data.combinations.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildGerbilGeneticCode(genotype) {
  return Object.keys(GERBIL_GENE_LOCI)
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

export function parseMastomysGeneticCode(codeString) {
  if (!codeString) return {};
  const genotype = {};
  codeString.trim().split(/[\s,]+/).forEach(part => {
    if (!part.match(/^[A-Za-z]+\/[A-Za-z]+$/)) return;
    const [a, b] = part.split('/');
    const reversed = `${b}/${a}`;
    for (const [locus, data] of Object.entries(MASTOMYS_GENE_LOCI)) {
      if (data.combinations.includes(part)) { genotype[locus] = part; return; }
      if (data.combinations.includes(reversed)) { genotype[locus] = reversed; return; }
    }
  });
  return genotype;
}

function buildMastomysGeneticCode(genotype) {
  return Object.keys(MASTOMYS_GENE_LOCI)
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

const BALL_PYTHON_GENE_ORDER = ['cinBp', 'ban', 'cg', 'pas', 'en', 'fi', 'cho', 'van', 'pin', 'puz', 'wom', 'sab', 'od', 'yb', 'grv', 'spc', 'ob', 'rus', 'spe', 'mys', 'chn', 'hon', 'bam', 'sch', 'spn', 'asp', 'jol', 'lor', 'raz', 'bon', 'huf', 'cyp', 'gra', 'jav', 'bld', 'cal', 'dst', 'dsc', 'bh', 'spk', 'jag', 'krg', 'ahi', 'dot', 'web', 'acd', 'bng', 'caf', 'gob', 'grm', 'jed', 'nov', 'bad', 'bgo', 'blz', 'blt', 'crm', 'gnx', 'nya', 'orb', 'pxl', 'qke', 'sat', 'hur', 'cpr', 'fsn', 'ksm', 'rpr', 'stc', 'trj', 'wke', 'zwd', 'mar', 'pch', 'rvn', 'sgr', 'vdo', 'mos', 'rgn', 'rhd', 'stk', 'tar', 'mck', 'stg', 'nny', 'lmb', 'cha', 'sp', 'les', 'moj', 'but', 'pha', 'dad', 'pi', 'cl', 'gs', 'albCdy', 'lacGhi', 'ax', 'hy', 'cml', 'dg', 'sun', 'rax', 'tof', 'lav', 'ult', 'leo', 'cry', 'mig', 'vnt', 'zbr', 'shr', 'rbw', 'snt', 'spd', 'pnt'];

function buildBallPythonGeneticCode(genotype) {
  return BALL_PYTHON_GENE_ORDER
    .filter(locus => genotype[locus] && genotype[locus] !== '')
    .map(locus => genotype[locus])
    .join(' ');
}

// Parse a Fancy Mouse genetic code string into a { locus: 'X/x' } genotype object.
export function parseMouseGeneticCode(codeString) {
  if (!codeString) return {};

  const genotype = {};
  const parts = codeString.replace(/,/g, ' ').trim().split(/\s+/);

  parts.forEach(part => {
    // An allele may end in "+" (polygenic modifiers, e.g. s/s+ for Hereford/Dutch).
    let match = part.match(/^([A-Za-z]+\+?)\/([A-Za-z]+\+?)$/);
    let allele1, allele2;

    if (match) {
      allele1 = match[1];
      allele2 = match[2];
    } else {
      match = part.match(/^([A-Za-z])([A-Za-z])$/);
      if (match) {
        allele1 = match[1];
        allele2 = match[2];
      }
    }

    if (allele1 && allele2) {
      // First, try to find an exact match (preserving case)
      const exactMatch = `${allele1}/${allele2}`;

      for (const [locus, data] of Object.entries(GENE_LOCI)) {
        const found = data.combinations.find(combo => combo === exactMatch);

        if (found) {
          genotype[locus] = found;
          return; // Exit early if exact match found
        }
      }

      // Next try the exact REVERSE order (e.g. 'A/Aw', 'a/A', 'ch/c'), matching the calculator's
      // own parser. This must come before the case-insensitive fallback below, otherwise
      // 'a/A' is lowercased to 'a/a' and silently read as a different genotype.
      const reverseMatch = `${allele2}/${allele1}`;

      for (const [locus, data] of Object.entries(GENE_LOCI)) {
        const found = data.combinations.find(combo => combo === reverseMatch);

        if (found) {
          genotype[locus] = found;
          return;
        }
      }

      // If no exact match in either order, try case-insensitive matching
      const normalized = `${allele1.toLowerCase()}/${allele2.toLowerCase()}`;

      for (const [locus, data] of Object.entries(GENE_LOCI)) {
        const matchingCombo = data.combinations.find(combo =>
          combo.toLowerCase() === normalized
        );

        if (matchingCombo) {
          genotype[locus] = matchingCombo; // Use the properly formatted version from GENE_LOCI
          break;
        }
      }
    }
  });

  return genotype;
}

const GERBIL_BUILDER = {
  loci: GERBIL_GENE_LOCI,
  hetLoci: GERBIL_POSSIBLE_HET_LOCI,
  parse: parseGerbilGeneticCode,
  build: buildGerbilGeneticCode,
  match: matchGerbilPhenotype,
  groups: [{ key: 'colorGenes', loci: ['a', 'c', 'd', 'e', 'g', 'p'] }, { key: 'markingGenes', loci: ['sp'] }],
  example: 'a/a C/chm P/p Sp/ns',
};
const MASTOMYS_BUILDER = {
  loci: MASTOMYS_GENE_LOCI,
  hetLoci: MASTOMYS_POSSIBLE_HET_LOCI,
  parse: parseMastomysGeneticCode,
  build: buildMastomysGeneticCode,
  match: matchMastomysPhenotype,
  groups: [{ key: 'colorGenes', loci: ['b', 'p', 'r'] }, { key: 'markingGenes', loci: ['W'] }],
  example: 'B/b p/p W/w',
};
const LOCI_BUILDERS = {
  Gerbil: GERBIL_BUILDER,
  Mastomys: MASTOMYS_BUILDER,
  'Natal Rats': MASTOMYS_BUILDER, // the name Mastomys are saved under
};

// Gene picker for species that only need a list of loci and a rules file (see LOCI_BUILDERS).
function LociGeneBuilder({ config, value, onChange, possibleHets, onPossibleHetsChange, renderSeedButton }) {
  const { t } = useTranslation();
  const g = (key, options) => t(`animalForm.appearance.genetics.${key}`, options);
  const [isOpen, setIsOpen] = useState(false);
  const [isManual, setIsManual] = useState(false);
  const [code, setCode] = useState('');
  const [hets, setHets] = useState([]);
  const genotype = config.parse(code);

  const open = () => {
    setCode(value || '');
    setHets(possibleHets || []);
    setIsManual(false);
    setIsOpen(true);
  };
  const save = () => {
    onChange(config.build(genotype));
    if (onPossibleHetsChange) onPossibleHetsChange(hets);
    setIsOpen(false);
  };

  const phenotypeColor = (phenotype) => (isLethalLabel(phenotype) ? 'text-red-600 dark:text-red-400' : 'text-blue-800 dark:text-blue-200');
  const block = (label, text, strong) => (
    <div>
      <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{label}:</div>
      <div className={strong ? `text-base font-semibold ${phenotypeColor(text)}` : 'text-sm text-blue-700 dark:text-blue-300'}>{text}</div>
    </div>
  );
  const describe = (parsed) => {
    const result = Object.keys(parsed).length ? config.match(parsed) : null;
    return {
      result,
      details: (
        <>
          {result?.phenotype && block(g('phenotype'), result.phenotype, true)}
          {result?.carriers?.length > 0 && block(g('carriedGenes'), result.carriers.map(translateGeneText).join(', '))}
          {result?.notes?.map((note) => (
            <p key={note} className="text-xs text-blue-700 dark:text-blue-300">{translateGeneText(note)}</p>
          ))}
        </>
      ),
    };
  };
  const saved = describe(config.parse(value));
  const preview = describe(genotype);
  const hetNames = (possibleHets || [])
    .filter((het) => het?.locus && het.percent)
    .map((het) => config.hetLoci.find((entry) => entry.locus === het.locus)?.name || het.locus);
  const secondaryButton = 'px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition';

  return (
    <>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{g('geneticCode')}</label>
        <div className="flex gap-2">
          <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
            {value || <span className="text-gray-400 dark:text-dark-text-muted">{g('notSet')}</span>}
          </div>
          <button type="button" onClick={open} className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap">
            {value ? g('editGenes') : g('add')}
          </button>
        </div>
        {(saved.result || hetNames.length > 0) && (
          <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
            {saved.details}
            {hetNames.length > 0 && block(g('possibleCarriedGenes'), hetNames.join(', '))}
            {saved.result && renderSeedButton(saved.result.breakdown || {}, (saved.result.carriers || []).join(', '))}
          </div>
        )}
        <p className="text-xs text-gray-500 dark:text-dark-text-muted">{g('clickVisual')}</p>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b dark:border-dark-border p-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{g('builderTitle')}</h2>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setIsManual(!isManual)} className={secondaryButton}>
                  {isManual ? g('switchToVisual') : g('switchToManual')}
                </button>
                <button type="button" onClick={() => setIsOpen(false)} className={secondaryButton}>{t('animalForm.cancel')}</button>
                <button type="button" onClick={save} className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition">
                  {g('saveGenetics')}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                <div>
                  <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{g('genotype')}:</div>
                  <div className="font-mono text-base text-blue-800 dark:text-blue-200">{config.build(genotype) || g('selectGenesBelow')}</div>
                </div>
                {preview.details}
              </div>

              {isManual ? (
                <>
                  <div>
                    <label htmlFor="loci-gene-code" className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{g('manualEntry')}</label>
                    <textarea
                      id="loci-gene-code"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder={g('exampleCode', { code: config.example })}
                      className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                      rows="4"
                    />
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2">
                    <Info size={18} className="flex-shrink-0 mt-0.5" />
                    <div>
                      {g('manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">{config.example}</code>
                      <br />{g('manualVisualHint')}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <PossibleHetsEditor
                    possibleHets={hets}
                    lociList={config.hetLoci}
                    title={g('possibleCarriedGenes')}
                    onAdd={() => addPossibleHetEntry(setHets, config.hetLoci)}
                    onChange={(index, field, val) => changePossibleHetEntry(setHets, index, field, val)}
                    onRemove={(index) => removePossibleHetEntry(setHets, index)}
                  />
                  {config.groups.map((group) => (
                    <div key={group.key}>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{g(`geneGroups.${group.key}`)}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.loci.map((locus) => (
                          <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border flex flex-col">
                            <label htmlFor={`gene-${locus}`} className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                              {config.loci[locus].name} ({locus})
                            </label>
                            <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug">{translateGeneText(config.loci[locus].description)}</p>
                            <select
                              id={`gene-${locus}`}
                              value={genotype[locus] || ''}
                              onChange={(e) => setCode(config.build({ ...genotype, [locus]: e.target.value }))}
                              className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                            >
                              <option value="">•</option>
                              {config.loci[locus].combinations.map((combo) => <option key={combo} value={combo}>{combo}</option>)}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300 flex items-start gap-2">
                    <Info size={18} className="flex-shrink-0 mt-0.5" />
                    <div><strong>{g('tip')}:</strong> {g('selectGenotypeTip')} {g('generatedTip')}</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const GeneticCodeBuilder = ({ species, gender, value, onChange, onOpenCommunityForm, possibleHets, onPossibleHetsChange, onSeedAppearance }) => {
  const { t } = useTranslation();
  const geneGroupKeys = {
    'Color Genes': 'colorGenes',
    'Marking Genes': 'markingGenes',
    'Coat Genes': 'coatGenes',
    'Ear Type': 'earType',
    'Body Type': 'bodyType',
    'Sex-Linked': 'sexLinked',
    'Pattern Genes': 'patternGenes',
    'Cinnamon / Black Pastel (multi-allelic)': 'cinnamonBlackPastel',
    'Incomplete Dominant Genes': 'incompleteDominantGenes',
    'Dominant Genes': 'dominantGenes',
    'BEL Complex (Lesser/Mojave/Butter/Phantom/Daddy)': 'belComplex',
    'Albino / Candy (multi-allelic)': 'albinoCandy',
    'Lace / GHI (multi-allelic)': 'laceGhi',
    'Recessive Genes': 'recessiveGenes',
  };
  const localizedGeneGroupLabel = (label) => {
    const key = geneGroupKeys[label];
    return key ? t(`animalForm.appearance.genetics.geneGroups.${key}`) : label;
  };
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [mode, setMode] = useState('visual'); // 'visual' or 'manual'
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Build genetic code string from genotype object
  const buildGeneticCode = (genotype) => {
    // Define the correct order of genes (matching GENE_LOCI keys)
    const geneOrder = ['A', 'B', 'C', 'D', 'E', 'Ln', 'P', 'S', 'Bt', 'U', 'W', 'Spl', 'Rn', 'Si', 'Mobr', 'Go', 'Re', 'Sa', 'Rst', 'Fz', 'Nu'];
    
    return geneOrder
      .filter(locus => genotype[locus] && genotype[locus] !== '')
      .map(locus => genotype[locus])
      .join(' ');
  };
  
  const [genotype, setGenotype] = useState(() => parseMouseGeneticCode(value));
  const [showRatBuilderModal, setShowRatBuilderModal] = useState(false);
  const [ratMode, setRatMode] = useState('visual');
  const [ratGenotype, setRatGenotype] = useState(() => parseRatGeneticCode(value));
  const [showHamsterBuilderModal, setShowHamsterBuilderModal] = useState(false);
  const [hamsterMode, setHamsterMode] = useState('visual');
  const [hamsterGenotype, setHamsterGenotype] = useState(() => parseHamsterGeneticCode(value));
  const [showCampbellsBuilderModal, setShowCampbellsBuilderModal] = useState(false);
  const [campbellsMode, setCampbellsMode] = useState('visual');
  const [campbellsGenotype, setCampbellsGenotype] = useState(() => parseCampbellsGeneticCode(value));
  const [showRussianDwarfBuilderModal, setShowRussianDwarfBuilderModal] = useState(false);
  const [russianDwarfMode, setRussianDwarfMode] = useState('visual');
  const [russianDwarfGenotype, setRussianDwarfGenotype] = useState(() => parseRussianDwarfGeneticCode(value));
  const [showRoborovskiDwarfBuilderModal, setShowRoborovskiDwarfBuilderModal] = useState(false);
  const [roborovskiDwarfMode, setRoborovskiDwarfMode] = useState('visual');
  const [roborovskiDwarfGenotype, setRoborovskiDwarfGenotype] = useState(() => parseRoborovskiDwarfGeneticCode(value));
  const [showChineseDwarfBuilderModal, setShowChineseDwarfBuilderModal] = useState(false);
  const [chineseDwarfMode, setChineseDwarfMode] = useState('visual');
  const [chineseDwarfGenotype, setChineseDwarfGenotype] = useState(() => parseChineseDwarfGeneticCode(value));
  const [showBallPythonBuilderModal, setShowBallPythonBuilderModal] = useState(false);
  const [ballPythonMode, setBallPythonMode] = useState('visual');
  const [ballPythonGenotype, setBallPythonGenotype] = useState(() => parseBallPythonGeneticCode(value));
  const [ballPythonPossibleHets, setBallPythonPossibleHets] = useState(() => possibleHets || []);
  const [mousePossibleHets, setMousePossibleHets] = useState(() => possibleHets || []);
  const [ratPossibleHets, setRatPossibleHets] = useState(() => possibleHets || []);
  const [hamsterPossibleHets, setHamsterPossibleHets] = useState(() => possibleHets || []);
  const [campbellsPossibleHets, setCampbellsPossibleHets] = useState(() => possibleHets || []);
  const [russianDwarfPossibleHets, setRussianDwarfPossibleHets] = useState(() => possibleHets || []);
  const [roborovskiDwarfPossibleHets, setRoborovskiDwarfPossibleHets] = useState(() => possibleHets || []);
  const [chineseDwarfPossibleHets, setChineseDwarfPossibleHets] = useState(() => possibleHets || []);

  // Get valid combinations for a locus based on gender
  const getValidCombinations = (locus) => {
    const geneData = GENE_LOCI[locus];
    if (!geneData) return [];

    const combos = (locus === 'Mobr' && gender === 'Male' && geneData.maleCombinations)
      ? geneData.maleCombinations
      : geneData.combinations;

    // Hide the '/-' wildcard option everywhere  old saved genotypes with '/-' still parse/display
    // fine, it's just no longer offered here.
    return combos.filter(combo => !combo.endsWith('/-'));
  };
  
  // Handle dropdown change
  const handleGeneChange = (locus, combination) => {
    const newGenotype = { ...genotype, [locus]: combination };
    setGenotype(newGenotype);
  };
  
  // Handle save from modal
  const handleSave = () => {
    onChange(buildGeneticCode(genotype));
    if (onPossibleHetsChange) onPossibleHetsChange(mousePossibleHets);
    setShowBuilderModal(false);
  };
  
  // Handle manual text change in modal
  const handleManualChange = (e) => {
    const newValue = e.target.value;
    if (mode === 'visual') {
      setGenotype(parseMouseGeneticCode(newValue));
    }
  };
  
  // Small "Seed to Appearance" button shown under the Phenotype/Carries preview box for
  // rodent species. Copies the categorized breakdown into the Appearance tab's fields.
  const renderSeedAppearanceButton = (breakdown, carrierTraits) => {
    if (!onSeedAppearance) return null;
    return (
      <div className="pt-1">
        <button
          type="button"
          onClick={() => onSeedAppearance({ ...breakdown, carrierTraits })}
          className="px-2 py-1 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition"
        >
          {t('animalForm.appearance.genetics.seedAppearance')}
        </button>
      </div>
    );
  };

  // For Fancy Mouse: show button to open builder
  if (species === 'Fancy Mouse') {
    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">
            {t('animalForm.appearance.genetics.geneticCode')}
          </label>
          
          {/* Display current value + button */}
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <div data-tutorial-target="genetic-code-add-btn">
              <button
                type="button"
                onClick={() => setShowBuilderModal(true)}
                className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
              >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
            </div>
          </div>

          {value && (() => {
            const result = calculatePhenotype(parseMouseGeneticCode(value), parseMouseGeneticCode(value));
            const breakdown = getLastMousePhenotypeBreakdown();
            const hetNotes = mousePossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => MOUSE_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus);
            if (!result.phenotype && (!result.carriers || result.carriers.length === 0) && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {result.phenotype && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                  </div>
                )}
                {result.carriers && result.carriers.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton(breakdown, (result.carriers || []).join(', '))}
              </div>
            );
          })()}

          <p className="text-xs text-gray-500 dark:text-dark-text-muted">
            {t('animalForm.appearance.genetics.clickVisual')}
          </p>
        </div>
        
        {/* Full-Screen Builder Modal */}
        {showBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">
                  {t('animalForm.appearance.genetics.builderTitle')}
                </h2>
                <div className="flex gap-2">
                  <div data-tutorial-target="switch-manual-btn">
                    <button
                      type="button"
                      onClick={() => setMode(mode === 'visual' ? 'manual' : 'visual')}
                      className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                    >
                    {mode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  </div>
                  <div data-tutorial-target="genetic-cancel-btn">
                    <button
                      type="button"
                      onClick={() => setShowBuilderModal(false)}
                      className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                    >
                      {t('animalForm.cancel')}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>
              
              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">{mode === 'visual' ? (
                <div className="space-y-4">
                  {/* Preview of generated code */}
                  <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-3">
                    {(() => {
                      const geneticCode = buildGeneticCode(genotype);
                      const result = geneticCode ? calculatePhenotype(genotype, genotype) : { phenotype: '', carriers: [], hidden: [], notes: [] };
                      return (
                        <>
                          {result.phenotype && (
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                              <div className="text-base font-semibold text-blue-800 dark:text-blue-200">
                                {result.phenotype}
                              </div>
                            </div>
                          )}
                          {result.carriers && result.carriers.length > 0 && (
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                              <div className="text-sm text-blue-700 dark:text-blue-300">
                                {result.carriers.map(translateGeneText).join(', ')}
                              </div>
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                            <div className="font-mono text-base text-blue-800 dark:text-blue-200">
                              {geneticCode || t('animalForm.appearance.genetics.selectGenesBelow')}
                            </div>
                          </div>
                          {result.notes && result.notes.length > 0 && (
                            <div className="text-xs text-orange-600 dark:text-orange-400 italic">
                              {t('animalForm.appearance.genetics.note')} {result.notes.map(translateGeneText).join('; ')}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <PossibleHetsEditor
                    possibleHets={mousePossibleHets}
                    lociList={MOUSE_POSSIBLE_HET_LOCI}
                    title={t('animalForm.appearance.genetics.possibleCarriedGenes')}
                    onAdd={() => addPossibleHetEntry(setMousePossibleHets, MOUSE_POSSIBLE_HET_LOCI)}
                    onChange={(index, field, val) => changePossibleHetEntry(setMousePossibleHets, index, field, val)}
                    onRemove={(index) => removePossibleHetEntry(setMousePossibleHets, index)}
                  />

                  {/* All Genes (Color, Markings, Coat, etc.) */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{t('animalForm.appearance.genetics.allGenes')}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {['A', 'B', 'C', 'D', 'E', 'Ln', 'P', 'S', 'Bt', 'U', 'W', 'Spl', 'Rn', 'Si', 'Mobr', 'Go', 'Re', 'Sa', 'Rst', 'Fz', 'Nu'].map(locus => (
                        <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                          <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                            {GENE_LOCI[locus].name} ({locus})
                          </label>
                          {GENE_LOCI[locus].description && (
                            <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">{translateGeneText(GENE_LOCI[locus].description)}</p>
                          )}
                          <select
                            value={genotype[locus] || ''}
                            onChange={(e) => handleGeneChange(locus, e.target.value)}
                            className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                          >
                            <option value="">-</option>
                            {getValidCombinations(locus).map(combo => (
                              <option key={combo} value={combo}>{combo}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                    <div className="flex items-start gap-2">
                      <Info size={18} className="flex-shrink-0 mt-0.5" />
                      <div>
                        <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">
                      {t('animalForm.appearance.genetics.manualEntry')}
                    </label>
                    <textarea
                      value={buildGeneticCode(genotype)}
                      onChange={handleManualChange}
                      placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'A/A B/b C/C D/D E/E P/P' })}
                      className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                      rows="4"
                    />
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                    <div className="flex items-start gap-2">
                      <Info size={18} className="flex-shrink-0 mt-0.5" />
                      <div>
                        {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">A/A B/b C/C</code>
                        <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
  
  // For Fancy Rat: full visual builder (mirrors Fancy Mouse)
  if (species === 'Fancy Rat') {
    const RAT_GENE_GROUPS = [
      { label: 'Color Genes',   loci: ['A', 'B', 'Be', 'Bu', 'C', 'D', 'G', 'M', 'Mo', 'P', 'Pe', 'R', 'Me'] },
      { label: 'Marking Genes', loci: ['Dal', 'Dw', 'H', 'Hs', 'Ma', 'Ro', 'Sf', 'Wh', 'Ws'] },
      { label: 'Coat Genes',    loci: ['Re', 'Ve', 'Sm', 'Lu', 'Sy', 'Sk', 'hr', 'hrl', 'sa', 'nz', 'fz', 'pw'] },
      { label: 'Ear Type',      loci: ['Du'] },
      { label: 'Body Type',     loci: ['dr', 'Mx'] },
    ];

    const handleRatGeneChange = (locus, combination) => {
      setRatGenotype(prev => ({ ...prev, [locus]: combination }));
    };

    const handleRatSave = () => {
      onChange(buildRatGeneticCode(ratGenotype));
      if (onPossibleHetsChange) onPossibleHetsChange(ratPossibleHets);
      setShowRatBuilderModal(false);
    };

    const handleRatManualChange = (e) => {
      setRatGenotype(parseRatGeneticCode(e.target.value));
    };

    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.genetics.geneticCode')}</label>
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <button
              type="button"
              onClick={() => setShowRatBuilderModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
            >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
          </div>
          {value && (() => {
            const result = matchFancyRatPhenotype(parseRatGeneticCode(value));
            const breakdown = result.breakdown || {};
            const hetNotes = ratPossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => RAT_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus);
            if (!result.phenotype && (!result.carriers || result.carriers.length === 0) && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {result.phenotype && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                  </div>
                )}
                {result.carriers && result.carriers.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton(breakdown, (result.carriers || []).join(', '))}
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.clickVisual')}</p>
        </div>

        {showRatBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.builderTitle')}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRatMode(ratMode === 'visual' ? 'manual' : 'visual')}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {ratMode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRatBuilderModal(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {t('animalForm.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleRatSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {ratMode === 'visual' ? (
                  <div className="space-y-6">

                    {/* Phenotype preview */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                      {(() => {
                        const ratCode = buildRatGeneticCode(ratGenotype);
                        const result = ratCode ? matchFancyRatPhenotype(ratGenotype) : null;
                        return (
                          <>
                            {result?.phenotype && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                                <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                              </div>
                            )}
                            {result?.alternates && result.alternates.length > 0 && (
                              <div className="text-xs text-blue-700 dark:text-blue-400 italic">
                                {t('animalForm.appearance.genetics.alsoKnownAs', { names: result.alternates.join(', ') })}
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                              <div className="font-mono text-base text-blue-800 dark:text-blue-200">{ratCode || t('animalForm.appearance.genetics.selectGenesBelow')}</div>
                            </div>
                            {result?.carriers && result.carriers.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                              </div>
                            )}
                            {result?.notes?.length > 0 && (
                              <div className="text-xs text-orange-600 dark:text-orange-400 italic">{t('animalForm.appearance.genetics.note')} {[].concat(result.notes).map(translateGeneText).join('; ')}</div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <PossibleHetsEditor
                      possibleHets={ratPossibleHets}
                      lociList={RAT_POSSIBLE_HET_LOCI}
                      title={t('animalForm.appearance.genetics.possibleCarriedGenes')}
                      onAdd={() => addPossibleHetEntry(setRatPossibleHets, RAT_POSSIBLE_HET_LOCI)}
                      onChange={(index, field, val) => changePossibleHetEntry(setRatPossibleHets, index, field, val)}
                      onRemove={(index) => removePossibleHetEntry(setRatPossibleHets, index)}
                    />

                    {/* Gene groups */}
                    {RAT_GENE_GROUPS.map(group => (
                      <div key={group.label}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{localizedGeneGroupLabel(group.label)}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.loci.map(locus => (
                            <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                              <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                                {RAT_GENE_LOCI[locus].name} ({locus})
                              </label>
                              {RAT_GENE_LOCI[locus].description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">
                                  {translateGeneText(RAT_GENE_LOCI[locus].description)}
                                </p>
                              )}
                              <select
                                value={ratGenotype[locus] || ''}
                                onChange={(e) => handleRatGeneChange(locus, e.target.value)}
                                className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                              >
                                <option value="">•</option>
                                {RAT_GENE_LOCI[locus].combinations.map(combo => (
                                  <option key={combo} value={combo}>{combo}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.genetics.manualEntry')}</label>
                      <textarea
                        value={buildRatGeneticCode(ratGenotype)}
                        onChange={handleRatManualChange}
                        placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'a/a m/m h/h Re/re du/du' })}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                        rows="4"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">a/a m/m h/h</code>
                          <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // For Syrian Hamster: full visual builder (mirrors Fancy Rat)
  if (species === 'Syrian Hamster') {
    const HAMSTER_GENE_GROUPS = [
      { label: 'Color Genes',   loci: ['a', 'b', 'cd', 'ce', 'd', 'dg', 'e', 'p', 'sg', 'lg', 'u'] },
      { label: 'Marking Genes', loci: ['ba', 'ds', 'wh', 's', 'rd'] },
      { label: 'Coat Genes',    loci: ['hr', 'l', 'rx', 'sa'] },
      { label: 'Sex-Linked',    loci: ['to'] },
    ];

    // 'to' is sex-linked: males can only be to/Y or To/Y
    const getValidHamsterCombinations = (locus) => {
      const geneData = SYRIAN_HAMSTER_GENE_LOCI[locus];
      if (!geneData) return [];
      if (locus === 'to' && gender === 'Male' && geneData.maleCombinations) {
        return geneData.maleCombinations;
      }
      return geneData.combinations;
    };

    const handleHamsterGeneChange = (locus, combination) => {
      setHamsterGenotype(prev => ({ ...prev, [locus]: combination }));
    };

    const handleHamsterSave = () => {
      onChange(buildHamsterGeneticCode(hamsterGenotype));
      if (onPossibleHetsChange) onPossibleHetsChange(hamsterPossibleHets);
      setShowHamsterBuilderModal(false);
    };

    const handleHamsterManualChange = (e) => {
      setHamsterGenotype(parseHamsterGeneticCode(e.target.value));
    };

    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.genetics.geneticCode')}</label>
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <button
              type="button"
              onClick={() => setShowHamsterBuilderModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
            >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
          </div>
          {value && (() => {
            const result = matchSyrianHamsterPhenotype(parseHamsterGeneticCode(value));
            const breakdown = result.breakdown || {};
            const hetNotes = hamsterPossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => SYRIAN_HAMSTER_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus);
            if (!result.phenotype && (!result.carriers || result.carriers.length === 0) && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {result.phenotype && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                  </div>
                )}
                {result.carriers && result.carriers.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton(breakdown, (result.carriers || []).join(', '))}
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.clickVisual')}</p>
        </div>

        {showHamsterBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.builderTitle')}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setHamsterMode(hamsterMode === 'visual' ? 'manual' : 'visual')}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {hamsterMode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHamsterBuilderModal(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {t('animalForm.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleHamsterSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {hamsterMode === 'visual' ? (
                  <div className="space-y-6">

                    {/* Phenotype preview */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                      {(() => {
                        const hamsterCode = buildHamsterGeneticCode(hamsterGenotype);
                        const result = hamsterCode ? matchSyrianHamsterPhenotype(hamsterGenotype) : null;
                        return (
                          <>
                            {result?.phenotype && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                                <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                              <div className="font-mono text-base text-blue-800 dark:text-blue-200">{hamsterCode || t('animalForm.appearance.genetics.selectGenesBelow')}</div>
                            </div>
                            {result?.carriers && result.carriers.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                              </div>
                            )}
                            {result?.notes && result.notes.length > 0 && (
                              <div className="text-xs text-orange-600 dark:text-orange-400 italic">{t('animalForm.appearance.genetics.note')} {result.notes.map(translateGeneText).join('; ')}</div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <PossibleHetsEditor
                      possibleHets={hamsterPossibleHets}
                      lociList={SYRIAN_HAMSTER_POSSIBLE_HET_LOCI}
                      title={t('animalForm.appearance.genetics.possibleCarriedGenes')}
                      onAdd={() => addPossibleHetEntry(setHamsterPossibleHets, SYRIAN_HAMSTER_POSSIBLE_HET_LOCI)}
                      onChange={(index, field, val) => changePossibleHetEntry(setHamsterPossibleHets, index, field, val)}
                      onRemove={(index) => removePossibleHetEntry(setHamsterPossibleHets, index)}
                    />

                    {/* Gene groups */}
                    {HAMSTER_GENE_GROUPS.map(group => (
                      <div key={group.label}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{localizedGeneGroupLabel(group.label)}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.loci.map(locus => (
                            <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                              <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                                {SYRIAN_HAMSTER_GENE_LOCI[locus].name} ({locus})
                              </label>
                              {SYRIAN_HAMSTER_GENE_LOCI[locus].description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">
                                  {translateGeneText(SYRIAN_HAMSTER_GENE_LOCI[locus].description)}
                                </p>
                              )}
                              <select
                                value={hamsterGenotype[locus] || ''}
                                onChange={(e) => handleHamsterGeneChange(locus, e.target.value)}
                                className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                              >
                                <option value="">•</option>
                                {getValidHamsterCombinations(locus).map(combo => (
                                  <option key={combo} value={combo}>{combo}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.genetics.manualEntry')}</label>
                      <textarea
                        value={buildHamsterGeneticCode(hamsterGenotype)}
                        onChange={handleHamsterManualChange}
                        placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'a/a d/d To/to Ba/ba' })}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                        rows="4"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">a/a d/d To/to</code>
                          <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // For Campbell's Dwarf Hamster: full visual builder (mirrors Syrian Hamster)
  if (species === 'Campbells Dwarf Hamster') {
    const CAMPBELLS_GENE_GROUPS = [
      { label: 'Color Genes',   loci: ['a', 'b', 'd', 'p', 'c', 'di', 'dg'] },
      { label: 'Pattern Genes', loci: ['u', 'mo', 'mi', 'si'] },
      { label: 'Coat Genes',    loci: ['rx', 'sa', 'wa'] },
    ];

    const handleCampbellsGeneChange = (locus, combination) => {
      setCampbellsGenotype(prev => ({ ...prev, [locus]: combination }));
    };

    const handleCampbellsSave = () => {
      onChange(buildCampbellsGeneticCode(campbellsGenotype));
      if (onPossibleHetsChange) onPossibleHetsChange(campbellsPossibleHets);
      setShowCampbellsBuilderModal(false);
    };

    const handleCampbellsManualChange = (e) => {
      setCampbellsGenotype(parseCampbellsGeneticCode(e.target.value));
    };

    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.genetics.geneticCode')}</label>
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <button
              type="button"
              onClick={() => setShowCampbellsBuilderModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
            >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
          </div>
          {value && (() => {
            const result = matchCampbellsDwarfHamsterPhenotype(parseCampbellsGeneticCode(value));
            const breakdown = result.breakdown || {};
            const hetNotes = campbellsPossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => CAMPBELLS_DWARF_HAMSTER_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus);
            if (!result.phenotype && (!result.carriers || result.carriers.length === 0) && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {result.phenotype && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                  </div>
                )}
                {result.carriers && result.carriers.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton(breakdown, (result.carriers || []).join(', '))}
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.clickVisual')}</p>
        </div>

        {showCampbellsBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.builderTitle')}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCampbellsMode(campbellsMode === 'visual' ? 'manual' : 'visual')}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {campbellsMode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCampbellsBuilderModal(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {t('animalForm.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleCampbellsSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {campbellsMode === 'visual' ? (
                  <div className="space-y-6">

                    {/* Phenotype preview */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                      {(() => {
                        const campbellsCode = buildCampbellsGeneticCode(campbellsGenotype);
                        const result = campbellsCode ? matchCampbellsDwarfHamsterPhenotype(campbellsGenotype) : null;
                        return (
                          <>
                            {result?.phenotype && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                                <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                              <div className="font-mono text-base text-blue-800 dark:text-blue-200">{campbellsCode || t('animalForm.appearance.genetics.selectGenesBelow')}</div>
                            </div>
                            {result?.carriers && result.carriers.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <PossibleHetsEditor
                      possibleHets={campbellsPossibleHets}
                      lociList={CAMPBELLS_DWARF_HAMSTER_POSSIBLE_HET_LOCI}
                      title={t('animalForm.appearance.genetics.possibleCarriedGenes')}
                      onAdd={() => addPossibleHetEntry(setCampbellsPossibleHets, CAMPBELLS_DWARF_HAMSTER_POSSIBLE_HET_LOCI)}
                      onChange={(index, field, val) => changePossibleHetEntry(setCampbellsPossibleHets, index, field, val)}
                      onRemove={(index) => removePossibleHetEntry(setCampbellsPossibleHets, index)}
                    />

                    {/* Gene groups */}
                    {CAMPBELLS_GENE_GROUPS.map(group => (
                      <div key={group.label}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{localizedGeneGroupLabel(group.label)}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.loci.map(locus => (
                            <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                              <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                                {CAMPBELLS_DWARF_HAMSTER_GENE_LOCI[locus].name} ({locus})
                              </label>
                              {CAMPBELLS_DWARF_HAMSTER_GENE_LOCI[locus].description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">
                                  {translateGeneText(CAMPBELLS_DWARF_HAMSTER_GENE_LOCI[locus].description)}
                                </p>
                              )}
                              <select
                                value={campbellsGenotype[locus] || ''}
                                onChange={(e) => handleCampbellsGeneChange(locus, e.target.value)}
                                className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                              >
                                <option value="">•</option>
                                {CAMPBELLS_DWARF_HAMSTER_GENE_LOCI[locus].combinations.map(combo => (
                                  <option key={combo} value={combo}>{combo}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.genetics.manualEntry')}</label>
                      <textarea
                        value={buildCampbellsGeneticCode(campbellsGenotype)}
                        onChange={handleCampbellsManualChange}
                        placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'a/a d/d Mo/mo' })}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                        rows="4"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">a/a d/d Mo/mo</code>
                          <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // For Russian Dwarf Hamster: full visual builder (mirrors Campbells)
  if (species === 'Russian Dwarf Hamster') {
    const RUSSIAN_DWARF_GENE_GROUPS = [
      { label: 'Color Genes',    loci: ['a', 'd', 'p', 'm', 'ma'] },
      { label: 'Marking Genes',  loci: ['pe', 'me', 'u', 'mi', 's', 'wh'] },
      { label: 'Coat Genes',     loci: ['rx', 'sa', 'wa'] },
    ];

    const handleRussianDwarfGeneChange = (locus, combination) => {
      setRussianDwarfGenotype(prev => ({ ...prev, [locus]: combination }));
    };

    const handleRussianDwarfSave = () => {
      onChange(buildRussianDwarfGeneticCode(russianDwarfGenotype));
      if (onPossibleHetsChange) onPossibleHetsChange(russianDwarfPossibleHets);
      setShowRussianDwarfBuilderModal(false);
    };

    const handleRussianDwarfManualChange = (e) => {
      setRussianDwarfGenotype(parseRussianDwarfGeneticCode(e.target.value));
    };

    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.genetics.geneticCode')}</label>
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <button
              type="button"
              onClick={() => setShowRussianDwarfBuilderModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
            >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
          </div>
          {value && (() => {
            const result = matchRussianDwarfHamsterPhenotype(parseRussianDwarfGeneticCode(value));
            const breakdown = result.breakdown || {};
            const hetNotes = russianDwarfPossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => RUSSIAN_DWARF_HAMSTER_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus);
            if (!result.phenotype && (!result.carriers || result.carriers.length === 0) && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {result.phenotype && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                  </div>
                )}
                {result.carriers && result.carriers.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton(breakdown, (result.carriers || []).join(', '))}
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.clickVisual')}</p>
        </div>

        {showRussianDwarfBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.builderTitle')}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRussianDwarfMode(russianDwarfMode === 'visual' ? 'manual' : 'visual')}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {russianDwarfMode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRussianDwarfBuilderModal(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {t('animalForm.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleRussianDwarfSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {russianDwarfMode === 'visual' ? (
                  <div className="space-y-6">

                    {/* Phenotype preview */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                      {(() => {
                        const russianDwarfCode = buildRussianDwarfGeneticCode(russianDwarfGenotype);
                        const result = russianDwarfCode ? matchRussianDwarfHamsterPhenotype(russianDwarfGenotype) : null;
                        return (
                          <>
                            {result?.phenotype && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                                <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                              <div className="font-mono text-base text-blue-800 dark:text-blue-200">{russianDwarfCode || t('animalForm.appearance.genetics.selectGenesBelow')}</div>
                            </div>
                            {result?.carriers && result.carriers.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <PossibleHetsEditor
                      possibleHets={russianDwarfPossibleHets}
                      lociList={RUSSIAN_DWARF_HAMSTER_POSSIBLE_HET_LOCI}
                      title={t('animalForm.appearance.genetics.possibleCarriedGenes')}
                      onAdd={() => addPossibleHetEntry(setRussianDwarfPossibleHets, RUSSIAN_DWARF_HAMSTER_POSSIBLE_HET_LOCI)}
                      onChange={(index, field, val) => changePossibleHetEntry(setRussianDwarfPossibleHets, index, field, val)}
                      onRemove={(index) => removePossibleHetEntry(setRussianDwarfPossibleHets, index)}
                    />

                    {/* Gene groups */}
                    {RUSSIAN_DWARF_GENE_GROUPS.map(group => (
                      <div key={group.label}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{localizedGeneGroupLabel(group.label)}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.loci.map(locus => (
                            <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                              <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                                {RUSSIAN_DWARF_HAMSTER_GENE_LOCI[locus].name} ({locus})
                              </label>
                              {RUSSIAN_DWARF_HAMSTER_GENE_LOCI[locus].description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">
                                  {translateGeneText(RUSSIAN_DWARF_HAMSTER_GENE_LOCI[locus].description)}
                                </p>
                              )}
                              <select
                                value={russianDwarfGenotype[locus] || ''}
                                onChange={(e) => handleRussianDwarfGeneChange(locus, e.target.value)}
                                className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                              >
                                <option value="">•</option>
                                {RUSSIAN_DWARF_HAMSTER_GENE_LOCI[locus].combinations.map(combo => (
                                  <option key={combo} value={combo}>{combo}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.genetics.manualEntry')}</label>
                      <textarea
                        value={buildRussianDwarfGeneticCode(russianDwarfGenotype)}
                        onChange={handleRussianDwarfManualChange}
                        placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'a/a d/d Ma/ma' })}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                        rows="4"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">a/a d/d Ma/ma</code>
                          <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // For Roborovski Dwarf Hamster: full visual builder (mirrors Russian Dwarf Hamster)
  if (species === 'Roborovski Dwarf Hamster') {
    const ROBOROVSKI_DWARF_GENE_GROUPS = [
      { label: 'Color Genes',    loci: ['d', 'b'] },
      { label: 'Marking Genes',  loci: ['h', 'wf', 's', 'ds'] },
    ];

    const handleRoborovskiDwarfGeneChange = (locus, combination) => {
      setRoborovskiDwarfGenotype(prev => ({ ...prev, [locus]: combination }));
    };

    const handleRoborovskiDwarfSave = () => {
      onChange(buildRoborovskiDwarfGeneticCode(roborovskiDwarfGenotype));
      if (onPossibleHetsChange) onPossibleHetsChange(roborovskiDwarfPossibleHets);
      setShowRoborovskiDwarfBuilderModal(false);
    };

    const handleRoborovskiDwarfManualChange = (e) => {
      setRoborovskiDwarfGenotype(parseRoborovskiDwarfGeneticCode(e.target.value));
    };

    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.genetics.geneticCode')}</label>
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <button
              type="button"
              onClick={() => setShowRoborovskiDwarfBuilderModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
            >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
          </div>
          {value && (() => {
            const result = matchRoborovskiDwarfHamsterPhenotype(parseRoborovskiDwarfGeneticCode(value));
            const breakdown = result.breakdown || {};
            const hetNotes = roborovskiDwarfPossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => ROBOROVSKI_DWARF_HAMSTER_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus);
            if (!result.phenotype && (!result.carriers || result.carriers.length === 0) && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {result.phenotype && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                  </div>
                )}
                {result.carriers && result.carriers.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton(breakdown, (result.carriers || []).join(', '))}
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.clickVisual')}</p>
        </div>

        {showRoborovskiDwarfBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.builderTitle')}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRoborovskiDwarfMode(roborovskiDwarfMode === 'visual' ? 'manual' : 'visual')}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {roborovskiDwarfMode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRoborovskiDwarfBuilderModal(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {t('animalForm.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleRoborovskiDwarfSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {roborovskiDwarfMode === 'visual' ? (
                  <div className="space-y-6">

                    {/* Phenotype preview */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                      {(() => {
                        const roborovskiDwarfCode = buildRoborovskiDwarfGeneticCode(roborovskiDwarfGenotype);
                        const result = roborovskiDwarfCode ? matchRoborovskiDwarfHamsterPhenotype(roborovskiDwarfGenotype) : null;
                        return (
                          <>
                            {result?.phenotype && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                                <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                              <div className="font-mono text-base text-blue-800 dark:text-blue-200">{roborovskiDwarfCode || t('animalForm.appearance.genetics.selectGenesBelow')}</div>
                            </div>
                            {result?.carriers && result.carriers.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <PossibleHetsEditor
                      possibleHets={roborovskiDwarfPossibleHets}
                      lociList={ROBOROVSKI_DWARF_HAMSTER_POSSIBLE_HET_LOCI}
                      title={t('animalForm.appearance.genetics.possibleCarriedGenes')}
                      onAdd={() => addPossibleHetEntry(setRoborovskiDwarfPossibleHets, ROBOROVSKI_DWARF_HAMSTER_POSSIBLE_HET_LOCI)}
                      onChange={(index, field, val) => changePossibleHetEntry(setRoborovskiDwarfPossibleHets, index, field, val)}
                      onRemove={(index) => removePossibleHetEntry(setRoborovskiDwarfPossibleHets, index)}
                    />

                    {/* Gene groups */}
                    {ROBOROVSKI_DWARF_GENE_GROUPS.map(group => (
                      <div key={group.label}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{localizedGeneGroupLabel(group.label)}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.loci.map(locus => (
                            <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                              <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                                {ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI[locus].name} ({locus})
                              </label>
                              {ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI[locus].description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">
                                  {translateGeneText(ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI[locus].description)}
                                </p>
                              )}
                              <select
                                value={roborovskiDwarfGenotype[locus] || ''}
                                onChange={(e) => handleRoborovskiDwarfGeneChange(locus, e.target.value)}
                                className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                              >
                                <option value="">•</option>
                                {ROBOROVSKI_DWARF_HAMSTER_GENE_LOCI[locus].combinations.map(combo => (
                                  <option key={combo} value={combo}>{combo}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.genetics.manualEntry')}</label>
                      <textarea
                        value={buildRoborovskiDwarfGeneticCode(roborovskiDwarfGenotype)}
                        onChange={handleRoborovskiDwarfManualChange}
                        placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'd/d b/b Ds/ds' })}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                        rows="4"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">d/d b/b Ds/ds</code>
                          <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // For Chinese Dwarf Hamster: full visual builder (mirrors Russian Dwarf Hamster)
  if (species === 'Chinese Dwarf Hamster') {
    const CHINESE_DWARF_GENE_GROUPS = [
      { label: 'Color Genes',    loci: ['d'] },
      { label: 'Marking Genes',  loci: ['ds'] },
    ];

    const handleChineseDwarfGeneChange = (locus, combination) => {
      setChineseDwarfGenotype(prev => ({ ...prev, [locus]: combination }));
    };

    const handleChineseDwarfSave = () => {
      onChange(buildChineseDwarfGeneticCode(chineseDwarfGenotype));
      if (onPossibleHetsChange) onPossibleHetsChange(chineseDwarfPossibleHets);
      setShowChineseDwarfBuilderModal(false);
    };

    const handleChineseDwarfManualChange = (e) => {
      setChineseDwarfGenotype(parseChineseDwarfGeneticCode(e.target.value));
    };

    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.genetics.geneticCode')}</label>
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <button
              type="button"
              onClick={() => setShowChineseDwarfBuilderModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
            >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
          </div>
          {value && (() => {
            const result = matchChineseDwarfHamsterPhenotype(parseChineseDwarfGeneticCode(value));
            const breakdown = result.breakdown || {};
            const hetNotes = chineseDwarfPossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => CHINESE_DWARF_HAMSTER_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus);
            if (!result.phenotype && (!result.carriers || result.carriers.length === 0) && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {result.phenotype && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                  </div>
                )}
                {result.carriers && result.carriers.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton(breakdown, (result.carriers || []).join(', '))}
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.clickVisual')}</p>
        </div>

        {showChineseDwarfBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.builderTitle')}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setChineseDwarfMode(chineseDwarfMode === 'visual' ? 'manual' : 'visual')}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {chineseDwarfMode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChineseDwarfBuilderModal(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {t('animalForm.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleChineseDwarfSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {chineseDwarfMode === 'visual' ? (
                  <div className="space-y-6">

                    {/* Phenotype preview */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                      {(() => {
                        const chineseDwarfCode = buildChineseDwarfGeneticCode(chineseDwarfGenotype);
                        const result = chineseDwarfCode ? matchChineseDwarfHamsterPhenotype(chineseDwarfGenotype) : null;
                        return (
                          <>
                            {result?.phenotype && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                                <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{result.phenotype}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                              <div className="font-mono text-base text-blue-800 dark:text-blue-200">{chineseDwarfCode || t('animalForm.appearance.genetics.selectGenesBelow')}</div>
                            </div>
                            {result?.carriers && result.carriers.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    <PossibleHetsEditor
                      possibleHets={chineseDwarfPossibleHets}
                      lociList={CHINESE_DWARF_HAMSTER_POSSIBLE_HET_LOCI}
                      title={t('animalForm.appearance.genetics.possibleCarriedGenes')}
                      onAdd={() => addPossibleHetEntry(setChineseDwarfPossibleHets, CHINESE_DWARF_HAMSTER_POSSIBLE_HET_LOCI)}
                      onChange={(index, field, val) => changePossibleHetEntry(setChineseDwarfPossibleHets, index, field, val)}
                      onRemove={(index) => removePossibleHetEntry(setChineseDwarfPossibleHets, index)}
                    />

                    {/* Gene groups */}
                    {CHINESE_DWARF_GENE_GROUPS.map(group => (
                      <div key={group.label}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{localizedGeneGroupLabel(group.label)}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.loci.map(locus => (
                            <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                              <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                                {CHINESE_DWARF_HAMSTER_GENE_LOCI[locus].name} ({locus})
                              </label>
                              {CHINESE_DWARF_HAMSTER_GENE_LOCI[locus].description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">
                                  {translateGeneText(CHINESE_DWARF_HAMSTER_GENE_LOCI[locus].description)}
                                </p>
                              )}
                              <select
                                value={chineseDwarfGenotype[locus] || ''}
                                onChange={(e) => handleChineseDwarfGeneChange(locus, e.target.value)}
                                className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                              >
                                <option value="">•</option>
                                {CHINESE_DWARF_HAMSTER_GENE_LOCI[locus].combinations.map(combo => (
                                  <option key={combo} value={combo}>{combo}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.genetics.manualEntry')}</label>
                      <textarea
                        value={buildChineseDwarfGeneticCode(chineseDwarfGenotype)}
                        onChange={handleChineseDwarfManualChange}
                        placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'd/d Ds/ds' })}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                        rows="4"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">d/d Ds/ds</code>
                          <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // For Ball Python: full visual builder (mirrors Russian Dwarf Hamster)
  if (species === 'Ball Python') {
    const BALL_PYTHON_GENE_GROUPS = [
      { label: 'Cinnamon / Black Pastel (multi-allelic)', loci: ['cinBp'] },
      { label: 'Incomplete Dominant Genes',                loci: ['pas', 'en', 'fi', 'cho', 'van', 'pin', 'puz', 'wom', 'sab', 'od', 'ban', 'cg', 'yb', 'grv', 'spc', 'ob', 'rus', 'spe', 'mys', 'chn', 'hon', 'bam', 'sch', 'spn', 'asp', 'jol', 'lor', 'raz', 'bon', 'huf', 'cyp', 'gra', 'jav', 'bld', 'dsc', 'bh', 'spk', 'jag', 'dot', 'bng', 'gob', 'grm', 'jed', 'blt', 'crm', 'gnx', 'orb', 'pxl', 'qke', 'sat', 'hur', 'cpr', 'fsn', 'ksm', 'rpr', 'trj', 'wke', 'zwd', 'mar', 'pch', 'rvn', 'vdo', 'mos', 'rhd', 'stk', 'tar', 'mck', 'nny', 'lmb', 'cha'] },
      { label: 'Dominant Genes',                            loci: ['sp', 'cal', 'dst', 'krg', 'ahi', 'web', 'acd', 'caf', 'nov', 'bad', 'bgo', 'blz', 'nya', 'stc', 'sgr', 'rgn', 'stg'] },
      { label: 'BEL Complex (Lesser/Mojave/Butter/Phantom/Daddy)', loci: ['les', 'moj', 'but', 'pha', 'dad'] },
      { label: 'Albino / Candy (multi-allelic)',            loci: ['albCdy'] },
      { label: 'Lace / GHI (multi-allelic)',                 loci: ['lacGhi'] },
      { label: 'Recessive Genes',                            loci: ['pi', 'cl', 'gs', 'ax', 'hy', 'cml', 'dg', 'sun', 'rax', 'tof', 'lav', 'ult', 'leo', 'cry', 'mig', 'vnt', 'zbr', 'shr', 'rbw', 'snt', 'spd', 'pnt'] },
    ];

    const handleBallPythonGeneChange = (locus, combination) => {
      setBallPythonGenotype(prev => ({ ...prev, [locus]: combination }));
    };

    const handleBallPythonSave = () => {
      onChange(buildBallPythonGeneticCode(ballPythonGenotype));
      if (onPossibleHetsChange) onPossibleHetsChange(ballPythonPossibleHets);
      setShowBallPythonBuilderModal(false);
    };

    const handleBallPythonManualChange = (e) => {
      setBallPythonGenotype(parseBallPythonGeneticCode(e.target.value));
    };

    const handleAddPossibleHet = () => {
      const firstLocus = BALL_PYTHON_POSSIBLE_HET_LOCI[0]?.locus;
      if (!firstLocus) return;
      setBallPythonPossibleHets(prev => [...prev, { locus: firstLocus, percent: 50 }]);
    };

    const handlePossibleHetChange = (index, field, val) => {
      setBallPythonPossibleHets(prev => prev.map((entry, i) => (
        i === index ? { ...entry, [field]: field === 'percent' ? Number(val) : val } : entry
      )));
    };

    const handleRemovePossibleHet = (index) => {
      setBallPythonPossibleHets(prev => prev.filter((_, i) => i !== index));
    };

    return (
      <>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">{t('animalForm.appearance.genetics.geneticCode')}</label>
          <div className="flex gap-2">
            <div className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-gray-50 dark:bg-dark-surface text-gray-900 dark:text-dark-text font-mono text-sm min-h-[42px] flex items-center">
              {value || <span className="text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.notSet')}</span>}
            </div>
            <button
              type="button"
              onClick={() => setShowBallPythonBuilderModal(true)}
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded font-medium transition whitespace-nowrap"
            >
              {value ? t('animalForm.appearance.genetics.editGenes') : t('animalForm.appearance.genetics.add')}
            </button>
          </div>
          {value && (() => {
            const result = matchBallPythonPhenotype(parseBallPythonGeneticCode(value));
            const hetNotes = ballPythonPossibleHets
              .filter(h => h && h.locus && h.percent)
              .map(h => `${h.percent}% Het. ${BALL_PYTHON_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus}`);
            const displayName = result.phenotype && result.phenotype !== 'Normal' ? result.phenotype : null;
            if (!displayName && hetNotes.length === 0) return null;
            return (
              <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-3 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-1">
                {displayName && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                    <div className="text-base font-semibold text-blue-800 dark:text-blue-200">{displayName}</div>
                  </div>
                )}
                {hetNotes.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.possibleCarriedGenes')}:</div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">{hetNotes.join(', ')}</div>
                  </div>
                )}
                {renderSeedAppearanceButton({ color: displayName || '' }, hetNotes.join(', '))}
              </div>
            );
          })()}
          <p className="text-xs text-gray-500 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.clickVisual')}</p>
        </div>

        {showBallPythonBuilderModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">

              {/* Header */}
              <div className="flex justify-between items-center border-b dark:border-dark-border p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.builderTitle')}</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBallPythonMode(ballPythonMode === 'visual' ? 'manual' : 'visual')}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {ballPythonMode === 'visual' ? t('animalForm.appearance.genetics.switchToManual') : t('animalForm.appearance.genetics.switchToVisual')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBallPythonBuilderModal(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-dark-surface hover:bg-gray-300 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded-lg transition"
                  >
                    {t('animalForm.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleBallPythonSave}
                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-lg font-semibold transition"
                  >
                    {t('animalForm.appearance.genetics.saveGenetics')}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {ballPythonMode === 'visual' ? (
                  <div className="space-y-6">

                    {/* Phenotype preview */}
                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded-lg border border-blue-200 dark:border-dark-info-blue/60 space-y-2">
                      {(() => {
                        const ballPythonCode = buildBallPythonGeneticCode(ballPythonGenotype);
                        const result = ballPythonCode ? matchBallPythonPhenotype(ballPythonGenotype) : null;
                        const hetNotes = ballPythonPossibleHets
                          .filter(h => h && h.locus && h.percent)
                          .map(h => `${h.percent}% Het. ${BALL_PYTHON_POSSIBLE_HET_LOCI.find(l => l.locus === h.locus)?.name || h.locus}`);
                        const displayName = [result?.phenotype && result.phenotype !== 'Normal' ? result.phenotype : null, ...hetNotes].filter(Boolean).join(' ') || (hetNotes.length ? hetNotes.join(' ') : null);
                        return (
                          <>
                            {displayName && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.phenotype')}:</div>
                                <div className={`text-base font-semibold ${isLethalLabel(displayName) ? 'text-red-600' : 'text-blue-800 dark:text-blue-200'}`}>{displayName}</div>
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.genotype')}:</div>
                              <div className="font-mono text-base text-blue-800 dark:text-blue-200">{ballPythonCode || t('animalForm.appearance.genetics.selectGenesBelow')}</div>
                            </div>
                            {result?.carriers && result.carriers.length > 0 && (
                              <div>
                                <div className="text-sm font-medium text-blue-900 dark:text-blue-300">{t('animalForm.appearance.genetics.carriedGenes')}:</div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">{result.carriers.map(translateGeneText).join(', ')}</div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    {/* Possible Hets (unconfirmed/probability-based carrier notes) */}
                    <div className="bg-white dark:bg-dark-surface p-4 rounded border border-gray-200 dark:border-dark-border">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{t('animalForm.appearance.genetics.possibleHets')}</h3>
                        <button
                          type="button"
                          onClick={handleAddPossibleHet}
                          className="px-3 py-1 text-sm bg-gray-100 dark:bg-dark-card-bg hover:bg-gray-200 dark:hover:bg-dark-surface-hover text-gray-800 dark:text-dark-text rounded transition"
                        >
                          + {t('animalForm.appearance.genetics.add')}
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-3">
                        {t('animalForm.appearance.genetics.possibleHetsBallPythonDescription')}
                      </p>
                      {ballPythonPossibleHets.length === 0 ? (
                        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalForm.appearance.genetics.noneAdded')}</p>
                      ) : (
                        <div className="space-y-2">
                          {ballPythonPossibleHets.map((entry, index) => (
                            <div key={index} className="flex gap-2 items-center">
                              <select
                                value={entry.locus}
                                onChange={(e) => handlePossibleHetChange(index, 'locus', e.target.value)}
                                className="flex-1 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent"
                              >
                                {BALL_PYTHON_POSSIBLE_HET_LOCI.map(({ locus, name }) => (
                                  <option key={locus} value={locus}>{name}</option>
                                ))}
                              </select>
                              <select
                                value={entry.percent}
                                onChange={(e) => handlePossibleHetChange(index, 'percent', e.target.value)}
                                className="w-28 p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent"
                              >
                                {[100, 66, 50, 25].map(p => (
                                  <option key={p} value={p}>{p}%</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => handleRemovePossibleHet(index)}
                                className="px-2 py-1 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition"
                              >
                                {t('animalForm.appearance.genetics.remove')}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Gene groups */}
                    {BALL_PYTHON_GENE_GROUPS.map(group => (
                      <div key={group.label}>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text mb-3">{localizedGeneGroupLabel(group.label)}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.loci.map(locus => (
                            <div key={locus} className="bg-white dark:bg-dark-surface p-3 rounded border border-gray-200 dark:border-dark-border h-48 flex flex-col">
                              <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text-secondary mb-1">
                                {BALL_PYTHON_GENE_LOCI[locus].name} ({locus})
                              </label>
                              {BALL_PYTHON_GENE_LOCI[locus].description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text-muted mb-2 leading-snug flex-1 overflow-hidden">
                                  {translateGeneText(BALL_PYTHON_GENE_LOCI[locus].description)}
                                </p>
                              )}
                              <select
                                value={ballPythonGenotype[locus] || ''}
                                onChange={(e) => handleBallPythonGeneChange(locus, e.target.value)}
                                className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent mt-auto"
                              >
                                <option value="">•</option>
                                {BALL_PYTHON_GENE_LOCI[locus].combinations.map(combo => (
                                  <option key={combo} value={combo}>{getBallPythonComboLabel(locus, combo)}</option>
                                ))}
                              </select>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="bg-blue-50 dark:bg-dark-info-blue/20 p-4 rounded text-sm text-blue-800 dark:text-blue-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>{t('animalForm.appearance.genetics.tip')}:</strong> {t('animalForm.appearance.genetics.selectGenotypeTip')} {t('animalForm.appearance.genetics.generatedTip')}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary mb-2">{t('animalForm.appearance.genetics.manualEntry')}</label>
                      <textarea
                        value={buildBallPythonGeneticCode(ballPythonGenotype)}
                        onChange={handleBallPythonManualChange}
                        placeholder={t('animalForm.appearance.genetics.exampleCode', { code: 'Pas/pas Sp/sp pi/pi' })}
                        className="w-full p-3 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-accent focus:border-accent font-mono text-sm"
                        rows="4"
                      />
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded text-sm text-amber-800 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <Info size={18} className="flex-shrink-0 mt-0.5" />
                        <div>
                          {t('animalForm.appearance.genetics.manualFormat', { code: '' })}<code className="bg-white dark:bg-dark-card-bg px-1 rounded">Pas/pas Sp/sp pi/pi</code>
                          <br />{t('animalForm.appearance.genetics.manualVisualHint')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (Object.prototype.hasOwnProperty.call(LOCI_BUILDERS, species)) {
    return (
      <LociGeneBuilder
        key={species}
        config={LOCI_BUILDERS[species]}
        value={value}
        onChange={onChange}
        possibleHets={possibleHets}
        onPossibleHetsChange={onPossibleHetsChange}
        renderSeedButton={renderSeedAppearanceButton}
      />
    );
  }

  // For other species: simple manual entry + community button
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-dark-text-secondary">
        {t('animalForm.appearance.genetics.geneticCode')}
      </label>
      
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('animalForm.appearance.genetics.customCodePlaceholder', { code: 'A/A B/b C/C' })}
        className="w-full p-2 border border-gray-300 dark:border-dark-text-muted rounded bg-white dark:bg-dark-card-bg text-gray-900 dark:text-dark-text focus:ring-primary focus:border-primary font-mono text-sm"
      />
      
      <div className="bg-purple-50 dark:bg-dark-accent-purple-bg p-3 rounded text-xs text-purple-800 dark:text-dark-accent-purple">
        <div className="flex items-start gap-2">
          <HelpCircle size={16} className="flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-medium mb-1">
              {t('animalForm.appearance.genetics.communityUnavailable')}
            </div>
            <div className="mb-2">
              {t('animalForm.appearance.genetics.communityMessage')}
            </div>
            <button
              type="button"
              onClick={onOpenCommunityForm}
              className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-medium transition"
            >
              {t('animalForm.appearance.genetics.submitGeneticsInfo')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneticCodeBuilder;
