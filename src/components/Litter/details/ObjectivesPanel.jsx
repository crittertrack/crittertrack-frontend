import React from 'react';
import { Edit } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { optionLabel } from '../../../utils/litterOptionLabels';
import { Panel, Muted, isBlank } from './ui';

export default function ObjectivesPanel({ litter, onEdit }) {
    const { t } = useTranslation();
    const objectives = Array.isArray(litter.breedingObjectives) ? litter.breedingObjectives : [];
    return (
        <Panel
            title={t('litters.details.objectives.title')}
            testId="objectives-panel"
            action={(
                <button
                    type="button"
                    onClick={onEdit}
                    title={t('litters.details.objectives.editTitle')}
                    aria-label={t('litters.details.objectives.editAria')}
                    className="p-1.5 rounded-md text-gray-500 dark:text-dark-text-muted hover:bg-gray-100 dark:hover:bg-dark-surface"
                >
                    <Edit size={15} />
                </button>
            )}
        >
            <div className="space-y-4 text-sm">
                <div>
                    {objectives.length ? (
                        <div className="flex flex-wrap gap-2">
                            {objectives.map(o => (
                                <span key={o} className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">{optionLabel('goal', o)}</span>
                            ))}
                        </div>
                    ) : <Muted>{t('litters.details.objectives.none')}</Muted>}
                </div>
                <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-dark-text-muted mb-1">{t('litters.details.objectives.expected')}</div>
                    {isBlank(litter.expectedOutcomes)
                        ? <Muted>{t('litters.details.common.notRecorded')}</Muted>
                        : <p className="whitespace-pre-wrap text-gray-800 dark:text-dark-text">{litter.expectedOutcomes}</p>}
                </div>
                <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-dark-text-muted mb-1">{t('litters.details.objectives.genetic')}</div>
                    {isBlank(litter.geneticNotes)
                        ? <Muted>{t('litters.details.common.notRecorded')}</Muted>
                        : <p className="whitespace-pre-wrap text-gray-800 dark:text-dark-text">{litter.geneticNotes}</p>}
                </div>
                <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-dark-text-muted mb-1">{t('litters.details.objectives.keepers')}</div>
                    <p className="text-gray-800 dark:text-dark-text">{optionLabel('keepers', litter.keepersGrowouts || 'Undecided')}</p>
                </div>
                <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-dark-text-muted mb-1">{t('litters.details.objectives.placement')}</div>
                    <p className="text-gray-800 dark:text-dark-text">{optionLabel('placement', litter.placementPlans || 'Undecided')}</p>
                </div>
                <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-dark-text-muted mb-1">{t('litters.details.objectives.notes')}</div>
                    {isBlank(litter.objectivesNotes)
                        ? <Muted>{t('litters.details.common.notRecorded')}</Muted>
                        : <p className="whitespace-pre-wrap text-gray-800 dark:text-dark-text">{litter.objectivesNotes}</p>}
                </div>
                <div>
                    <div className="text-xs font-medium text-gray-500 dark:text-dark-text-muted mb-1">{t('litters.details.objectives.evaluation')}</div>
                    {isBlank(litter.objectivesEvaluation)
                        ? <Muted>{t('litters.details.objectives.notEvaluated')}</Muted>
                        : <p className="whitespace-pre-wrap text-gray-800 dark:text-dark-text">{litter.objectivesEvaluation}</p>}
                </div>
            </div>
        </Panel>
    );
}
