import i18n from '../i18n';
// Validation for the Help Center "Suggest values for a species" form. Mirrors the server's rules in
// crittertrack-pedigree/utils/speciesValueSuggestion.js: a species, plus at least one of gestation /
// weaning (whole days, 1..MAX_DAYS). An empty box just means "not provided".
export const MAX_DAYS = 1000;

const blank = (raw) => String(raw ?? '').trim() === '';

const checkDays = (raw, label) => {
    if (blank(raw)) return { provided: false };
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1 || n > MAX_DAYS) {
        return { provided: true, error: i18n.t('audit.species.wholeDays', { label, max: MAX_DAYS }) };
    }
    return { provided: true };
};

/** Returns an error message, or null when the suggestion can be sent. */
export const validateSuggestion = ({ species, gestationDays, weaningDays }) => {
    if (!species) return i18n.t('audit.species.select');
    const g = checkDays(gestationDays, i18n.t('audit.species.gestation'));
    const w = checkDays(weaningDays, i18n.t('audit.species.weaning'));
    if (g.error) return g.error;
    if (w.error) return w.error;
    if (!g.provided && !w.provided) return i18n.t('audit.species.enterEither');
    return null;
};

/** Species options minus those that already have both values (matched by name). */
export const withoutCovered = (speciesOptions = [], coveredNames = []) => {
  if (!coveredNames.length) return speciesOptions;
  const covered = new Set(coveredNames.map((n) => String(n).toLowerCase()));
  return speciesOptions.filter((s) => !covered.has(String(s.name).toLowerCase()));
};

/** The JSON body to send: an empty box becomes null, a filled one a number. */
export const buildSuggestionBody = ({ species, gestationDays, weaningDays }) => ({
    species,
    gestationDays: blank(gestationDays) ? null : Number(gestationDays),
    weaningDays: blank(weaningDays) ? null : Number(weaningDays),
});
