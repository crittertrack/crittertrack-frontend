// Breeding project values are stored in English on the animals; only their labels are translated.
const PROJECT_LABEL_KEYS = {
  All: 'homePages.availableForReservation.filterAll',
  Merle: 'homePages.breedingLines.merle.title',
  'Red & Rosette': 'homePages.breedingLines.redRosette.title',
};

export const getProjectLabel = (t, project) =>
  PROJECT_LABEL_KEYS[project] ? t(PROJECT_LABEL_KEYS[project]) : project;
