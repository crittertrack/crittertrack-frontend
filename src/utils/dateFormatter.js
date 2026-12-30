import { getDateLocale } from './dateLocale';
import { differenceInDays } from 'date-fns';
import { formatAgeParts, formatWeeksAndDays } from './ageLabel';
import i18n from '../i18n';
/**
 * Date formatting utility for consistent date display across the application
 * Dates follow the language of the app (see dateLocale.js)
 */

/**
 * Parses a date value as local time to avoid UTC off-by-one errors.
 * Date-only strings (YYYY-MM-DD) are parsed as midnight local time.
 * Full ISO strings and Date objects are handled normally.
 */
export const parseLocalDate = (date) => {
    if (date instanceof Date) return date;
    if (typeof date === 'string') {
        // Match YYYY-MM-DD (no time component) parse as local midnight
        const dateOnlyMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (dateOnlyMatch) {
            return new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]));
        }
        // Match full ISO strings where time is midnight UTC (e.g. from MongoDB)
        // e.g. 2026-03-24T00:00:00.000Z treat as local date to avoid off-by-one
        const isoMidnightMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})T00:00:00/);
        if (isoMidnightMatch) {
            return new Date(Number(isoMidnightMatch[1]), Number(isoMidnightMatch[2]) - 1, Number(isoMidnightMatch[3]));
        }
    }
    return new Date(date);
};

// A quarantine/treatment period (status + startDate/endDate) is only "active" once its start
// date has arrived and, if set, its end date hasn't passed yet. This is the single source of
// truth for isQuarantine/isInTreatment and for the health status pill/calculation.
export const isStatusPeriodActive = (details) => {
    if (!details || !details.status || details.status === 'None') return false;
    if (!details.startDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = parseLocalDate(details.startDate);
    if (start > today) return false;
    if (details.endDate) {
        const end = parseLocalDate(details.endDate);
        if (end < today) return false;
    }
    return true;
};

export const formatDate = (date) => {
    if (!date) return '';
    
    const d = parseLocalDate(date);
    if (isNaN(d.getTime())) return '';
    
    return new Intl.DateTimeFormat(getDateLocale(), {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(d);
};

export const formatDateShort = (date) => {
    if (!date) return '';
    
    const d = parseLocalDate(date);
    if (isNaN(d.getTime())) return '';
    
    return new Intl.DateTimeFormat(getDateLocale(), {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(d);
};

/**
 * Formats a date string into the user's local date format (e.g., MM/DD/YYYY or DD/MM/YYYY).
 * @param {string | Date | null} date - The date to format.
 * @returns {string} The locally formatted date string, or '•' if invalid.
 */
export const formatLocalDate = (date) => {
    if (!date) return '•';
    const dateObj = parseLocalDate(date);
    return !isNaN(dateObj.getTime()) ? dateObj.toLocaleDateString(getDateLocale()) : '•';
};

// Formats a date/ISO string as a relative time phrase (e.g. "2 hours ago")
export const formatTimeAgo = (dateStr) => {
    if (!dateStr) return '';
    const now = new Date();
    const then = new Date(dateStr);
    if (isNaN(then.getTime())) return '';
    const diffMs = now - then;
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return i18n.t('audit.time.justNow');
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return i18n.t('audit.time.minutes', { n: diffMin });
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return i18n.t('audit.time.hours', { n: diffHr });
    const diffDays = Math.floor(diffHr / 24);
    if (diffDays < 30) return i18n.t('audit.time.days', { n: diffDays });
    const diffMo = Math.floor(diffDays / 30);
    if (diffMo < 12) return i18n.t('audit.time.months', { n: diffMo });
    return i18n.t('audit.time.years', { n: Math.floor(diffMo / 12) });
};

/** Check if date2 is at least `months` calendar months after date1.
 * Accounts for day-of-month: if the month difference is exactly `months`,
 * the animal is at the milestone only if today's day >= birth day. */
const monthsSince = (date1, date2, months = 2) => {
    const yearDiff = date2.getFullYear() - date1.getFullYear();
    const monthDiff = date2.getMonth() - date1.getMonth();
    const totalMonths = yearDiff * 12 + monthDiff;
    if (totalMonths < months) return false;
    if (totalMonths > months) return true;
    // Exactly `months` months passed; check day-of-month
    return date2.getDate() >= date1.getDate();
};

/** Add `months` calendar months to a date, handling month-end edge cases. */
const addMonths = (date, months) => {
    const result = new Date(date);
    const newMonth = result.getMonth() + months;
    result.setMonth(newMonth % 12);
    result.setFullYear(result.getFullYear() + Math.floor(newMonth / 12));
    return result;
};

/**/;

/**
 * Calculates age for breeding purposes where a month is consistently 28 days.
 * @param {string | Date | null} birthDate - The birth date of the animal.
 * @param {string | Date | null} [endDate] - The date to calculate age until (e.g., deceasedDate or today). Defaults to the current date.
 * @returns {string} The formatted age string (e.g., "1y 2m", "3m 4d", "5d"), or '•' if the birth date is invalid.
 */
export const calculateBreedingAge = (birthDate, endDate) => {
    if (!birthDate) return '•';

    const start = new Date(birthDate);
    const end = endDate ? new Date(endDate) : new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return '•';
    }

    const totalDays = Math.abs(differenceInDays(end, start));

    // Check if animal is younger than 2 calendar months
    const isYoungerThan2Months = !monthsSince(start, end, 2);

    if (isYoungerThan2Months) {
        // Display in weeks and remaining days
        // Weeks = groups of exactly 7 days, remaining days = remainder after dividing by 7
        const weeks = Math.floor(totalDays / 7);
        const remainingDays = totalDays % 7;

        return formatWeeksAndDays(weeks, remainingDays);
    }

    // Animal is 2+ calendar months old, display in calendar months and remaining days
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
        months--;
        const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
        days += prevMonth.getDate();
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    return formatAgeParts({ years, months, days });
};

export const litterAge = calculateBreedingAge;

/**
 * Format animal age from birth date into an object.
 * @param {string|Date} birthDate - Animal birth date
 * @returns {object} Object with years, months, label (e.g., { years: 1, months: 2, label: "1y 2m" }), or null.
 */
export const formatAnimalAge = (birthDate) => {
    if (!birthDate) return null;

    const birth = parseLocalDate(birthDate);
    
    const today = new Date();
    
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
        months--;
        const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += prevMonth.getDate();
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    if (years < 0) return null;

    const ageLabel = formatAgeParts({ years, months, days });

    return { years, months, days, label: ageLabel };
};

/**
 * Returns a human-friendly age string from a birth date (e.g. "1y 2m 10d", "3m 5d", "9d").
 * @param {string|Date} birthDate - The birth date.
 * @returns {string|null} The formatted age string, or null if invalid.
 */
export const calculateAgeDetailed = (birthDate) => {
    if (!birthDate) return null;
    const born = new Date(birthDate);
    const now = new Date();
    if (isNaN(born.getTime()) || born > now) return null;
    let years = now.getFullYear() - born.getFullYear();
    let months = now.getMonth() - born.getMonth();
    let days = now.getDate() - born.getDate();
    if (days < 0) {
        months--;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
    }
    if (months < 0) {
        years--;
        months += 12;
    }
    return formatAgeParts({ years, months, days });
};
