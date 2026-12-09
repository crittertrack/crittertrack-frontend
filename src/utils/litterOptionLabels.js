import i18n from '../i18n';

// Litter form option values (Natural, AI, C-Section, All lost ...) are stored in the database in English,
// so they stay as they are. Only the text shown to the user is translated here.
//   litters.opt.<group>.<camelCaseOfValue>        normal wording
//   litters.opt.<group>.<camelCaseOfValue>Egg     egg-laying wording (used first for egg-laying species)
// Falls back to the English value, so an option without a translation can never show blank.
const slug = (value) => String(value)
    .split(/[^A-Za-z0-9]+/).filter(Boolean)
    .map((word, i) => (i === 0 ? word.charAt(0).toLowerCase() + word.slice(1) : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('');

export const optionLabel = (group, value, eggLaying = false) => {
    if (value === null || value === undefined || value === '') return value;
    const base = `litters.opt.${group}.${slug(value)}`;
    return i18n.t(eggLaying ? [`${base}Egg`, base] : [base], { defaultValue: String(value) });
};

// { value, label } list for a <Select>, keeping the stored value untouched.
export const optionList = (group, values, eggLaying = false) =>
    values.map((value) => ({ value, label: optionLabel(group, value, eggLaying) }));
