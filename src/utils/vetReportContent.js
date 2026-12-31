import i18n from '../i18n';
import { isAgeUnknown } from './constants';
import { formatDate, parseLocalDate } from './dateFormatter';
import { getDateLocale } from './dateLocale';
import { formatAgeParts } from './ageLabel';
import { getLocalizedSpeciesName } from './speciesUtils';
import { valueLabel } from './valueLabel';
import { remapLegacyHealthStatus } from './medicalStatus';

// What goes into the health overview for the vet. Only facts from the animal's record; nothing is interpreted.

const tt = (key, options) => i18n.t(`vetReport.${key}`, options);
const field = (name) => i18n.t(`changeLog.fields.${name}`);
const text = (value) => String(value ?? '').trim();

export const parseRecords = (value) => {
    let list = value;
    if (typeof value === 'string') {
        try { list = JSON.parse(value); } catch { return []; }
    }
    return Array.isArray(list) ? list.filter((item) => item && typeof item === 'object') : [];
};

const newestFirst = (list, key = 'date') => [...list].sort((a, b) => new Date(b[key] || 0) - new Date(a[key] || 0));

export const everyLabel = (value, unit) => (value && unit
    ? i18n.t('careSheetDoc.every', { value, unit: i18n.t(`careSheetDoc.units.${String(unit).toLowerCase()}`, { defaultValue: unit }) })
    : '');

const isStopped = (record) => {
    if (['inactive', 'stopped', 'complete', 'completed'].includes(text(record.status).toLowerCase())) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return !!record.stopDate && new Date(record.stopDate) < today;
};

// One record: { date, title, details }.
const NAME_KEYS = ['name', 'medication', 'treatment', 'condition', 'allergen', 'procedure', 'testName', 'reason'];
const toRow = (record, date = record.date) => {
    const nameKey = NAME_KEYS.find((key) => text(record[key]));
    const details = [
        text(record.result), record.severity && valueLabel(record.severity), text(record.reaction),
        text(record.dose || record.dosage), everyLabel(record.intervalValue, record.intervalUnit) || text(record.frequency),
        nameKey === 'reason' ? '' : text(record.reason), text(record.vetName), text(record.notes),
    ].filter(Boolean);
    return { date: date ? formatDate(date) : '', title: text(record[nameKey]) || tt('noName'), details: details.join(' – ') };
};
const medicationRow = (record) => {
    const row = toRow(record, null);
    const period = [record.startDate && formatDate(record.startDate), record.stopDate && formatDate(record.stopDate)];
    return { ...row, date: period[0] || period[1] ? `${period[0] || '?'} – ${period[1] || tt('now')}` : '' };
};

const weightRecords = (animal) => parseRecords(animal.growthRecords)
    .filter((record) => record.date && Number.isFinite(parseFloat(String(record.weight).replace(',', '.'))))
    .map((record) => ({ ...record, value: parseFloat(String(record.weight).replace(',', '.')) }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

const amount = (value) => value.toLocaleString(getDateLocale(), { maximumFractionDigits: 3 });

// The chart shows every weighing; the list keeps the newest ones and those with a remark.
const WEIGHTS_LISTED = 12;

const ageAt = (birthDate, end) => {
    const from = parseLocalDate(birthDate);
    const to = end ? parseLocalDate(end) : new Date();
    if (!from || !to || Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) return '';
    let months = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();
    if (days < 0) {
        months -= 1;
        days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    }
    return formatAgeParts({ years: Math.floor(months / 12), months: months % 12, days });
};

/** The sections someone can choose from: [{ key, title, count, ... }]. */
export const vetReportSections = (animal) => {
    const unit = animal.measurementUnits?.weight || 'g';
    const weights = weightRecords(animal);
    const listed = [...weights].reverse().filter((record, i) => i < WEIGHTS_LISTED || record.bcs || text(record.notes));
    const medications = parseRecords(animal.medications);
    const list = (key, rows) => ({ key, title: tt(`sections.${key}`), count: rows.length, rows });
    const facts = (key, items) => {
        const filled = items.filter(([, value]) => text(value)).map(([label, value]) => ({ label, value: text(value) }));
        return { key, title: tt(`sections.${key}`), count: filled.length, facts: filled };
    };
    return [
        { key: 'weight', title: tt('sections.weight'), count: weights.length, unit, points: weights.map(({ date, value }) => ({ date, value })),
            note: listed.length < weights.length ? tt('weightsListed', { total: weights.length, shown: WEIGHTS_LISTED }) : '',
            rows: listed.map(({ date, value, bcs, notes }) => ({ date: formatDate(date), title: `${amount(value)} ${unit}`, details: [bcs && `${field('bodyConditionScore')}: ${bcs}`, text(notes)].filter(Boolean).join(' – ') })) },
        list('conditions', parseRecords(animal.medicalConditions).map((record) => toRow(record))),
        list('allergies', parseRecords(animal.allergies).map((record) => toRow(record))),
        list('medications', newestFirst(medications.filter((m) => !isStopped(m)), 'startDate').map(medicationRow)),
        list('pastMedications', newestFirst(medications.filter(isStopped), 'startDate').map(medicationRow)),
        list('vaccinations', newestFirst(parseRecords(animal.vaccinations)).map((record) => toRow(record))),
        list('parasites', newestFirst([...parseRecords(animal.dewormingRecords), ...parseRecords(animal.parasiteControl)]).map((record) => toRow(record))),
        list('procedures', newestFirst(parseRecords(animal.medicalProcedures)).map((record) => toRow(record))),
        list('labResults', newestFirst(parseRecords(animal.labResults)).map((record) => toRow(record))),
        list('vetVisits', newestFirst(parseRecords(animal.vetVisits)).map((record) => toRow(record))),
        facts('diet', ['dietType', 'feedingSchedule', 'supplements', 'dietaryRestrictions'].map((name) => [field(name), animal[name]])),
    ];
};

export const buildVetReport = ({ animal, chosen, question = '' }) => {
    const sections = vetReportSections(animal);
    const age = isAgeUnknown(animal) ? '' : ageAt(animal.birthDate, animal.deceasedDate);
    const latest = weightRecords(animal).slice(-1)[0];
    const unit = animal.measurementUnits?.weight || 'g';
    const status = remapLegacyHealthStatus(animal.healthStatusOverride || animal.healthStatus);
    const weight = latest ? `${amount(latest.value)} ${unit} (${formatDate(latest.date)})` : text(animal.weight) && `${text(animal.weight)} ${unit}`;
    const basics = [
        [field('species'), getLocalizedSpeciesName(animal.species)],
        [field('breed'), animal.breed],
        [field('gender'), valueLabel(animal.gender)],
        [field('isNeutered'), animal.isNeutered ? i18n.t('animalDetail.tabs.yes') : ''],
        [field('birthDate'), animal.birthDate ? [formatDate(animal.birthDate), age && `(${age})`].filter(Boolean).join(' ') : ''],
        [field('deceasedDate'), animal.deceasedDate && formatDate(animal.deceasedDate)],
        [field('weight'), weight],
        [tt('healthStatus'), status && i18n.t(`animalDetail.healthStatuses.${status.toLowerCase()}`, { defaultValue: status })],
        [field('isPregnant'), animal.isPregnant ? i18n.t('animalDetail.tabs.yes') : ''],
        [field('isNursing'), animal.isNursing ? i18n.t('animalDetail.tabs.yes') : ''],
        ...['microchipNumber', 'tattooId', 'ringId', 'eartagNumber', 'breederAssignedId'].map((name) => [field(name), animal[name]]),
        [field('primaryVet'), animal.primaryVet],
    ].filter(([, value]) => text(value)).map(([label, value]) => ({ label, value: text(value) }));
    const name = [animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ');
    return {
        title: tt('title'),
        name: animal.id_public ? `${name} (${animal.id_public})` : name,
        made: tt('made', { date: formatDate(new Date()) }),
        question: text(question),
        basics,
        sections: sections.filter(({ key, count }) => chosen.includes(key) && count > 0),
        // Says plainly what was chosen but has no records, so an empty list is not read as "forgotten".
        empty: sections.filter(({ key, count }) => chosen.includes(key) && count === 0).map(({ title }) => title),
        footer: tt('footer'),
        filename: `${(name || 'animal').normalize('NFKD').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'animal'}-${tt('fileSuffix')}.pdf`,
    };
};
