import React from 'react';
import { useTranslation } from 'react-i18next';
import { Leaf, RefreshCw, Mars, Venus } from 'lucide-react';
import { formatDate } from '../../utils/dateFormatter';
import { InfoCard, InfoItem } from './DashboardComponents';
import { isFieldHiddenForSpecies, getFieldLabel } from '../../utils/speciesFieldTemplates';

export const BreedingTabContent = ({ animal }) => {
    const { t } = useTranslation();
    const species = animal.species;
    const hidden = (field) => isFieldHiddenForSpecies(field, species);
    const label = (field, def) => getFieldLabel(field, species, def);
    const isFemale = animal.gender === 'Female' || animal.gender === 'Intersex' || animal.gender === 'Unknown';
    const isMale = animal.gender === 'Male' || animal.gender === 'Intersex' || animal.gender === 'Unknown';

    const hasReproStatus = (!hidden('isNeutered') && animal.isNeutered) || animal.isInfertile || animal.isInMating || animal.isPlannedMating || (isFemale && (animal.isPregnant || (!hidden('isNursing') && animal.isNursing)));
    const hasCycleInfo = isFemale && !animal.isNeutered && (!hidden('heatStatus') && (animal.heatStatus || animal.lastHeatDate || animal.ovulationDate || animal.estrusCycleLength));
    const hasSireInfo = isMale && !animal.isNeutered && !animal.isInfertile && (animal.fertilityStatus || animal.fertilityNotes || (!hidden('reproductiveClearances') && animal.reproductiveClearances) || animal.reproductiveComplications);
    const hasDamInfo = isFemale && !animal.isNeutered && !animal.isInfertile && (animal.fertilityStatus || (!hidden('gestationLength') && animal.gestationLength) || (!hidden('deliveryMethod') && animal.deliveryMethod) || animal.lastDeliveryDate || animal.reproductiveHealthNotes || (!hidden('reproductiveClearances') && animal.reproductiveClearances) || animal.reproductiveComplications);

    const hasAnyData = hasReproStatus || hasCycleInfo || hasSireInfo || hasDamInfo;

    if (!hasAnyData) {
        return (
            <div className="flex flex-col items-center justify-center h-64 bg-gray-50 dark:bg-dark-surface rounded-lg text-gray-400 dark:text-dark-text-muted">
                <Leaf size={48} className="mb-2" />
                <p className="text-sm">{t('animalDetail.breeding.noFertilityInformation')}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
                <InfoCard title={t('animalDetail.breeding.reproductiveStatus')} icon={<Leaf size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {hasReproStatus ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {!hidden('isNeutered') && <InfoItem label={t('animalDetail.breeding.neuteredSpayed')} value={animal.isNeutered ? t('animalDetail.breeding.yes') : t('animalDetail.breeding.no')} />}
                            <InfoItem label={t('animalDetail.breeding.infertile')} value={animal.isInfertile ? t('animalDetail.breeding.yes') : t('animalDetail.breeding.no')} />
                            {!animal.isNeutered && !animal.isInfertile && <InfoItem label={t('animalDetail.breeding.inMating')} value={animal.isInMating ? t('animalDetail.breeding.yes') : t('animalDetail.breeding.no')} />}
                            {!animal.isNeutered && !animal.isInfertile && <InfoItem label={t('animalDetail.breeding.plannedMating')} value={animal.isPlannedMating ? t('animalDetail.breeding.yes') : t('animalDetail.breeding.no')} />}
                            {isFemale && !animal.isNeutered && <InfoItem label={label('isPregnant', 'Pregnant')} value={animal.isPregnant ? t('animalDetail.tabs.yes') : t('animalDetail.tabs.no')} />}
                            {isFemale && !animal.isNeutered && !hidden('isNursing') && <InfoItem label={t('animalDetail.tabs.nursing')} value={animal.isNursing ? t('animalDetail.tabs.yes') : t('animalDetail.tabs.no')} />}
                            {animal.reproductiveStateOverride && (
                                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-400">
                                    <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">{t('animalDetail.breeding.reproductiveStateOverride')}</p>
                                    {animal.reproductiveStateOverrideReason && <p className="text-sm text-purple-900">{animal.reproductiveStateOverrideReason}</p>}
                                </div>
                            )}
                        </div>
                    ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.breeding.noReproductiveStatus')}</p>}
                </InfoCard>
                <InfoCard title={t('animalDetail.breeding.estrusCycleInformation')} icon={<RefreshCw size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {!hidden('heatStatus') && (hasCycleInfo || isFemale) ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.heatStatus && <InfoItem label={t('animalDetail.breeding.heatStatus')} value={animal.heatStatus} />}
                            {animal.lastHeatDate && <InfoItem label={t('animalDetail.tabs.lastHeatDate')} value={formatDate(animal.lastHeatDate)} />}
                            {animal.lastReproductiveEventDate && <InfoItem label={t('animalDetail.tabs.lastReproductiveEventDate')} value={formatDate(animal.lastReproductiveEventDate)} />}
                            {animal.ovulationDate && <InfoItem label={t('animalDetail.tabs.ovulationDate')} value={formatDate(animal.ovulationDate)} />}
                            {animal.estrusCycleLength && <InfoItem label={t('animalDetail.tabs.estrusCycleLength')} value={`${animal.estrusCycleLength} ${t('animalDetail.breeding.days')}`} />}
                            {animal.currentReproductiveEventPhase && <InfoItem label={t('animalDetail.tabs.currentReproductivePhase')} value={animal.currentReproductiveEventPhase} />}
                            {animal.reproductiveEventCycleLength && <InfoItem label={t('animalDetail.tabs.reproductiveEventCycleLength')} value={`${animal.reproductiveEventCycleLength} days`} />}
                        </div>
                    ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.tabs.noEstrusOrCycleInformation')}</p>}
                </InfoCard>
                {/* Mating & Conception */}
                {(animal.matingDate || animal.lastMatingDate || animal.lastConceptionDate || animal.successfulConceptionCount) && (
                    <InfoCard title={t('animalDetail.tabs.matingConceptionHistory')} icon={<RefreshCw size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.matingDate && <InfoItem label={t('animalDetail.tabs.matingDate')} value={formatDate(animal.matingDate)} />}
                            {animal.lastMatingDate && <InfoItem label={t('animalDetail.tabs.lastMatingDate')} value={formatDate(animal.lastMatingDate)} />}
                            {animal.lastConceptionDate && <InfoItem label={t('animalDetail.tabs.lastConceptionDate')} value={formatDate(animal.lastConceptionDate)} />}
                            {animal.successfulConceptionCount && <InfoItem label={t('animalDetail.tabs.successfulConceptions')} value={animal.successfulConceptionCount} />}
                            {animal.unsuccessfulConceptionAttempts && <InfoItem label={t('animalDetail.tabs.unsuccessfulConceptionAttempts')} value={animal.unsuccessfulConceptionAttempts} />}
                        </div>
                    </InfoCard>
                )}
                {/* Pregnancy & Development */}
                {(animal.expectedDueDate || animal.developmentPeriodStart || animal.developmentPeriodLength || animal.expectedDeliveryDate || animal.developmentMethod) && (
                    <InfoCard title={t('animalDetail.tabs.pregnancyDevelopment')} icon={<Leaf size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.expectedDueDate && <InfoItem label={label('expectedDueDate', 'Expected Due Date')} value={formatDate(animal.expectedDueDate)} />}
                            {animal.developmentPeriodStart && <InfoItem label={t('animalDetail.tabs.developmentPeriodStart')} value={formatDate(animal.developmentPeriodStart)} />}
                            {animal.developmentPeriodLength && <InfoItem label={t('animalDetail.tabs.developmentPeriodLength')} value={`${animal.developmentPeriodLength} ${t('animalDetail.breeding.days')}`} />}
                            {animal.expectedDeliveryDate && <InfoItem label={t('animalDetail.tabs.expectedDeliveryDate')} value={formatDate(animal.expectedDeliveryDate)} />}
                            {animal.developmentMethod && <InfoItem label={t('animalDetail.tabs.developmentMethod')} value={animal.developmentMethod} />}
                        </div>
                    </InfoCard>
                )}
                {/* Sire/Male Information - Only show for Male or Intersex/Unknown */}
                {isMale && (
                    <InfoCard title={t('animalDetail.tabs.sireMaleInformation')} icon={<Mars size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        {hasSireInfo ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {animal.fertilityStatus && <InfoItem label={t('animalDetail.tabs.fertilityStatus')} value={animal.fertilityStatus} />}
                                {animal.successfulMatings && <InfoItem label={t('animalDetail.tabs.successfulMatings')} value={animal.successfulMatings} />}
                                {animal.fertilityNotes && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.tabs.notes')}><p className="whitespace-pre-wrap text-sm">{animal.fertilityNotes}</p></InfoItem></div>}
                                {animal.reproductiveClearances && !hidden('reproductiveClearances') && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.tabs.reproductiveClearances')}><p className="whitespace-pre-wrap text-sm">{animal.reproductiveClearances}</p></InfoItem></div>}
                                {animal.reproductiveComplications && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.tabs.reproductiveComplications')}><p className="whitespace-pre-wrap text-sm">{animal.reproductiveComplications}</p></InfoItem></div>}
                            </div>
                        ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.tabs.noSireSpecificFertilityInformation')}</p>}
                    </InfoCard>
                )}
                {/* Dam/Female Information - Only show for Female or Intersex/Unknown */}
                {isFemale && (
                    <InfoCard title={t('animalDetail.tabs.damFemaleInformation')} icon={<Venus size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        {hasDamInfo ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {animal.fertilityStatus && <InfoItem label={t('animalDetail.tabs.fertilityStatus')} value={animal.fertilityStatus} />}
                                {animal.lastDeliveryDate && <InfoItem label={t('animalDetail.tabs.lastDeliveryDate')} value={formatDate(animal.lastDeliveryDate)} />}
                                {animal.deliveryMethod && <InfoItem label={label('deliveryMethod', 'Delivery Method')} value={animal.deliveryMethod} />}
                                {animal.lastReproductiveInterventionDate && <InfoItem label={t('animalDetail.tabs.lastReproductiveIntervention')} value={formatDate(animal.lastReproductiveInterventionDate)} />}
                                {animal.reproductiveHealthNotes && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.tabs.reproductiveHealthNotes')}><p className="whitespace-pre-wrap text-sm">{animal.reproductiveHealthNotes}</p></InfoItem></div>}
                                {animal.reproductiveClearances && !hidden('reproductiveClearances') && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.tabs.reproductiveClearances')}><p className="whitespace-pre-wrap text-sm">{animal.reproductiveClearances}</p></InfoItem></div>}
                                {animal.reproductiveComplications && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.tabs.reproductiveComplications')}><p className="whitespace-pre-wrap text-sm">{animal.reproductiveComplications}</p></InfoItem></div>}
                            </div>
                        ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.tabs.noDamSpecificFertilityInformation')}</p>}
                    </InfoCard>
                )}
                {/* Offspring & Litter Information */}
                {(animal.litterCount || animal.litterSizeBorn || animal.litterSizeWeaned || animal.totalOffspringProduced || animal.viableOffspringCount || animal.offspringCount) && (
                    <InfoCard title={t('animalDetail.tabs.offspringLitterInformation')} icon={<Leaf size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.litterCount && <InfoItem label={label('litterCount', 'Litter Count')} value={animal.litterCount} />}
                            {animal.litterSizeBorn && <InfoItem label={label('litterSizeBorn', 'Litter Size (Born)')} value={animal.litterSizeBorn} />}
                            {animal.litterSizeWeaned && <InfoItem label={label('litterSizeWeaned', 'Litter Size (Weaned)')} value={animal.litterSizeWeaned} />}
                            {animal.stillbornCount && <InfoItem label={label('stillbornCount', 'Stillborn Count')} value={animal.stillbornCount} />}
                            {animal.totalOffspringProduced && <InfoItem label={t('animalDetail.tabs.totalOffspringProduced')} value={animal.totalOffspringProduced} />}
                            {animal.viableOffspringCount && <InfoItem label={t('animalDetail.tabs.viableOffspringCount')} value={animal.viableOffspringCount} />}
                            {animal.offspringCount && <InfoItem label={t('animalDetail.tabs.offspringCount')} value={animal.offspringCount} />}
                            {animal.reproductiveEventOutcome && <InfoItem label={t('animalDetail.tabs.reproductiveEventOutcome')} value={animal.reproductiveEventOutcome} />}
                        </div>
                    </InfoCard>
                )}
                {/* Breeding Records */}
                {animal.breedingRecords && Array.isArray(animal.breedingRecords) && animal.breedingRecords.length > 0 && (
                    <InfoCard title={t('animalDetail.tabs.breedingRecords')} icon={<RefreshCw size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        <div className="space-y-3">
                            {animal.breedingRecords.map((record, idx) => (
                                <div key={record.id || idx} className="p-3 bg-gray-50 dark:bg-dark-surface rounded-lg border border-gray-200 dark:border-dark-border space-y-2">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                        {record.breedingMethod && <div><span className="font-semibold">{t('animalDetail.tabs.method')}</span> {record.breedingMethod}</div>}
                                        {record.matingDate && <div><span className="font-semibold">{t('animalDetail.tabs.matingDate2')}</span> {formatDate(record.matingDate)}</div>}
                                        {record.mate && <div><span className="font-semibold">{t('animalDetail.tabs.mate')}</span> {record.mate}</div>}
                                        {record.outcome && <div><span className="font-semibold">{t('animalDetail.tabs.outcome')}</span> {record.outcome}</div>}
                                        {record.birthEventDate && <div><span className="font-semibold">{t('animalDetail.tabs.birthDate')}</span> {formatDate(record.birthEventDate)}</div>}
                                        {record.litterSizeBorn && <div><span className="font-semibold">{t('animalDetail.tabs.litterSize')}</span> {record.litterSizeBorn}</div>}
                                    </div>
                                    {record.notes && <p className="text-xs text-gray-600 dark:text-dark-text-secondary whitespace-pre-wrap">{record.notes}</p>}
                                </div>
                            ))}
                        </div>
                    </InfoCard>
                )}
                {/* Pregnancy History */}
                {animal.pregnancyHistory && Array.isArray(animal.pregnancyHistory) && animal.pregnancyHistory.length > 0 && (
                    <InfoCard title={t('animalDetail.tabs.pregnancyHistory')} icon={<Leaf size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        <div className="space-y-2">
                            <p className="text-sm text-gray-600 dark:text-dark-text-secondary">{t('animalDetail.breeding.totalConfirmationsCount', { count: animal.pregnancyHistory.length })}</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {animal.pregnancyHistory.map((date, idx) => (
                                    <div key={idx} className="p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/60 rounded text-sm">
                                        <span className="font-semibold">🤰 {t('animalDetail.breeding.confirmed')}:</span> {formatDate(date)}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </InfoCard>
                )}
                {/* Nursing & Dependency */}
                {(animal.nursingStartDate || animal.weaningDate || animal.dependentCareRequired || animal.dependentCareEndDate) && !hidden('nursingStartDate') && (
                    <InfoCard title={t('animalDetail.tabs.nursingDependency')} icon={<Leaf size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.nursingStartDate && <InfoItem label={t('animalDetail.tabs.nursingStartDate')} value={formatDate(animal.nursingStartDate)} />}
                            {animal.weaningDate && <InfoItem label={t('animalDetail.tabs.weaningDate')} value={formatDate(animal.weaningDate)} />}
                            {animal.dependentCareRequired !== undefined && <InfoItem label={t('animalDetail.tabs.dependentCareRequired')} value={animal.dependentCareRequired ? t('animalDetail.tabs.yes') : t('animalDetail.tabs.no')} />}
                            {animal.dependentCareEndDate && <InfoItem label={t('animalDetail.tabs.dependentCareEndDate')} value={formatDate(animal.dependentCareEndDate)} />}
                        </div>
                    </InfoCard>
                )}
                {/* Artificial Reproduction */}
                {(animal.artificialInseminationUsed || animal.artificialReproductionMethod) && !hidden('artificialInseminationUsed') && (
                    <InfoCard title={t('animalDetail.tabs.artificialReproductionMethods')} icon={<Leaf size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.artificialInseminationUsed !== undefined && <InfoItem label={t('animalDetail.tabs.artificialInseminationUsed')} value={animal.artificialInseminationUsed ? t('animalDetail.tabs.yes') : t('animalDetail.tabs.no')} />}
                            {animal.artificialReproductionMethod && <InfoItem label={t('animalDetail.tabs.artificialReproductionMethod')} value={animal.artificialReproductionMethod} />}
                        </div>
                    </InfoCard>
                )}
            </div>
    );
};