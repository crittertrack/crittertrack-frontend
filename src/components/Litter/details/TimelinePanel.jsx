import React from 'react';
import { useTranslation } from 'react-i18next';
import { optionLabel } from '../../../utils/litterOptionLabels';
import { formatDate } from '../../../utils/dateFormatter';
import { buildTimeline } from './helpers';
import { Panel } from './ui';
import { getLitterSpecies, isEggLayingSpecies } from '../../../utils/litterSpeciesPresentation';

export default function TimelinePanel({ litter, status, speciesOptions = [] }) {
    const { t } = useTranslation();
    const eggLaying = isEggLayingSpecies(getLitterSpecies(litter), speciesOptions);
    // buildTimeline keeps English labels (its tests depend on them); the wording shown is chosen here by step key.
    const labelFor = (step) => {
        const normal = {
            mating: status === 'planned' ? t('litters.details.timeline.plannedMating') : t('litters.details.timeline.mated'),
            pregnancy: t('litters.details.timeline.pregnancy'),
            pregnancyLost: t('litters.details.timeline.pregnancyLost'),
            due: t('litters.details.timeline.due'),
            birth: t('litters.details.timeline.birth'),
            weaning: litter.weaningConfirmed ? t('litters.details.timeline.weaned') : t('litters.details.timeline.expectedWeaning'),
        };
        const egg = {
            mating: status === 'planned' ? t('litters.details.timeline.plannedPairing') : t('litters.details.timeline.paired'),
            pregnancy: t('litters.details.timeline.eggPregnancy'),
            due: t('litters.details.timeline.eggDue'),
            birth: t('litters.details.timeline.eggBirth'),
            weaning: litter.weaningConfirmed ? t('litters.details.timeline.independent') : t('litters.details.timeline.expectedIndependence'),
            pregnancyLost: t('litters.details.timeline.eggLost'),
        };
        return (eggLaying ? egg[step.key] : normal[step.key]) || step.label;
    };
    const noteFor = (step) => {
        if (step.note === 'Date unknown') return t('litters.details.timeline.dateUnknown');
        if (step.key === 'pregnancyLost') return step.note === 'Pregnancy lost' ? labelFor(step) : optionLabel('lossReason', step.note, eggLaying);
        return step.note;
    };
    const steps = buildTimeline(litter, status).map(step => ({ ...step, label: labelFor(step), note: noteFor(step) }));
    return (
        <Panel title={eggLaying ? t('litters.details.timeline.eggTitle') : t('litters.details.timeline.title')} testId="timeline-panel">
            <ol className="relative ml-2">
                {steps.map((s, i) => {
                    const last = i === steps.length - 1;
                    const dot = s.done
                        ? 'bg-green-500 border-green-500'
                        : s.missing
                            ? 'bg-white dark:bg-dark-card-bg border-gray-300 dark:border-dark-border border-dashed'
                            : 'bg-white dark:bg-dark-card-bg border-primary dark:border-dark-primary';
                    return (
                        <li key={s.key} className="relative pl-6 pb-5 last:pb-0" data-testid={`timeline-${s.key}`}>
                            {!last && <span className="absolute left-[5px] top-3 bottom-0 w-px bg-gray-200 dark:bg-dark-border" aria-hidden="true" />}
                            <span className={`absolute left-0 top-1 w-[11px] h-[11px] rounded-full border-2 ${dot}`} aria-hidden="true" />
                            <div className={`text-sm font-medium ${s.missing ? 'text-gray-400 dark:text-dark-text-muted' : 'text-gray-900 dark:text-dark-text'}`}>{s.label}</div>
                            <div className="text-xs text-gray-500 dark:text-dark-text-muted">
                                {s.date ? formatDate(s.date) : s.note || t('litters.details.common.notRecorded')}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </Panel>
    );
}
