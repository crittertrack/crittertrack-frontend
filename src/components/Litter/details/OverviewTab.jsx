
import React from 'react';
import { formatDate } from '../../../utils/dateFormatter';
import { useTranslation } from 'react-i18next';
import { nextMilestone } from './helpers';
import { Check } from 'lucide-react';
import { Panel, Muted, isBlank } from './ui';
import ParentPanel from './ParentPanel';
import TimelinePanel from './TimelinePanel';
import StatsPanel from './StatsPanel';
import ObjectivesPanel from './ObjectivesPanel';
import EventDetailsRow from './EventDetailsRow';
import {
    getLitterFieldLabel,
    getLitterSpecies,
    isEggLayingSpecies
} from '../../../utils/litterSpeciesPresentation';

const Summary = ({ label, children, testId, className }) => {
    const isMissing =
        children === null ||
        children === undefined ||
        children === '' ||
        (typeof children === 'number' && !Number.isFinite(children));

    const displayValue = isMissing
        ? <span className="text-xs text-gray-500 dark:text-dark-text-muted">—</span>
        : children;

    return (
        <div
            className={`rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg px-3 py-3 sm:px-4 min-w-0 ${className || ''}`}
            data-testid={testId}
        >
            <div className="text-xs text-gray-500 dark:text-dark-text-muted">
                {label}
            </div>
            <div className="mt-0.5 text-base sm:text-lg font-semibold text-gray-900 dark:text-dark-text">
                {displayValue}
            </div>
        </div>
    );
};

export default function OverviewTab({
    litter,
    status,
    onView,
    onEdit,
    breedingLineDefs = [],
    animalBreedingLines = {},
    showWeanedButton = false,
    handleMarkWeaned,
    handleQuickAction,
    speciesOptions = [],
}) {
    const { t } = useTranslation();
    const milestone = nextMilestone(litter, status);
    const cycleComplete = litter.pregnancyLost || (status === 'born' && litter.weaningConfirmed);
    const coi = litter.inbreedingCoefficient;

    const species = getLitterSpecies(litter);
    const eggLaying = isEggLayingSpecies(species, speciesOptions);

    // helpers.js keeps English labels (its tests depend on them); translate by label here.
    const milestoneLabel = milestone
        ? t(eggLaying ? [`litters.details.overview.ms_${milestone.label}Egg`, `litters.details.overview.ms_${milestone.label}`] : [`litters.details.overview.ms_${milestone.label}`], { defaultValue: milestone.label })
        : undefined;
    const relativeLabel = (days) => (days === 0 ? t('litters.details.overview.today') : days > 0 ? t('litters.details.overview.inDays', { count: days }) : t('litters.details.overview.overdue', { count: Math.abs(days) }));

    const birth = litter.birthDate
        ? formatDate(litter.birthDate)
        : litter.birthDateUnknown
            ? t('litters.details.event.dateUnknown')
            : null;

    // Raw total born count (original entered value, before extraction toggles).
    const rawTotalBorn = litter.litterSizeBorn != null ? Number(litter.litterSizeBorn) : (litter.numberBorn != null ? Number(litter.numberBorn) : null);

    // Stillborn count.
    const stillbornCount = litter.stillbornCount != null
        ? Number(litter.stillbornCount)
        : null;

    // Postnatal losses, excluding stillborn.
    const lossesCount = litter.lossesCount != null
        ? Number(litter.lossesCount)
        : null;

    // Culls count.
    const cullsCount = litter.cullsCount != null ? Number(litter.cullsCount) : null;

    // Total loss = stillborn + losses + culls.
    const totalLoss =
        stillbornCount !== null ||
        lossesCount !== null ||
        cullsCount !== null
            ? Math.max(
                0,
                (stillbornCount || 0) +
                (lossesCount || 0) +
                (cullsCount || 0)
            )
            : null;

    // Total surviving = raw total born minus stillborn, losses, and culls.
// Always subtracts all three categories regardless of extraction toggle flags,
// so the litter card total surviving always reflects the effective count.
    const totalSurviving = rawTotalBorn !== null
        ? Math.max(
            0,
            rawTotalBorn -
            (stillbornCount || 0) -
            (lossesCount || 0) -
            (cullsCount || 0)
        )
        : null;

    // Total linked = offspring with linked records.
    const linkedCount = Array.isArray(litter.offspringIds_public)
        ? litter.offspringIds_public.length
        : 0;

    // Total offspring VIEW.
    // Extraction checkboxes affect this overview total only.
    const viewTotal = rawTotalBorn !== null
        ? (() => {
            let total = rawTotalBorn;

            if (litter.extractStillbornFromTotal && stillbornCount !== null) {
                total -= stillbornCount;
            }

            if (litter.extractLossesFromTotal && lossesCount !== null) {
                total -= lossesCount + (cullsCount || 0);
            }

            return Math.max(0, total);
        })()
        : linkedCount;

    const parentProps = {
        onView,
        breedingLineDefs,
        animalBreedingLines,
        matingDate: litter.matingDate || litter.pairingDate
    };

    return (
        <div className="space-y-4" data-testid="litter-overview">

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-3 lg:grid-cols-7 gap-2 sm:gap-3">

                <Summary
                    label={getLitterFieldLabel('birthDate', species, t('litters.dates.birthDate'), speciesOptions)}
                    testId="summary-birth"
                    className="min-w-0"
                >
                    {birth
                        ? birth
                        : litter.pregnancyLost
                            ? null
                            : (
                                <Muted>
                                    {status === 'born'
                                        ? t('litters.details.common.notRecorded')
                                        : eggLaying
                                            ? t('litters.details.overview.notLaidYet')
                                            : t('litters.details.overview.notBornYet')}
                                </Muted>
                            )}
                </Summary>

                <Summary
                    label={t('litters.details.overview.totalBorn')}
                    testId="summary-total-born"
                    className="min-w-0"
                >
                    {viewTotal === null
                        ? <Muted>{status === 'born' ? t('litters.details.common.notRecorded') : '—'}</Muted>
                        : viewTotal}
                </Summary>

                <Summary
                    label={t('litters.details.overview.totalLoss')}
                    testId="summary-total-loss"
                    className="min-w-0"
                >
                    {totalLoss === null ? <Muted>—</Muted> : totalLoss}
                </Summary>

                <Summary
                    label={t('litters.details.overview.totalSurviving')}
                    testId="summary-total-surviving"
                    className="min-w-0"
                >
                    {totalSurviving === null ? <Muted>—</Muted> : totalSurviving}
                </Summary>

                <Summary
                    label={t('litters.details.overview.totalLinked')}
                    testId="summary-total-linked"
                    className="min-w-0"
                >
                    {linkedCount}
                </Summary>

                <Summary
                    label={t('litters.details.overview.coi')}
                    testId="summary-coi"
                    className="min-w-0"
                >
                    {isBlank(coi)
                        ? <Muted>{t('litters.details.overview.notCalculated')}</Muted>
                        : `${Number(coi).toFixed(2)}%`}
                </Summary>

                <Summary
                    label={t('litters.details.overview.nextMilestone')}
                    testId="summary-milestone"
                    className="min-w-0 col-span-3 lg:col-span-1"
                >
                    <div className="flex items-center justify-between gap-3 w-full">
                        <div className="flex-1 min-w-0">
                            {milestone ? (
                                <>
                                    <span>{milestoneLabel}</span>

                                    <span className="block text-xs font-normal text-gray-500 dark:text-dark-text-muted">
                                        {formatDate(milestone.date)} · {relativeLabel(milestone.days)}
                                    </span>
                                </>
                            ) : (
                                <Muted>
                                    {cycleComplete ? t('litters.details.overview.complete') : ''}
                                </Muted>
                            )}
                        </div>

                        {(() => {
                            const action =
                                status === 'planned' ? 'mated'
                                : status === 'mated' ? 'pregnant'
                                : status === 'pregnant' ? 'born'
                                : status === 'born' ? 'weaned'
                                : null;

                            if (litter.pregnancyLost || !action || !handleQuickAction) {
                                return null;
                            }

                            const actionKey =
                                action === 'born' && eggLaying
                                    ? 'hatched'
                                    : action === 'weaned' && eggLaying
                                        ? 'independent'
                                        : action;
                            const actionLabel = t(`litters.details.overview.act_${actionKey}`);
                            const markLabel = t('litters.details.overview.markAs', { action: actionLabel });

                            return (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleQuickAction(litter, action);
                                    }}
                                    className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                                    title={markLabel}
                                    aria-label={markLabel}
                                >
                                    <Check size={14} />
                                </button>
                            );
                        })()}
                    </div>
                </Summary>

            </div>

            {/* PARENTS */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <ParentPanel
                    role="Sire"
                    animal={litter.sire}
                    fallbackId={litter.sireId_public}
                    {...parentProps}
                />

                <ParentPanel
                    role="Dam"
                    animal={litter.dam}
                    fallbackId={litter.damId_public}
                    {...parentProps}
                />
            </div>

            {/* TIMELINE, STATISTICS AND OBJECTIVES */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <TimelinePanel
                    litter={litter}
                    status={status}
                    speciesOptions={speciesOptions}
                />

                <StatsPanel
                    litter={litter}
                    status={status}
                    speciesOptions={speciesOptions}
                />

                <ObjectivesPanel
                    litter={litter}
                    onEdit={onEdit}
                />
            </div>

            {/* EVENT DETAILS */}
            <EventDetailsRow
                litter={litter}
                status={status}
                speciesOptions={speciesOptions}
            />

            {/* ADDITIONAL NOTES */}
            <Panel title={t('litters.details.overview.notesTitle')} testId="notes-panel">
                {isBlank(litter.notes)
                    ? <Muted>{t('litters.details.overview.noNotes')}</Muted>
                    : (
                        <p className="text-sm text-gray-800 dark:text-dark-text whitespace-pre-wrap">
                            {litter.notes}
                        </p>
                    )}
            </Panel>
            {isBlank(litter.pairingNotes)
                ? null
                : <Panel title={t('litters.identity.pairingNotes')} testId="pairing-notes-panel">
                    <p className="text-sm text-gray-800 dark:text-dark-text whitespace-pre-wrap">{litter.pairingNotes}</p>
                  </Panel>}

        </div>
    );
}
