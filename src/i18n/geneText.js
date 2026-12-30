import { moreText } from './index';

// Translates the explanatory gene texts (locus descriptions and phenotype notes), which are in
// more/<language>.js by their exact English text. A text without a translation is shown in English.
export const translateGeneText = (text) => moreText().genes?.[text] ?? text;

// The lethal labels are translated, so recognise them in every app language.
export const isLethalLabel = (label) => /LETH?A|LÉTAL/.test(label || '');
