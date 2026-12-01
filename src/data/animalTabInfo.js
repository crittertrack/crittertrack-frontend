// Per-tab InfoButton content shared by the animal edit form (AnimalFormModalV2) and the two
// read-only view modals (AnimalModalV2, ViewAnimalModalV2) keeps their "?" hint text and
// linked tutorial lesson in sync instead of duplicating it three times.
export const ANIMAL_FORM_TAB_INFO = {
    dashboard: { titleKey: 'dashboard', lessonId: 'animal-tab-dashboard' },
    identification: { titleKey: 'identification', lessonId: 'animal-tab-identification' },
    appearance: { titleKey: 'appearance', lessonId: 'animal-tab-appearance' },
    health: { titleKey: 'health', lessonId: 'animal-tab-health' },
    care: { titleKey: 'care', lessonId: 'animal-tab-care' },
    behavior: { titleKey: 'behavior', lessonId: 'animal-tab-behavior' },
    breeding: { titleKey: 'breeding', lessonId: 'animal-tab-breeding' },
    pedigree: { titleKey: 'pedigree', lessonId: 'animal-tab-pedigree' },
    gallery: { titleKey: 'gallery', lessonId: 'animal-tab-gallery' },
    timeline: { titleKey: 'timeline', lessonId: 'animal-tab-timeline' },
    records: { titleKey: 'records', lessonId: 'animal-tab-records' },
    customize: { titleKey: 'customize', lessonId: 'animal-tab-customize' },
};

// The read-only view shares most tab content with the edit form, but Dashboard and Pedigree
// surface extra view-only-only features (Relationship Insights/Offspring/COI, and pedigree
// certificates) documented in their own dedicated lesson instead.
export const ANIMAL_VIEW_TAB_INFO = {
    ...ANIMAL_FORM_TAB_INFO,
    dashboard: { titleKey: 'dashboard', lessonId: 'animal-tab-view-only' },
    pedigree: { titleKey: 'pedigree', lessonId: 'animal-tab-view-only' },
};
