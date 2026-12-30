import i18n from '../i18n';

// The backend stores each logged change as { field, label } with an English label (animalLogger.js and
// enclosureRoutes.js). The field code is used here to show the name in the app language, so older entries
// are translated too. Unknown fields keep their stored label; task names are the user's own text.
const TASK_GROUP = 'Animal Care Task';
const SUFFIXES = [
    [/ Updated$/, 'updated'], [/ Added$/, 'added'], [/ Removed$/, 'removed'],
    [/: Frequency$/, 'frequency'], [/: Completed$/, 'completed'], [/: Skipped$/, 'skipped'],
];

const splitSuffix = (label) => {
    const match = SUFFIXES.find(([pattern]) => pattern.test(label));
    return match ? { base: label.replace(match[0], ''), suffix: match[1] } : { base: label, suffix: null };
};

// i18next uses "." to separate keys, so "quarantineDetails.status" is stored with an underscore.
const fieldName = (section, field, fallback) =>
    i18n.t(`changeLog.${section}.${String(field).replace(/\./g, '_')}`, { defaultValue: fallback });

export const changeLogLabel = ({ field, label } = {}) => {
    const { base, suffix } = splitSuffix(String(label || field || ''));
    let name;
    if (field === TASK_GROUP) name = base === TASK_GROUP ? fieldName('fields', 'animalCareTask', base) : base;
    else name = field ? fieldName('fields', field, base) : base;
    return suffix ? i18n.t(`changeLog.suffix.${suffix}`, { field: name }) : name;
};

export const enclosureChangeLabel = ({ field, label } = {}) =>
    field ? fieldName('enclosure', field, label || field) : label;
