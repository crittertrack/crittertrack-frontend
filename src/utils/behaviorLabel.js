// Temperament, handling, activity and confidence are stored as the English form option
// (e.g. "Easy to handle"). Known options reuse the form's translations; other text is shown as entered.
const toOptionKey = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)/g, (match, char) => char.toUpperCase());

export const getBehaviorLabel = (t, value) => {
  if (typeof value !== 'string' || !/^[A-Za-z][A-Za-z ]*$/.test(value.trim())) return value;

  return t(`animalFormOptions.${toOptionKey(value)}`, { defaultValue: value });
};
