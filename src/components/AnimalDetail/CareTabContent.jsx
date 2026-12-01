import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { UtensilsCrossed, Home, Droplets, Thermometer, Scissors, CheckSquare, Sun, Wind, Bug, Activity } from 'lucide-react';
import { formatDate } from '../../utils/dateFormatter';
import { DetailJsonList, parseJsonField, formatScheduleValue } from './utils';
import { InfoCard, InfoItem } from './DashboardComponents';
import { EnclosureCard } from './EnclosureCard';
import { isFieldHiddenForSpecies, getFieldLabel } from '../../utils/speciesFieldTemplates';

// Helper to render tasks
const TaskList = ({ tasks, label }) => {
    const { t } = useTranslation();
    if (!tasks || tasks.length === 0) return null;
    return (
        <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-dark-text-secondary mt-3 mb-1">{label}</h4>
            <div className="space-y-1">
                {tasks.map((task, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs bg-gray-100 dark:bg-dark-surface px-2 py-1.5 rounded border border-gray-200 dark:border-dark-border">
                        <span className="font-medium text-gray-700 dark:text-dark-text-secondary">{task.taskName}</span>
                        <div className="flex items-center gap-2 text-gray-500 dark:text-dark-text-muted">
                            {task.frequencyDays && <span>{t('animalDetail.care.everyDays', { count: task.frequencyDays })}</span>}
                            {task.lastDoneDate && <span>{t('animalDetail.care.lastDoneDate', { date: formatDate(task.lastDoneDate) })}</span>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const CareTabContent = ({ animal, enclosureInfo, isPublic = false }) => {
    const { t } = useTranslation();
    const species = animal.species;
    const hidden = (field) => isFieldHiddenForSpecies(field, species);
    const careFieldKeys = {
        Bedding: 'bedding',
        'Grooming Needs': 'groomingNeeds',
        'Bathing Frequency': 'bathingFrequency',
        'Beak/Hoof/Scale Maintenance': 'beakHoofScaleMaintenance',
        'Skin & Ear Care Needs': 'skinEarCareNeeds',
        'Grooming Notes & Preferences': 'groomingNotes',
        'Grooming Notes': 'groomingNotes',
    };
    const label = (field, def) => {
        const fieldLabel = getFieldLabel(field, species, def);
        const key = careFieldKeys[fieldLabel];
        return key ? t(`animalDetail.care.${key}`) : fieldLabel;
    };

    const animalCareTasks = parseJsonField(animal.animalCareTasks);
    
    // New structured records
    const sheddingRecords = hidden('sheddingRecords') ? [] : parseJsonField(animal.sheddingRecords);
    const moltingRecords = hidden('moltingRecords') ? [] : parseJsonField(animal.moltingRecords);
    const waterParameterChecks = hidden('waterParameterChecks') ? [] : parseJsonField(animal.waterParameterChecks);
    const dietSupplies = parseJsonField(animal.dietSupplies);
    const supplementSupplies = parseJsonField(animal.supplementSupplies);

    const [nutritionSummary, setNutritionSummary] = useState(null);
    const hasNutrition = animal.dietType || animal.feedingSchedule || animal.supplements || dietSupplies.length > 0 || supplementSupplies.length > 0;
    const showNutritionCard = nutritionSummary && (nutritionSummary.counted > 0 || (nutritionSummary.missingNutrition || []).length > 0);
    useEffect(() => {
        if (!animal?.id_public && !animal?._id) return;
        const id = animal.id_public || animal._id;
        apiClient.get(`/animals/${id}/nutrition-summary?days=7`).then(res => setNutritionSummary(res.data)).catch(() => setNutritionSummary(null));
    }, [animal?.id_public, animal?._id]);
    const hasLegacyHousing = animal.housingType || animal.bedding || animal.enrichment;
    const hasEnvironment = animal.temperatureRange || animal.humidity || animal.lighting || animal.noise || animal.lastBulbChange;
    const hasGrooming = animal.groomingNeeds || animal.sheddingLevel;

    const formatFeedingInterval = (hours) => {
        const h = Number(hours);
        if (!h) return null;
        if (h % 24 === 0) return t('animalDetail.care.everyDays', { count: h / 24 });
        if (h < 24) return t('animalDetail.care.everyHours', { count: h });
        return t('animalDetail.care.everyDaysHours', { days: Math.floor(h / 24), hours: h % 24 });
    };

    return (
        <div className="space-y-6">
            {/* Nutrition & Feeding */}
            <InfoCard title={t('animalDetail.care.nutritionAndFeeding')} icon={<UtensilsCrossed size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                {hasNutrition || animal.portionSize || animal.feedingMethod || animal.waterAccess || animal.feedingBehaviorNotes || animal.lastFedDate || animal.feedingIntervalHours ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.dietType && <InfoItem label={t('animalDetail.care.dietType')} value={animal.dietType} />}
                            {animal.feedingSchedule && <InfoItem label={t('animalDetail.care.feedingSchedule')} value={animal.feedingSchedule} />}
                            {animal.portionSize && <InfoItem label={t('animalDetail.care.portionSize')} value={animal.portionSize} />}
                            {animal.feedingMethod && <InfoItem label={t('animalDetail.care.feedingMethod')} value={animal.feedingMethod} />}
                            {animal.feedingLocation && <InfoItem label={t('animalDetail.care.feedingLocation')} value={animal.feedingLocation} />}
                            {animal.waterAccess && <InfoItem label={t('animalDetail.care.waterAccess')} value={animal.waterAccess} />}
                            {animal.lastFedDate && <InfoItem label={t('animalDetail.care.lastFedDate')} value={formatDate(animal.lastFedDate)} />}
                            {animal.feedingIntervalHours && <InfoItem label={t('animalDetail.care.feedingFrequency')} value={formatFeedingInterval(animal.feedingIntervalHours)} />}
                            {animal.supplements && <InfoItem label={t('animalDetail.care.supplements')} value={animal.supplements} />}
                        </div>
                        {(dietSupplies.length > 0 || supplementSupplies.length > 0) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                                {dietSupplies.length > 0 && <DetailJsonList label={t('animalDetail.care.dietSupplies')} data={dietSupplies} renderItem={d => d.name ? `${d.name}${d.quantity != null ? ` (${d.quantity}${d.unit ? ` ${d.unit}` : ''})` : ''}` : t('animalDetail.care.dietSupply')} />}
                                {supplementSupplies.length > 0 && <DetailJsonList label={t('animalDetail.care.supplementSupplies')} data={supplementSupplies} renderItem={s => s.name ? `${s.name}${s.dosage ? ` (${s.dosage})` : ''}${s.quantity != null ? ` • ${s.quantity}${s.unit ? ` ${s.unit}` : ''}` : ''}` : t('animalDetail.care.supplement')} />}
                            </div>
                        )}
                        {animal.feedingBehaviorNotes && <div className="md:col-span-2 lg:col-span-3 pt-2 border-t"><InfoItem label={t('animalDetail.care.feedingBehaviorNotes')}><p className="whitespace-pre-wrap text-sm">{animal.feedingBehaviorNotes}</p></InfoItem></div>}
                    </div>
                ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.care.noNutritionInformation')}</p>}
            </InfoCard>

            {/* Dietary Preferences & Restrictions */}
            {(animal.dietaryRestrictions || animal.dietaryPreferences) && (
                <InfoCard title={t('animalDetail.care.dietaryInformation')} icon={<UtensilsCrossed size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="space-y-4">
                        {animal.dietaryRestrictions && <InfoItem label={t('animalDetail.care.dietaryRestrictions')}><p className="whitespace-pre-wrap text-sm">{animal.dietaryRestrictions}</p></InfoItem>}
                        {animal.dietaryPreferences && <InfoItem label={t('animalDetail.care.dietaryPreferences')}><p className="whitespace-pre-wrap text-sm">{animal.dietaryPreferences}</p></InfoItem>}
                    </div>
                </InfoCard>
            )}

            {/* Enclosure */}
            {enclosureInfo ? (
                <EnclosureCard enclosureInfo={enclosureInfo} />
            ) : (
                <InfoCard title={t('animalDetail.care.enclosure')} icon={<Home size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {isPublic && <p className="mb-3 text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.care.noEnclosureAssignedAnimal')}</p>}
                    {hasLegacyHousing || hasEnvironment ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {animal.housingType && <InfoItem label={t('animalDetail.care.housingType')} value={animal.housingType} />}
                            {animal.bedding && <InfoItem label={label('bedding', t('animalDetail.care.bedding'))} value={animal.bedding} />}
                            {animal.temperatureRange && <InfoItem label={t('animalDetail.care.temperatureRange')} value={animal.temperatureRange} icon={<Thermometer size={14} />} />}
                            {animal.humidity && <InfoItem label={t('animalDetail.care.humidity')} value={animal.humidity} icon={<Wind size={14} />} />}
                        </div>
                    ) : !isPublic && <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.care.noEnclosureAssignedDetails')}</p>}
                </InfoCard>
            )}

            {/* Lighting & Environmental Controls */}
            {(animal.lightingType || animal.lightingSchedule) && (
                <InfoCard title={t('animalDetail.care.lightingAndControls')} icon={<Sun size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {animal.lightingType && <InfoItem label={t('animalDetail.care.lightingType')} value={animal.lightingType} />}
                        {animal.lightingSchedule && <InfoItem label={t('animalDetail.care.lightingSchedule')} value={animal.lightingSchedule} />}
                        {animal.lastBulbChange && <InfoItem label={t('animalDetail.care.lastBulbChange')} value={formatDate(animal.lastBulbChange)} />}
                    </div>
                </InfoCard>
            )}

            {/* Noise & Sound Environment */}
            {(animal.noiseToleranceLevel || animal.soundPreferences) && (
                <InfoCard title={t('animalDetail.care.noiseAndSoundEnvironment')} icon={<Wind size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {animal.noiseToleranceLevel && <InfoItem label={t('animalDetail.care.noiseToleranceLevel')} value={animal.noiseToleranceLevel} />}
                        {animal.soundPreferences && <InfoItem label={t('animalDetail.care.soundPreferences')} value={animal.soundPreferences} />}
                    </div>
                </InfoCard>
            )}

            {/* Enrichment & Environmental Maintenance */}
            {(animal.enrichment || animal.enrichmentNeeds || animal.enrichmentFrequency) && (
                <InfoCard title={t('animalDetail.care.enrichmentAndEnvironmentalMaintenance')} icon={<Activity size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {animal.enrichment && <InfoItem label={t('animalDetail.care.currentEnrichment')} value={animal.enrichment} />}
                        {animal.enrichmentFrequency && <InfoItem label={t('animalDetail.care.enrichmentRotationFrequency')} value={animal.enrichmentFrequency} />}
                        {animal.enrichmentNeeds && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.enrichmentNeeds')}><p className="whitespace-pre-wrap text-sm">{animal.enrichmentNeeds}</p></InfoItem></div>}
                        {animal.environmentNotes && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.environmentNotes')}><p className="whitespace-pre-wrap text-sm">{animal.environmentNotes}</p></InfoItem></div>}
                    </div>
                </InfoCard>
            )}

            {/* Cleaning & Maintenance Schedule */}
            {(animal.spotCleaningFrequency || animal.deepCleaningFrequency || animal.cleaningChecklist || animal.maintenanceTasksDue) && (
                <InfoCard title={t('animalDetail.care.cleaningAndMaintenanceSchedule')} icon={<Scissors size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {animal.spotCleaningFrequency && <InfoItem label={t('animalDetail.care.spotCleaningFrequency')} value={animal.spotCleaningFrequency} />}
                        {animal.deepCleaningFrequency && <InfoItem label={t('animalDetail.care.deepCleaningFrequency')} value={animal.deepCleaningFrequency} />}
                        {animal.cleaningChecklist && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.cleaningChecklist')}><p className="whitespace-pre-wrap text-sm">{animal.cleaningChecklist}</p></InfoItem></div>}
                        {animal.maintenanceTasksDue && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.maintenanceTasksDue')}><p className="whitespace-pre-wrap text-sm">{animal.maintenanceTasksDue}</p></InfoItem></div>}
                    </div>
                </InfoCard>
            )}

            {/* Detailed Grooming */}
            {((animal.groomingNeeds || (!hidden('sheddingLevel') && animal.sheddingLevel) || (!hidden('brushingFrequency') && animal.brushingFrequency) || animal.bathingFrequency || (!hidden('coatCareNotes') && animal.coatCareNotes) || animal.nailCareRequirements || animal.beakHoofScaleMaintenance || animal.skinEarCareNeeds || (!hidden('dentalCareRequirements') && animal.dentalCareRequirements) || animal.groomingNotes || formatScheduleValue(animal.groomingSchedule) || (!hidden('brushingSchedule') && formatScheduleValue(animal.brushingSchedule)) || formatScheduleValue(animal.bathingSchedule) || formatScheduleValue(animal.specializedCareSchedule) || formatScheduleValue(animal.nailCareSchedule) || formatScheduleValue(animal.beakHoofScaleSchedule) || formatScheduleValue(animal.skinEarCareSchedule) || (!hidden('dentalCareSchedule') && formatScheduleValue(animal.dentalCareSchedule)))) && (
                <InfoCard title={t('animalDetail.care.groomingAndPersonalCare')} icon={<Scissors size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {animal.groomingNeeds && <InfoItem label={label('groomingNeeds', t('animalDetail.care.groomingNeeds'))} value={animal.groomingNeeds} />}
                        {formatScheduleValue(animal.groomingSchedule, t) && <InfoItem label={t('animalDetail.care.groomingSchedule')} value={formatScheduleValue(animal.groomingSchedule, t)} />}
                        {animal.sheddingLevel && !hidden('sheddingLevel') && <InfoItem label={t('animalDetail.care.sheddingLevel')} value={animal.sheddingLevel} />}
                        {animal.brushingFrequency && !hidden('brushingFrequency') && <InfoItem label={t('animalDetail.care.brushingFrequency')} value={animal.brushingFrequency} />}
                        {!hidden('brushingSchedule') && formatScheduleValue(animal.brushingSchedule, t) && <InfoItem label={t('animalDetail.care.brushingSchedule')} value={formatScheduleValue(animal.brushingSchedule, t)} />}
                        {animal.bathingFrequency && <InfoItem label={label('bathingFrequency', t('animalDetail.care.bathingFrequency'))} value={animal.bathingFrequency} />}
                        {formatScheduleValue(animal.bathingSchedule, t) && <InfoItem label={t('animalDetail.care.bathingSchedule')} value={formatScheduleValue(animal.bathingSchedule, t)} />}
                        {animal.nailCareRequirements && <InfoItem label={t('animalDetail.care.nailCareRequirements')} value={animal.nailCareRequirements} />}
                        {formatScheduleValue(animal.nailCareSchedule, t) && <InfoItem label={t('animalDetail.care.nailCareSchedule')} value={formatScheduleValue(animal.nailCareSchedule, t)} />}
                        {animal.beakHoofScaleMaintenance && <InfoItem label={label('beakHoofScaleMaintenance', t('animalDetail.care.beakHoofScaleMaintenance'))} value={animal.beakHoofScaleMaintenance} />}
                        {formatScheduleValue(animal.beakHoofScaleSchedule, t) && <InfoItem label={t('animalDetail.care.beakHoofScaleSchedule')} value={formatScheduleValue(animal.beakHoofScaleSchedule, t)} />}
                        {animal.skinEarCareNeeds && <InfoItem label={label('skinEarCareNeeds', t('animalDetail.care.skinEarCareNeeds'))} value={animal.skinEarCareNeeds} />}
                        {formatScheduleValue(animal.skinEarCareSchedule, t) && <InfoItem label={t('animalDetail.care.skinEarCareSchedule')} value={formatScheduleValue(animal.skinEarCareSchedule, t)} />}
                        {animal.dentalCareRequirements && !hidden('dentalCareRequirements') && <InfoItem label={t('animalDetail.care.dentalCareRequirements')} value={animal.dentalCareRequirements} />}
                        {!hidden('dentalCareSchedule') && formatScheduleValue(animal.dentalCareSchedule, t) && <InfoItem label={t('animalDetail.care.dentalCareSchedule')} value={formatScheduleValue(animal.dentalCareSchedule, t)} />}
                        {formatScheduleValue(animal.specializedCareSchedule, t) && <InfoItem label={t('animalDetail.care.specializedCareSchedule')} value={formatScheduleValue(animal.specializedCareSchedule, t)} />}
                        {animal.coatCareNotes && !hidden('coatCareNotes') && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.coatCareNotes')}><p className="whitespace-pre-wrap text-sm">{animal.coatCareNotes}</p></InfoItem></div>}
                        {animal.groomingNotes && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={label('groomingNotes', t('animalDetail.care.groomingNotes'))}><p className="whitespace-pre-wrap text-sm">{animal.groomingNotes}</p></InfoItem></div>}
                    </div>
                </InfoCard>
            )}

            {/* Special Care & Health Monitoring */}
            {(animal.specialCareRequirements || animal.specialCareNeeds || animal.healthMonitoringNotes || animal.additionalSpecialRequirements || formatScheduleValue(animal.specialCareSchedule) || formatScheduleValue(animal.healthMonitoringSchedule)) && (
                <InfoCard title={t('animalDetail.care.specialCareAndHealthMonitoring')} icon={<Droplets size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {animal.specialCareRequirements && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.specialCareRequirements')}><p className="whitespace-pre-wrap text-sm">{animal.specialCareRequirements}</p></InfoItem></div>}
                        {animal.specialCareNeeds && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.specialCareNeeds')}><p className="whitespace-pre-wrap text-sm">{animal.specialCareNeeds}</p></InfoItem></div>}
                        {formatScheduleValue(animal.specialCareSchedule, t) && <InfoItem label={t('animalDetail.care.specialCareSchedule')} value={formatScheduleValue(animal.specialCareSchedule, t)} />}
                        {animal.healthMonitoringNotes && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.healthMonitoringNotes')}><p className="whitespace-pre-wrap text-sm">{animal.healthMonitoringNotes}</p></InfoItem></div>}
                        {formatScheduleValue(animal.healthMonitoringSchedule, t) && <InfoItem label={t('animalDetail.care.specialObservationsSchedule')} value={formatScheduleValue(animal.healthMonitoringSchedule, t)} />}
                        {animal.additionalSpecialRequirements && <div className="md:col-span-2 lg:col-span-3"><InfoItem label={t('animalDetail.care.additionalSpecialRequirements')}><p className="whitespace-pre-wrap text-sm">{animal.additionalSpecialRequirements}</p></InfoItem></div>}
                    </div>
                </InfoCard>
            )}

            {showNutritionCard && (
                <InfoCard title={t('animalDetail.care.optionalNutrition')} icon={<UtensilsCrossed size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <p className="text-sm">{t('animalDetail.care.perDayKcal', { amount: nutritionSummary.perDayKcal })} {nutritionSummary.targetKcal ? ` / ${t('animalDetail.care.targetKcal', { amount: nutritionSummary.targetKcal, percent: nutritionSummary.percentOfTarget })}` : ''}</p>
                    {(nutritionSummary.missingNutrition || []).length > 0 && <p className="text-xs text-gray-500">{t('animalDetail.care.missingNutrition')}: {nutritionSummary.missingNutrition.join(', ')}</p>}
                </InfoCard>
            )}
            <InfoCard title={t('animalDetail.care.scheduledTasks')} icon={<Activity size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                <TaskList tasks={animalCareTasks} label={t('animalDetail.care.animalSpecificTasks')} />
                {animalCareTasks.length === 0 && <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.care.noScheduledCareTasks')}</p>}
            </InfoCard>

            {/* Shedding History */}
            {!hidden('sheddingRecords') && (
            <InfoCard title={t('animalDetail.care.sheddingHistory')} icon={<Bug size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                {sheddingRecords.length > 0 ? (
                    <DetailJsonList label="" data={sheddingRecords.filter(Boolean)} renderItem={r => `${formatDate(r.date)} ${r.notes ? `- ${r.notes}` : ''}`} />
                ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.care.noSheddingRecords')}</p>}
            </InfoCard>
            )}

            {/* Molting History */}
            {!hidden('moltingRecords') && (
            <InfoCard title={t('animalDetail.care.moltingHistory')} icon={<Bug size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                {moltingRecords.length > 0 ? (
                    <DetailJsonList label="" data={moltingRecords.filter(Boolean)} renderItem={r => `${formatDate(r.date)} ${r.notes ? `- ${r.notes}` : ''}`} />
                ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.care.noMoltingRecords')}</p>}
            </InfoCard>
            )}

            {/* Water Quality Checks */}
            {!hidden('waterParameterChecks') && (
            <InfoCard title={t('animalDetail.care.waterQualityChecks')} icon={<Droplets size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                {waterParameterChecks.length > 0 ? (
                    <DetailJsonList label="" data={waterParameterChecks.filter(Boolean)} renderItem={r => `${formatDate(r.date)} - ${t('animalDetail.care.waterParameterPh')}: ${r.ph}, ${t('animalDetail.care.waterParameterAmmonia')}: ${r.ammonia}`} />
                ) : <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.care.noWaterQualityRecords')}</p>}
            </InfoCard>
            )}
        </div>
    );
};
