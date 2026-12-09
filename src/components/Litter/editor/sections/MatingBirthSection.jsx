import React from 'react';
import { Heart, Link, Baby, Milk } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { optionList } from '../../../../utils/litterOptionLabels';
import { Checkbox, FieldRow, Select, inputClass } from '../fields';
import { getLitterFieldLabel, isEggLayingSpecies } from '../../../../utils/litterSpeciesPresentation';

const METHODS = ['Natural', 'AI', 'Assisted', 'Unknown'];
const CONDITIONS = ['Good', 'Okay', 'Poor'];
const MATING_OUTCOMES = ['Successful', 'Unsuccessful', 'Unknown'];
const LOSS_REASONS = ['Cannibalized', 'All Stillborn', 'Reabsorbed', 'Unknown'];
const BIRTH_METHODS = ['Natural', 'C-Section', 'Assisted', 'Induced', 'Unknown'];
const BIRTH_OUTCOMES = ['Healthy litter', 'Some losses', 'Dam complications', 'All lost', 'Unknown'];
const WEANING_OUTCOMES = ['All weaned', 'Some losses', 'Early weaning', 'Late weaning', 'Unknown'];

const cardClass = 'rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg p-5 space-y-4 shadow-sm';

const SectionHeader = ({ icon: Icon, title, subtitle }) => {
    const { t } = useTranslation();
    return (
    <div className="flex items-start gap-3 mb-4">
        <div className="shrink-0 w-10 h-10 rounded-full bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <Icon size={20} />
        </div>
        <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-dark-text">
                {title}{' '}
                <span className="text-sm font-normal text-gray-400 dark:text-dark-text-muted">{t('litters.mating.optional')}</span>
            </h2>
            {subtitle && <p className="text-sm text-gray-500 dark:text-dark-text-muted">{subtitle}</p>}
        </div>
    </div>
    );
};

export default function MatingBirthSection({ form, setField, setFields, species = '', speciesOptions = [] }) {
    const { t } = useTranslation();
    const eggLaying = isEggLayingSpecies(species, speciesOptions);
    const lossReasons = optionList('lossReason', LOSS_REASONS, eggLaying);
    const birthMethods = optionList('birthMethod', BIRTH_METHODS, eggLaying);
    const birthOutcomes = optionList('birthOutcome', BIRTH_OUTCOMES, eggLaying);
    const weaningOutcomes = optionList('weaningOutcome', WEANING_OUTCOMES, eggLaying);
    const methodOptions = optionList('method', METHODS);
    const conditionOptions = optionList('condition', CONDITIONS);
    const matingOutcomeOptions = optionList('matingOutcome', MATING_OUTCOMES);

    return (
        <>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center text-pink-600 dark:text-pink-400 shrink-0">
                    <Heart size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-semibold text-gray-900 dark:text-dark-text">{eggLaying ? t('litters.mating.eggTitle') : t('litters.mating.title')}</h1>
                    <p className="text-sm text-gray-500 dark:text-dark-text-muted">{eggLaying ? t('litters.mating.eggSubtitle') : t('litters.mating.subtitle')}</p>
                </div>
            </div>

            <div className={cardClass}>
                <SectionHeader icon={Link} title={eggLaying ? t('litters.mating.eggMatingInfo') : t('litters.mating.matingInfo')} subtitle={eggLaying ? t('litters.mating.eggMatingInfoDesc') : t('litters.mating.matingInfoDesc')} />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FieldRow label={eggLaying ? t('litters.mating.eggMatingMethod') : t('litters.mating.matingMethod')}>
                        <Select value={form.breedingMethod || 'Unknown'} onChange={(v) => setField('breedingMethod', v)} options={methodOptions} />
                    </FieldRow>
                    <FieldRow label={eggLaying ? t('litters.mating.condPairing') : t('litters.mating.condMating')}>
                        <Select value={form.breedingConditionAtTime} onChange={(v) => setField('breedingConditionAtTime', v)} options={conditionOptions} placeholder={t('litters.mating.selectCondition')} />
                    </FieldRow>
                    <FieldRow label={eggLaying ? t('litters.mating.eggOutcome') : t('litters.mating.outcome')}>
                        <Select value={form.outcome || 'Unknown'} onChange={(v) => setField('outcome', v)} options={matingOutcomeOptions} />
                    </FieldRow>
                </div>
                <Checkbox
                    checked={form.pregnancyLost}
                    onChange={(checked) => setFields({
                        pregnancyLost: checked,
                        pregnancyLostReason: checked ? (form.pregnancyLostReason || 'Unknown') : null,
                        pregnancyLostNotes: checked ? form.pregnancyLostNotes : null,
                    })}
                    label={getLitterFieldLabel('pregnancyLost', species, t('litters.mating.lostLabel'), speciesOptions)}
                    hint={eggLaying ? t('litters.mating.eggLostHint') : t('litters.mating.lostHint')}
                />
                {form.pregnancyLost && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FieldRow label={eggLaying ? t('litters.mating.eggReason') : t('litters.mating.reason')}>
                            <Select value={form.pregnancyLostReason || 'Unknown'} onChange={(v) => setField('pregnancyLostReason', v)} options={lossReasons} />
                        </FieldRow>
                        <FieldRow label={t('litters.mating.notes')}>
                            <input type="text" className={inputClass} value={form.pregnancyLostNotes || ''} onChange={(e) => setField('pregnancyLostNotes', e.target.value)} />
                        </FieldRow>
                    </div>
                )}
            </div>

            <div className={cardClass}>
                <SectionHeader icon={Baby} title={eggLaying ? t('litters.mating.eggBirthInfo') : t('litters.mating.birthInfo')} subtitle={eggLaying ? t('litters.mating.eggBirthInfoDesc') : t('litters.mating.birthInfoDesc')} />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FieldRow label={eggLaying ? t('litters.mating.eggBirthMethod') : t('litters.mating.birthMethod')}>
                        <Select value={form.birthMethod} onChange={(v) => setField('birthMethod', v)} options={birthMethods} placeholder={t('litters.mating.selectMethod')} />
                    </FieldRow>
                    <FieldRow label={eggLaying ? t('litters.mating.eggBirthOutcome') : t('litters.mating.birthOutcome')} hint={form.birthOutcome === 'All lost' ? (eggLaying ? t('litters.mating.eggAllLostHint') : t('litters.mating.allLostHint')) : undefined}>
                        <Select value={form.birthOutcome} onChange={(v) => setField('birthOutcome', v)} options={birthOutcomes} placeholder={t('litters.mating.selectOutcome')} />
                    </FieldRow>
                    <FieldRow label={t('litters.mating.assistance')}>
                        <Select
                            value={form.assistanceRequired}
                            onChange={(v) => setField('assistanceRequired', v)}
                            options={[{ value: 'yes', label: t('litters.mating.yes') }, { value: 'no', label: t('litters.mating.no') }]}
                            placeholder={t('litters.mating.notRecorded')}
                        />
                    </FieldRow>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldRow label={eggLaying ? t('litters.mating.eggComplications') : t('litters.mating.complications')}>
                        <textarea rows={3} className={inputClass} style={{ minHeight: '80px' }} value={form.birthComplications || ''} onChange={(e) => setField('birthComplications', e.target.value)} />
                    </FieldRow>
                    <FieldRow label={eggLaying ? t('litters.mating.eggBirthNotes') : t('litters.mating.birthNotes')}>
                        <textarea rows={3} className={inputClass} style={{ minHeight: '80px' }} value={form.birthNotes || ''} onChange={(e) => setField('birthNotes', e.target.value)} />
                    </FieldRow>
                </div>
            </div>

            <div className={cardClass}>
                <SectionHeader icon={Milk} title={eggLaying ? t('litters.mating.eggWeaningInfo') : t('litters.mating.weaningInfo')} subtitle={eggLaying ? t('litters.mating.eggWeaningInfoDesc') : t('litters.mating.weaningInfoDesc')} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FieldRow label={getLitterFieldLabel('weaningOutcome', species, t('litters.mating.weaningOutcome'), speciesOptions)}>
                        <Select value={form.weaningOutcome} onChange={(v) => setField('weaningOutcome', v)} options={weaningOutcomes} placeholder={t('litters.mating.selectOutcome')} />
                    </FieldRow>
                    <FieldRow label={getLitterFieldLabel('weaningNotes', species, t('litters.mating.weaningNotes'), speciesOptions)}>
                        <textarea rows={3} className={inputClass} style={{ minHeight: '80px' }} value={form.weaningNotes || ''} onChange={(e) => setField('weaningNotes', e.target.value)} />
                    </FieldRow>
                </div>
            </div>
        </>
    );
}
