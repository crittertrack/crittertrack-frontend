import React from 'react';
import { useTranslation } from 'react-i18next';
import DatePicker from '../../../DatePicker';
import { deriveLitterFormStatus, LITTER_STATUS_LABELS } from '../../../../utils/litterStatus';
import { CalendarDays, Heart, Baby, List } from 'lucide-react';
import { Checkbox, FieldRow, SectionTitle, cardClass, inputClass } from '../fields';
import { getLitterFieldLabel, getLitterSpeciesCategory, isEggLayingSpecies } from '../../../../utils/litterSpeciesPresentation';
import { isFieldHiddenForSpecies } from '../../../../utils/speciesFieldTemplates';

export default function DatesReproductionSection({ form, setField, setFields, errors, original, species = '', speciesOptions = [], autoCalcDueDate, autoCalcWeaningDate, autoCalcAvailable }) {
    const { t } = useTranslation();
    const status = deriveLitterFormStatus(form, original);
    const speciesCategory = getLitterSpeciesCategory(species, speciesOptions);
    const eggLaying = isEggLayingSpecies(species, speciesOptions);
    const hideWeaningDate = isFieldHiddenForSpecies('weaningDate', species, speciesCategory);
    const matingLabel = getLitterFieldLabel('matingDate', species, t('litters.dates.matingDate'), speciesOptions);
    const expectedLabel = getLitterFieldLabel('expectedDueDate', species, t('litters.dates.expectedDue'), speciesOptions);
    const birthLabel = getLitterFieldLabel('birthDate', species, t('litters.dates.birthDate'), speciesOptions);
    const dateSectionTitle = eggLaying ? t('litters.dates.eggDatesTitle') : t('litters.dates.datesTitle');
    const dateSectionDescription = eggLaying
        ? t('litters.dates.eggDatesDesc')
        : t('litters.dates.datesDesc');
    const statusHint = (key) => (eggLaying
        ? t(`litters.dates.egg${key.charAt(0).toUpperCase()}${key.slice(1)}`)
        : t(`litters.dates.${key}`));
    const statusKeys = Object.keys(LITTER_STATUS_LABELS);
    const statusLabel = (key) => (eggLaying && ['mated', 'pregnant', 'born', 'lost'].includes(key)
        ? t(`litters.statusEgg.${key}`)
        : t(`litters.status.${key}`, { defaultValue: LITTER_STATUS_LABELS[key] }));

    return (
        <>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-600 shrink-0">
                    <CalendarDays size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-semibold text-gray-900 dark:text-dark-text">{t('litters.dates.title')}</h1>
                    <p className="text-sm text-gray-500 dark:text-dark-text-muted">{eggLaying ? t('litters.dates.eggSubtitle') : t('litters.dates.subtitle')}</p>
                </div>
            </div>

            <div className={cardClass}>
                <SectionTitle title={eggLaying ? t('litters.dates.eggMatingTitle') : t('litters.dates.matingTitle')} description={eggLaying ? t('litters.dates.eggMatingDesc') : t('litters.dates.matingDesc')} icon={Heart} iconBg="bg-cyan-100" iconColor="text-cyan-600" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <FieldRow label={matingLabel} error={errors.matingDate}>
                            <DatePicker value={form.matingDate || ''} onChange={(e) => setField('matingDate', e.target.value)} className="px-3 py-2" />
                        </FieldRow>
                        <div className="mt-2">
                            <Checkbox
                                checked={!form.matingDate}
                                onChange={(checked) => setField('matingDate', checked ? '' : form.matingDate)}
                                label={t('litters.dates.noMatingYet', { defaultValue: 'No mating date yet' })}
                            />
                        </div>
                    </div>
                    <div>
                        <FieldRow label={expectedLabel} hint={autoCalcAvailable && autoCalcDueDate ? t('litters.dates.autoDue', { what: eggLaying ? t('litters.dates.whatPairing') : t('litters.dates.whatMating') }) : undefined}>
                            <DatePicker value={form.expectedDueDate || ''} onChange={(e) => setField('expectedDueDate', e.target.value)} className="px-3 py-2" />
                        </FieldRow>
                    </div>
                </div>
            </div>

            <div className={cardClass}>
                <SectionTitle title={dateSectionTitle} description={dateSectionDescription} icon={Baby} iconBg="bg-cyan-100" iconColor="text-cyan-600" />
                <div className={`grid grid-cols-1 ${hideWeaningDate ? '' : 'md:grid-cols-2'} gap-4`}>
                    <div>
                        <FieldRow label={birthLabel} error={errors.birthDate}>
                            <DatePicker value={form.birthDate || ''} onChange={(e) => setFields({ birthDate: e.target.value, birthDateUnknown: e.target.value ? false : form.birthDateUnknown })} disabled={!!form.birthDateUnknown} className="px-3 py-2" />
                        </FieldRow>
                        <div className="mt-2">
                            <Checkbox checked={form.birthDateUnknown} onChange={(checked) => setFields({ birthDateUnknown: checked, birthDate: checked ? '' : form.birthDate })} label={eggLaying ? t('litters.dates.unknownEgg') : t('litters.dates.unknownBorn')} />
                        </div>
                    </div>
                    {!hideWeaningDate && (
                        <div>
                            <FieldRow label={getLitterFieldLabel('weaningDate', species, t('litters.dates.weaningDate'), speciesOptions)} hint={autoCalcAvailable && autoCalcWeaningDate ? t('litters.dates.autoWean', { what: eggLaying ? t('litters.dates.whatHatch') : t('litters.dates.whatBirth') }) : undefined}>
                                <DatePicker value={form.weaningDate || ''} onChange={(e) => setField('weaningDate', e.target.value)} className="px-3 py-2" />
                            </FieldRow>
                            <div className="mt-2">
                                <Checkbox checked={form.weaningConfirmed} onChange={(checked) => setField('weaningConfirmed', checked)} label={getLitterFieldLabel('weaningConfirmed', species, t('litters.dates.confirmWeaning'), speciesOptions)} hint={eggLaying ? t('litters.dates.weaningHintEgg') : t('litters.dates.weaningHint')} />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className={cardClass}>
                <SectionTitle title={t('litters.dates.statusTitle')} description={t('litters.dates.statusDesc')} icon={List} iconBg="bg-cyan-100" iconColor="text-cyan-600" />
                <div className="space-y-3">
                    <select className={inputClass} value={status} onChange={() => {}} disabled>
                        {statusKeys.map(k => <option key={k} value={k}>{statusLabel(k)}</option>)}
                    </select>
                    <div className="rounded-lg bg-indigo-50 dark:bg-indigo-900/20 px-3 py-2 text-sm">
                        <span className="font-semibold text-indigo-700 dark:text-indigo-300">{statusLabel(status)}</span>
                        <span className="text-gray-600 dark:text-dark-text-secondary"> — {statusHint(status)}</span>
                    </div>
                </div>
            </div>
        </>
    );
}
