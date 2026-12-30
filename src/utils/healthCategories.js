// Fixed reasons next to the free text of a medical condition and a cause of death, so that they can
// be counted in the breeding line report. The backend has the same keys (utils/healthCategories.js).
export const HEALTH_CATEGORIES = ['tumor', 'respiratory', 'skin', 'teeth', 'digestive', 'heart', 'urinary', 'neurological', 'birth', 'injury', 'oldAge', 'unknown', 'other'];
export const CULL_CATEGORIES = ['character', 'appearance', 'surplus', 'surplusMales', 'otherReason'];

/** The choices for a condition, or for the death of an animal with this status. */
export const categoriesFor = (kind, status) => {
    if (kind === 'condition') return HEALTH_CATEGORIES.filter((c) => c !== 'oldAge');
    return status === 'Culled' ? [...HEALTH_CATEGORIES, ...CULL_CATEGORIES] : HEALTH_CATEGORIES;
};

/** "Tumor: lump near the leg", with whichever of the two there is. */
export const withCategory = (t, category, text) => {
    const label = [...HEALTH_CATEGORIES, ...CULL_CATEGORIES].includes(category) ? t(`healthCategories.${category}`) : '';
    if (!label || !text || label.toLowerCase() === String(text).trim().toLowerCase()) return label || text || '';
    return `${label}: ${text}`;
};

export const MIN_FOR_SHARE = 10;
export const MIN_FOR_CERTAIN = 20;
/** Percentage, or null when there are too few animals to say anything. */
export const shareOf = (count, known) => (known < MIN_FOR_SHARE ? null : (count / known) * 100);
