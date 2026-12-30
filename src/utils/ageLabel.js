import i18n from '../i18n';

const unit = (key, n) => i18n.t(`common.ageUnits.${key}`, { n });

// Short age label in the current language, e.g. "1y 2m 10d" / "1j 2m 10d".
// Leading units that are zero are left out.
export const formatAgeParts = ({ years = 0, months = 0, days = 0 }) => {
    const parts = [];
    if (years > 0) parts.push(unit('years', years));
    if (years > 0 || months > 0) parts.push(unit('months', months));
    parts.push(unit('days', days));
    return parts.join(' ');
};

// Same, but in weeks and days (used for young animals), e.g. "5w 3d".
export const formatWeeksAndDays = (weeks, days) =>
    weeks > 0 ? `${unit('weeks', weeks)} ${unit('days', days)}` : unit('days', days);
