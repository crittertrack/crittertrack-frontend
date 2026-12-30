import { getDateLocale } from './dateLocale';
import i18n from '../i18n';
import { getLocalizedSpeciesName } from './speciesUtils';

const tt = (key, options) => i18n.t(`careSheetDoc.${key}`, options);
const unitLabel = (unit) => (unit ? i18n.t(`careSheetDoc.units.${String(unit).toLowerCase()}`, { defaultValue: String(unit) }) : '');

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
})[character]);

const parseRecords = (value) => {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value !== 'string') return [];
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch (error) {
        console.warn('Unable to parse care sheet record list:', error);
        return [];
    }
};

const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString(getDateLocale());
};

const makeSection = (title, items) => ({
    title,
    items: items.filter(([, value]) => value !== null && value !== undefined && value !== ''),
});

const medicationLabel = (record) => {
    const name = record.name || record.medication;
    if (!name) return '';
    const details = [
        record.dose || record.dosage,
        record.intervalValue && record.intervalUnit
            ? tt('every', { value: record.intervalValue, unit: unitLabel(record.intervalUnit) })
            : record.frequency,
        record.reason,
        record.notes,
        record.stopDate ? tt('through', { date: formatDate(record.stopDate) }) : '',
    ].filter(Boolean);
    return [name, ...details].join(' — ');
};

const activeMedications = (animal) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return parseRecords(animal.medications).filter(record => {
        if (['inactive', 'stopped', 'complete', 'completed'].includes(String(record.status || '').toLowerCase())) return false;
        if (!record.stopDate) return true;
        const stopDate = new Date(record.stopDate);
        return Number.isNaN(stopDate.getTime()) || stopDate >= today;
    });
};

const taskLabel = (task) => {
    const schedule = task.frequencyDays
        ? tt('everyDays', { count: Number(task.frequencyDays) })
        : '';
    return [task.taskName, schedule, task.notes].filter(Boolean).join(' — ');
};

const formatAnimalName = (animal) => [animal.prefix, animal.name, animal.suffix].filter(Boolean).join(' ') || tt('unnamed');

const animalSections = (animal, enclosureInfo) => {
    const dietSupplies = parseRecords(animal.dietSupplies).map(item =>
        [item.name, item.quantity != null ? `${item.quantity}${item.unit ? ` ${item.unit}` : ''}` : ''].filter(Boolean).join(' — ')
    ).filter(Boolean);
    const supplements = parseRecords(animal.supplementSupplies).map(item =>
        [item.name, item.dosage, item.quantity != null ? `${item.quantity}${item.unit ? ` ${item.unit}` : ''}` : ''].filter(Boolean).join(' — ')
    ).filter(Boolean);
    const careTasks = parseRecords(animal.animalCareTasks).map(taskLabel).filter(Boolean);
    const medications = activeMedications(animal).map(medicationLabel).filter(Boolean);
    const allergies = parseRecords(animal.allergies).map(item =>
        [item.allergen || item.name, item.reaction ? tt('reaction', { reaction: item.reaction }) : '', item.notes].filter(Boolean).join(' — ')
    ).filter(Boolean);
    const conditions = parseRecords(animal.medicalConditions).map(item =>
        [item.condition || item.name, item.severity, item.notes].filter(Boolean).join(' — ')
    ).filter(Boolean);

    return [
        makeSection(tt('s.feeding'), [
            [tt('f.diet'), animal.dietType],
            [tt('f.schedule'), animal.feedingSchedule],
            [tt('f.portion'), animal.portionSize],
            [tt('f.method'), animal.feedingMethod],
            [tt('f.feedingLocation'), animal.feedingLocation],
            [tt('f.waterAccess'), animal.waterAccess],
            [tt('f.dietSupplies'), dietSupplies.length ? dietSupplies.join('; ') : ''],
            [tt('f.supplements'), animal.supplements],
            [tt('f.supplementDetails'), supplements.length ? supplements.join('; ') : ''],
            [tt('f.dietaryRestrictions'), animal.dietaryRestrictions],
            [tt('f.dietaryPreferences'), animal.dietaryPreferences],
            [tt('f.feedingNotes'), animal.feedingBehaviorNotes],
        ]),
        makeSection(tt('s.routine'), [
            [tt('f.specialCare'), animal.specialCareNeeds],
            [tt('f.additionalReq'), animal.additionalSpecialRequirements],
            [tt('f.careTasks'), careTasks.length ? careTasks.join('; ') : ''],
            [tt('f.exercise'), animal.exerciseRequirements],
            [tt('f.grooming'), animal.groomingNeeds],
            [tt('f.cleaningSchedule'), animal.spotCleaningFrequency || animal.deepCleaningFrequency
                ? [animal.spotCleaningFrequency && tt('spotClean', { value: animal.spotCleaningFrequency }), animal.deepCleaningFrequency && tt('deepClean', { value: animal.deepCleaningFrequency })].filter(Boolean).join('; ')
                : ''],
            [tt('f.handling'), animal.handlingTolerance],
            [tt('f.behavior'), [animal.temperament, animal.behavioralIssues, animal.reactivityNotes, animal.escapeBehavior].filter(Boolean).join('; ')],
            [tt('f.environmentNotes'), animal.environmentNotes],
        ]),
        makeSection(tt('s.health'), [
            [tt('f.healthStatus'), animal.healthStatusOverride || animal.healthStatus],
            [tt('f.medications'), medications.length ? medications.join('; ') : ''],
            [tt('f.allergies'), allergies.length ? allergies.join('; ') : ''],
            [tt('f.conditions'), conditions.length ? conditions.join('; ') : ''],
            [tt('f.quarantine'), animal.quarantineStatus?.active
                ? [animal.quarantineStatus.reason, animal.quarantineStatus.endDate && tt('until', { date: formatDate(animal.quarantineStatus.endDate) })].filter(Boolean).join('; ') || tt('active')
                : ''],
            [tt('f.vet'), animal.primaryVet],
        ]),
        makeSection(tt('s.housing'), [
            [tt('f.enclosure'), enclosureInfo?.name],
            [tt('f.housingType'), animal.housingType],
            [tt('f.bedding'), enclosureInfo?.bedding || animal.bedding],
            [tt('f.temperature'), enclosureInfo?.tempMin != null || enclosureInfo?.tempMax != null
                ? `${enclosureInfo.tempMin ?? '?'}–${enclosureInfo.tempMax ?? '?'}°${enclosureInfo.temperatureUnit || 'C'}`
                : animal.temperatureRange],
            [tt('f.humidity'), enclosureInfo?.humidityMin != null || enclosureInfo?.humidityMax != null
                ? `${enclosureInfo.humidityMin ?? '?'}–${enclosureInfo.humidityMax ?? '?'}%`
                : animal.humidity],
            [tt('f.lighting'), enclosureInfo?.lightsOnTime && enclosureInfo?.lightsOffTime
                ? `${enclosureInfo.lightsOnTime}–${enclosureInfo.lightsOffTime}`
                : animal.lighting || enclosureInfo?.lightingType],
            [tt('f.enrichment'), enclosureInfo?.enrichment || animal.enrichment],
            [tt('f.otherNotes'), enclosureInfo?.notes],
        ]),
    ].filter(section => section.items.length > 0);
};

const enclosureSections = (enclosure) => {
    const tasks = parseRecords(enclosure.cleaningTasks).map(task => {
        const supplies = parseRecords(task.assignedSupplies).map(supply =>
            `${supply.quantity ?? 1}${supply.unit ? ` ${supply.unit}` : ''} × ${supply.supplyName || supply.name || tt('supply')}`
        );
        return [
            task.type,
            task.taskName,
            task.frequency ? tt('every', { value: task.frequency, unit: unitLabel(task.frequencyUnit || 'days') }) : '',
            task.lastDoneDate ? tt('lastDone', { date: formatDate(task.lastDoneDate) }) : '',
            supplies.length ? tt('suppliesList', { list: supplies.join(', ') }) : '',
            task.notes,
        ].filter(Boolean).join(' — ');
    }).filter(Boolean);

    return [
        makeSection(tt('s.enclosure'), [
            [tt('f.type'), enclosure.enclosureType],
            [tt('f.purpose'), enclosure.purposeDescription || enclosure.purpose],
            [tt('f.location'), enclosure.locationName || enclosure.location],
            [tt('f.capacity'), enclosure.capacity],
            [tt('f.dimensions'), enclosure.dimensions
                ? [enclosure.dimensions.length, enclosure.dimensions.width, enclosure.dimensions.height].filter(value => value != null).join(' × ') +
                  (enclosure.dimensions.unit ? ` ${enclosure.dimensions.unit}` : '')
                : ''],
            [tt('f.species'), Array.isArray(enclosure.speciesLabels) ? enclosure.speciesLabels.map(getLocalizedSpeciesName).join(', ') : ''],
        ]),
        makeSection(tt('s.setup'), [
            [tt('f.temperature'), enclosure.tempMin != null || enclosure.tempMax != null
                ? `${enclosure.tempMin ?? '?'}–${enclosure.tempMax ?? '?'}°${enclosure.temperatureUnit || 'C'}`
                : ''],
            [tt('f.humidity'), enclosure.humidityMin != null || enclosure.humidityMax != null
                ? `${enclosure.humidityMin ?? '?'}–${enclosure.humidityMax ?? '?'}%`
                : ''],
            [tt('f.lightingSchedule'), enclosure.lightsOnTime && enclosure.lightsOffTime
                ? `${enclosure.lightsOnTime}–${enclosure.lightsOffTime}`
                : enclosure.lightingSchedule || ''],
            [tt('f.lightingType'), enclosure.lightingType],
            [tt('f.bedding'), enclosure.bedding],
            [tt('f.enrichment'), enclosure.enrichment],
            [tt('f.notes'), enclosure.notes],
        ]),
        makeSection(tt('s.cleaning'), [[tt('f.tasks'), tasks.length ? tasks.join('; ') : '']]),
    ].filter(section => section.items.length > 0);
};

const renderSections = (sections) => sections.map(section => `
    <section>
        <h2>${escapeHtml(section.title)}</h2>
        <dl>${section.items.map(([label, value]) => `
            <div class="detail"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>
        `).join('')}</dl>
    </section>
`).join('');

// "Variety" is not stored on its own: it is the compound of the appearance fields, built the
// same way as the animal list's Variety column.
const animalVariety = (animal) =>
    [animal.color, animal.coat, animal.earset, animal.markings, animal.eyeColor, animal.body].filter(Boolean).join(' ');

// Compact list of the animals housed in an enclosure: one header line per animal
// (name + CTC, then species - gender - variety) followed by their care details as dense
// inline text. Health status is intentionally left out of this list.
const renderAnimalOccupants = (animals = []) => animals.map(animal => {
    const name = formatAnimalName(animal);
    const summary = [animal.species, animal.gender, animalVariety(animal)].filter(Boolean).join(' - ');
    const details = animalSections(animal, null)
        .map(section => ({
            ...section,
            items: section.items.filter(([label]) => label !== tt('f.healthStatus')),
        }))
        .filter(section => section.items.length > 0);
    return `
        <article class="occupant">
            <h3>${escapeHtml(name)} <span>${escapeHtml(animal.id_public || '')}</span>${summary ? ` <span class="summary">${escapeHtml(summary)}</span>` : ''}</h3>
            ${details.map(section => `
                <div class="occupant-section"><strong>${escapeHtml(section.title)}</strong>${section.items.map(([label, value]) => `<span class="item"><em>${escapeHtml(label)}:</em> ${escapeHtml(value)}</span>`).join('')}</div>
            `).join('')}
        </article>
    `;
}).join('');
export const buildAnimalCareSheet = (animal, enclosureInfo) => {
    const name = formatAnimalName(animal);
    return {
        title: tt('title', { name }),
        subtitle: [animal.species, animal.id_public, animal.gender, animal.status].filter(Boolean).join(' · '),
        sections: animalSections(animal, enclosureInfo),
        occupants: '',
    };
};

export const buildEnclosureCareSheet = (enclosure, animals = []) => ({
    title: tt('title', { name: enclosure.name || tt('enclosureFallback') }),
    subtitle: [enclosure.enclosureType, enclosure.locationName || enclosure.location].filter(Boolean).join(' · '),
    sections: enclosureSections(enclosure),
    occupants: renderAnimalOccupants(animals),
});

export const buildCareSheetHtml = ({ title, subtitle, sections, occupants = '' }) => `
<!doctype html>
<html lang="${escapeHtml(i18n.resolvedLanguage || 'en')}">
<head>
    <meta charset="utf-8">
    <title>${escapeHtml(title)}</title>
    <style>
        @page { size: A4; margin: 14mm; }
        * { box-sizing: border-box; }
        body { margin: 0; color: #172033; font: 10pt/1.4 Arial, sans-serif; }
        header { border-bottom: 2px solid #334155; margin-bottom: 12px; padding-bottom: 8px; }
        h1 { font-size: 20pt; line-height: 1.15; margin: 0 0 4px; }
        header p, .meta { color: #475569; margin: 0; }
        .generated { color: #64748b; font-size: 8pt; margin-top: 5px; }
        h2 { font-size: 12pt; margin: 14px 0 5px; padding-bottom: 3px; border-bottom: 1px solid #cbd5e1; }
        h3 { font-size: 11pt; margin: 12px 0 2px; }
        h3 span { color: #475569; font-size: 9pt; font-weight: normal; }
        dl { margin: 0; }
        .detail { display: grid; grid-template-columns: 32% 1fr; gap: 8px; padding: 3px 0; border-bottom: 1px solid #e2e8f0; break-inside: avoid; }
        dt { font-weight: 700; }
        dd { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
        .checklist { margin-top: 16px; }
        .checklist-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 16px; }
        .check { display: flex; gap: 7px; align-items: flex-start; }
        .box { width: 12px; height: 12px; border: 1px solid #334155; flex: 0 0 12px; margin-top: 1px; }
        .write-lines { margin-top: 14px; }
        .line { height: 22px; border-bottom: 1px solid #94a3b8; }
        .occupant { margin-top: 6px; padding-top: 3px; border-top: 1px solid #cbd5e1; font-size: 8.5pt; line-height: 1.3; }
        .occupant h3 { font-size: 10pt; margin: 0 0 2px; break-after: avoid; }
        .occupant h3 .summary { margin-left: 4px; }
        .occupant-section { margin: 1px 0; }
        .occupant-section strong { color: #334155; margin-right: 4px; }
        .occupant-section .item { margin-right: 8px; overflow-wrap: anywhere; }
        .occupant-section em { font-style: normal; color: #475569; }
        footer { margin-top: 18px; border-top: 1px solid #cbd5e1; padding-top: 5px; color: #64748b; font-size: 8pt; }
        @media print { .occupant { break-inside: avoid; } }
    </style>
</head>
<body>
    <header>
        <h1>${escapeHtml(title)}</h1>
        ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
        <p class="generated">${escapeHtml(tt('prepared', { date: new Date().toLocaleString(getDateLocale()) }))}</p>
    </header>
    ${renderSections(sections)}
    ${occupants ? `<section><h2>${escapeHtml(tt('s.occupants'))}</h2>${occupants}</section>` : ''}
    <section class="checklist">
        <h2>${escapeHtml(tt('checklistTitle'))}</h2>
        <div class="checklist-grid">
            ${['food', 'water', 'medication', 'enclosure', 'animals', 'concerns'].map(k => tt(`checklist.${k}`)).map(item => `<div class="check"><span class="box"></span><span>${escapeHtml(item)}</span></div>`).join('')}
        </div>
    </section>
    <section class="write-lines">
        <h2>${escapeHtml(tt('contactsTitle'))}</h2>
        <p>${escapeHtml(tt('ownerContact'))} _____________________________________  ${escapeHtml(tt('phone'))} _________________________</p>
        <p>${escapeHtml(tt('vet'))} _____________________________  ${escapeHtml(tt('phone'))} _________________________</p>
        <p>${escapeHtml(tt('emergency'))}</p>
        <div class="line"></div><div class="line"></div>
        <p>${escapeHtml(tt('careNotes'))}</p>
        <div class="line"></div><div class="line"></div>
    </section>
    <footer>${escapeHtml(tt('footer'))}</footer>
    <script>window.onload = () => { window.focus(); window.print(); };</script>
</body>
</html>
`;

export const printCareSheet = (sheet) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) throw new Error(tt('popupBlocked'));
    printWindow.opener = null;
    printWindow.document.write(buildCareSheetHtml(sheet));
    printWindow.document.close();
};
