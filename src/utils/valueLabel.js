import i18n from '../i18n';

// Fixed form options (sex, status, delivery method, ownership type ...) are stored in English.
// This only translates what is shown; free text that is not a known option is returned unchanged.
const KEYS = {
    Male: 'animalList.male', Female: 'animalList.female', Intersex: 'animalList.intersex', Mixed: 'animalList.mixed',
    Unknown: 'animalList.unknown',
    Pet: 'animalList.pet', Growout: 'animalList.growout', Breeder: 'animalList.breeder', Available: 'animalList.available',
    Booked: 'animalList.booked', Retired: 'animalList.retired', Deceased: 'animalList.deceased', Culled: 'animalList.culled',
    Rehomed: 'animalList.rehomed',
    Newborn: 'animalForm.appearance.lifeStages.newborn', Juvenile: 'animalForm.appearance.lifeStages.juvenile',
    'Sub-adult': 'animalForm.appearance.lifeStages.subAdult', Adult: 'animalForm.appearance.lifeStages.adult',
    Senior: 'animalForm.appearance.lifeStages.senior',
    Natural: 'animals.form.natural', Assisted: 'animals.form.assisted', AI: 'animals.form.ai',
    'AI (Artificial Insemination)': 'animals.form.aiArtificialInsemination', 'Artificial Incubation': 'animals.form.artificialIncubation',
    'Embryo Transfer': 'animals.form.embryoTransfer', 'In Vitro': 'animals.form.inVitro',
    Successful: 'animals.form.successful', Unsuccessful: 'animals.form.unsuccessful', Partial: 'animals.form.partial',
    Failed: 'animals.form.failed', Pending: 'animals.form.pending', None: 'animals.form.none', Other: 'animals.form.other',
    Fertile: 'animals.form.fertile', Subfertile: 'animals.form.subfertile', Infertile: 'animals.form.infertile',
    'Spayed (Female)': 'animals.form.spayedFemale', 'Neutered (Male)': 'animals.form.neuteredMale', Castrated: 'animals.form.castrated',
    'Not Applicable': 'animals.form.notApplicable', 'In Cycle': 'animals.form.inCycle', Resting: 'animals.form.resting',
    'Pet Owner': 'animals.form.petOwner', Sanctuary: 'animals.form.sanctuary', Foster: 'animals.form.foster',
    'Show Home': 'animals.form.showHome', Research: 'animals.form.research',
    Negative: 'animalForm.health.otherInformation.heartwormStatuses.negative',
    Positive: 'animalForm.health.otherInformation.heartwormStatuses.positive',
    'On Prevention': 'animalForm.health.otherInformation.heartwormStatuses.onPrevention',
    Low: 'animalForm.behavior.preyDriveOptions.low', Moderate: 'animalForm.behavior.preyDriveOptions.moderate',
    High: 'animalForm.behavior.preyDriveOptions.high', 'Very High': 'animalForm.behavior.preyDriveOptions.veryHigh',
    Critical: 'animalForm.behavior.escapeRiskOptions.critical',
    Mild: 'animalForm.behavior.foodAggressionOptions.mild', Severe: 'animalForm.behavior.foodAggressionOptions.severe',
    'Very Slow': 'animalForm.behavior.eatingSpeedOptions.verySlow', Slow: 'animalForm.behavior.eatingSpeedOptions.slow',
    Normal: 'animalForm.behavior.eatingSpeedOptions.normal', Fast: 'animalForm.behavior.eatingSpeedOptions.fast',
    'Very Fast': 'animalForm.behavior.eatingSpeedOptions.veryFast',
    Solitary: 'animalForm.behavior.attachmentOptions.solitary', 'Pair Bonded': 'animalForm.behavior.attachmentOptions.pairBonded',
    'Group Bonded': 'animalForm.behavior.attachmentOptions.groupBonded', 'Handler Bonded': 'animalForm.behavior.attachmentOptions.handlerBonded',
    'Multi-individual': 'animalForm.behavior.attachmentOptions.multiIndividual',
    'Mildly Sensitive': 'animalForm.behavior.sensitivityOptions.mildlySensitive',
    'Highly Sensitive': 'animalForm.behavior.sensitivityOptions.highlySensitive',
    'Prefers Dim': 'animalForm.behavior.sensitivityOptions.prefersDim',
    Good: 'litters.opt.condition.good', Okay: 'litters.opt.condition.okay', Poor: 'litters.opt.condition.poor',
    Completed: 'audit.values.completed', Skipped: 'audit.values.skipped',
};

export const valueLabel = (value) =>
    typeof value === 'string' && Object.prototype.hasOwnProperty.call(KEYS, value) ? i18n.t(KEYS[value], { defaultValue: value }) : value;
