import React from 'react';
import { useTranslation } from 'react-i18next';
import { optionLabel } from '../../../utils/litterOptionLabels';
import { formatDate } from '../../../utils/dateFormatter';
import { Panel, DetailRow, isBlank } from './ui';
import { getLitterFieldLabel, getLitterSpecies, isEggLayingSpecies } from '../../../utils/litterSpeciesPresentation';

const known = (v) => (isBlank(v) || v === 'Unknown' ? null : v);
const dateOr = (d) => (d ? formatDate(d) : null);

export default function EventDetailsRow({ litter, status, speciesOptions = [] }) {
    const { t, i18n } = useTranslation();
    const born = status === 'born';
    const species = getLitterSpecies(litter);
    const eggLaying = isEggLayingSpecies(species, speciesOptions);
    // Stored values stay English; only the shown text is translated (egg-laying wording first for egg-laying species).
    const displayValue = (value, group) => {
        const normalized = known(value);
        return normalized ? optionLabel(group, normalized, eggLaying) : normalized;
    };
    const weaningDateLabel = getLitterFieldLabel('weaningDate', species, t('litters.details.event.weaningDateDefault'), speciesOptions);
    const weaningLabelText = i18n.language && i18n.language.startsWith('en') ? weaningDateLabel.toLowerCase() : weaningDateLabel;
    const birthDate = litter.birthDate ? formatDate(litter.birthDate) : (litter.birthDateUnknown ? t('litters.details.event.dateUnknown') : null);
    const assistance = litter.assistanceRequired === true ? t('litters.details.common.yes') : litter.assistanceRequired === false ? t('litters.details.common.no') : null;
    const weaningActual = litter.weaningConfirmed ? dateOr(litter.weaningDate) : null;
    const weaningExpected = litter.weaningConfirmed ? null : dateOr(litter.weaningDate);

    return (
        <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-text mb-3">{eggLaying ? t('litters.details.event.eggTitle') : t('litters.details.event.title')}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Panel title={eggLaying ? t('litters.details.event.pairing') : t('litters.details.event.mating')} testId="mating-panel">
                    <DetailRow label={getLitterFieldLabel('matingDate', species, t('litters.details.event.matingDate'), speciesOptions)} value={dateOr(litter.matingDate || litter.pairingDate)} />
                    <DetailRow label={eggLaying ? t('litters.mating.eggMatingMethod') : t('litters.mating.matingMethod')} value={displayValue(litter.breedingMethod, 'method')} />
                    <DetailRow label={eggLaying ? t('litters.mating.condPairing') : t('litters.details.event.matingCond')} value={displayValue(litter.breedingConditionAtTime, 'condition')} />
                    <DetailRow label={eggLaying ? t('litters.mating.eggOutcome') : t('litters.details.event.matingOutcome')} value={displayValue(litter.outcome, 'matingOutcome')} />
                    {litter.pregnancyLost && <DetailRow label={getLitterFieldLabel('pregnancyLost', species, t('litters.mating.lostLabel'), speciesOptions)} value={displayValue(litter.pregnancyLostReason, 'lossReason') || t('litters.details.common.yes')} />}
                </Panel>

                <Panel title={eggLaying ? t('litters.details.event.layingHatch') : t('litters.details.event.birth')} testId="birth-panel">
                    <DetailRow label={getLitterFieldLabel('birthDate', species, t('litters.dates.birthDate'), speciesOptions)} value={birthDate} />
                    <DetailRow label={eggLaying ? t('litters.mating.eggBirthMethod') : t('litters.mating.birthMethod')} value={displayValue(litter.birthMethod, 'birthMethod')} />
                    <DetailRow label={eggLaying ? t('litters.mating.eggComplications') : t('litters.mating.complications')} value={litter.birthComplications} />
                    <DetailRow label={eggLaying ? t('litters.mating.eggBirthOutcome') : t('litters.mating.birthOutcome')} value={displayValue(litter.birthOutcome, 'birthOutcome')} />
                    <DetailRow label={eggLaying ? t('litters.details.event.eggAssistance') : t('litters.mating.assistance')} value={assistance} />
                    <DetailRow label={eggLaying ? t('litters.mating.eggBirthNotes') : t('litters.mating.notes')} value={litter.birthNotes} />
                </Panel>

                <Panel title={eggLaying ? t('litters.details.event.fledging') : t('litters.details.event.weaning')} testId="weaning-panel">
                    <DetailRow label={t('litters.details.event.expectedLabel', { label: weaningLabelText })} value={weaningExpected} />
                    <DetailRow label={t('litters.details.event.actualLabel', { label: weaningLabelText })} value={weaningActual || (born && !litter.weaningConfirmed ? t('litters.details.event.pending') : null)} />
                    <DetailRow label={getLitterFieldLabel('weaningOutcome', species, t('litters.mating.weaningOutcome'), speciesOptions)} value={displayValue(litter.weaningOutcome, 'weaningOutcome')} />
                    <DetailRow label={getLitterFieldLabel('weaningNotes', species, t('litters.mating.notes'), speciesOptions)} value={litter.weaningNotes} />
                </Panel>
            </div>
        </div>
    );
}
