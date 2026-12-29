// Genetic trait names are calculated and stored in English; only the displayed label is translated.
// Traits without a translation are shown in English.
const toTraitKey = (trait) =>
  String(trait).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');

export const getTraitLabel = (t, trait) =>
  t(`genetics.trait.${toTraitKey(trait)}`, { defaultValue: trait });
