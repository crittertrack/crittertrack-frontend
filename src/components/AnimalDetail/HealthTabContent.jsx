import React from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Microscope, HeartPulse, Stethoscope, AlertTriangle, Activity, Scale } from 'lucide-react';
import { formatDate } from '../../utils/dateFormatter';
import { computeIsInTreatment, remapLegacyHealthStatus } from '../../utils/medicalStatus';
import { DetailJsonList } from './utils';
import { InfoCard, InfoItem, StructuredClearanceItem } from './DashboardComponents';
import { isFieldHiddenForSpecies } from '../../utils/speciesFieldTemplates';
import MedicationDoseHistory from './MedicationDoseHistory';
import { withCategory } from '../../utils/healthCategories';
import VetReportButton from '../shared/VetReportButton';
import { everyLabel } from '../../utils/vetReportContent';

// Helper to parse fields that might be JSON strings or arrays
const parseHealthRecords = (data) => {
    if (!data) return [];
    let records = [];
    if (typeof data === 'string') {
        try {
            records = JSON.parse(data);
        } catch (e) {
            return [];
        }
    } else {
        records = data;
    }
    if (Array.isArray(records)) return records.filter(Boolean); // Filter out null/undefined entries
    return [];
};

const HEALTH_STATUS_KEYS = {
    Healthy: 'healthy',
    Monitoring: 'monitoring',
    Concern: 'concern',
    'Under Observation': 'underObservation',
    'Under Treatment': 'underTreatment',
    Quarantined: 'quarantined',
    Critical: 'critical',
    Unknown: 'unknown',
};

const QUARANTINE_TYPE_KEYS = {
    'Preventive - New Arrival': 'newArrival',
    'Preventive - Intake': 'intake',
    'Medical - Illness/URI': 'illness',
    'Medical - Contagious Disease': 'contagiousDisease',
    'Medical - Recovery': 'recovery',
    'Behavioral - Aggression': 'aggression',
    'Behavioral - Fear/Stress': 'fearStress',
    Other: 'other',
};

const getHealthStatusLabel = (status, t) => {
    const key = HEALTH_STATUS_KEYS[status];
    return key ? t(`animalDetail.healthStatuses.${key}`) : status;
};

const getQuarantineTypeLabel = (type, t) => {
    const key = QUARANTINE_TYPE_KEYS[type];
    return key ? t(`health.quarantineTypes.${key}`) : type;
};

const StatusIndicator = ({ status, t }) => {
    const statusStyles = {
        'Healthy': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300',
        'Monitoring': 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
        'Concern': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
        'Under Observation': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
        'Under Treatment': 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
        'Quarantined': 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
        'Critical': 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
        'Unknown': 'bg-gray-100 dark:bg-dark-surface text-gray-800 dark:text-dark-text',
    };
    const style = statusStyles[status] || statusStyles['Unknown'];
    return <span className={`px-2 py-1 text-xs font-bold rounded-full ${style}`}>{getHealthStatusLabel(status, t)}</span>;
};

export const HealthTabContent = ({ animal, isPublic = false }) => {
    const { t } = useTranslation();
    const species = animal.species;
    const hidden = (field) => isFieldHiddenForSpecies(field, species);

    const vaccinations = hidden('vaccinations') ? [] : parseHealthRecords(animal.vaccinations);
    const dewormingRecords = hidden('dewormingRecords') ? [] : parseHealthRecords(animal.dewormingRecords);
    const parasiteControl = parseHealthRecords(animal.parasiteControl);
    // Older records hold plain text here.
    const parasiteSchedule = parseHealthRecords(animal.parasitePreventionSchedule);
    const parasiteScheduleText = typeof animal.parasitePreventionSchedule === 'string' && parasiteSchedule.length === 0 && animal.parasitePreventionSchedule.trim() !== '[]' ? animal.parasitePreventionSchedule : '';
    const medicalProcedures = parseHealthRecords(animal.medicalProcedures);
    const labResults = parseHealthRecords(animal.labResults || animal.laboratoryResults);
    const medicalConditions = parseHealthRecords(animal.medicalConditions);
    const allergies = hidden('allergies') ? [] : parseHealthRecords(animal.allergies);
    const medications = parseHealthRecords(animal.medications);
    const vetVisits = parseHealthRecords(animal.vetVisits);

    const hasPreventiveCare = vaccinations.length > 0 || dewormingRecords.length > 0 || parasiteControl.length > 0 || parasiteSchedule.length > 0 || !!parasiteScheduleText;
    const hasProcedures = medicalProcedures.length > 0 || labResults.length > 0;
    const hasActiveRecords = medicalConditions.length > 0 || allergies.length > 0 || medications.length > 0;
    const hasVetCare = animal.primaryVet || vetVisits.length > 0;
    const hasClearances = animal.healthStatus || (!hidden('spayNeuterDate') && animal.spayNeuterDate) || (!hidden('heartwormStatus') && animal.heartwormStatus) || (!hidden('hipElbowScores') && animal.hipElbowScores) || (!hidden('eyeClearance') && animal.eyeClearance) || (!hidden('cardiacClearance') && animal.cardiacClearance) || (!hidden('dentalRecords') && animal.dentalRecords) || animal.geneticTestResults || animal.chronicConditions;

    // Check for active medical situations based on the proposed data model
    const isQuarantined = animal.quarantineStatus?.active === true;
    // isInTreatment is derived from active medications/critical conditions (see medicalStatus.js),
    // matching the same computation the backend persists on animal.isInTreatment.
    const isUnderTreatment = computeIsInTreatment({ medications: animal.medications, medicalConditions: animal.medicalConditions });

    // healthStatus is derived server-side from quarantine/treatment/medications/conditions/
    // allergies (see utils/healthStatusSync.js's computeHealthStatus) \u2014 healthStatusOverride,
    // if set, takes precedence, same as the header pill in AnimalModalV2/ViewAnimalModalV2.
    const calculatedHealthStatus = remapLegacyHealthStatus(animal.healthStatusOverride || animal.healthStatus) || 'Healthy';

    return (
        <div className="space-y-6">
                {!isPublic && <div className="flex justify-end"><VetReportButton animal={animal} /></div>}
                <InfoCard title={t('animalDetail.health.statusAndPreventiveCare')} icon={<Shield size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    <div className="pb-3 border-b border-gray-200 dark:border-dark-border space-y-3">
                        <InfoItem label={t('animalDetail.health.overallHealthStatus')}>
                            <StatusIndicator status={calculatedHealthStatus} t={t} />
                        </InfoItem>
                        {animal.healthStatusOverride && (
                            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-400">
                                <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">{t('animalDetail.health.healthStatusOverride')}</p>
                                <p className="text-sm text-purple-900">{getHealthStatusLabel(animal.healthStatusOverride, t)}</p>
                                {animal.healthStatusOverrideNotes && <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">{animal.healthStatusOverrideNotes}</p>}
                            </div>
                        )}
                        {isQuarantined && (
                            <div className="flex items-center gap-2 p-2 bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-400">
                                <AlertTriangle size={16} className="text-orange-500" />
                                <div className="text-xs">
                                    <p className="font-semibold text-orange-700 dark:text-orange-300">⚠️ {t('animalDetail.health.currentlyQuarantined')}</p>
                                    <p className="text-gray-600 dark:text-dark-text-secondary">{animal.quarantineStatus.reason || t('animalDetail.health.noReasonSpecified')}</p>
                                    {animal.quarantineStatus.endDate && <p className="text-gray-500 dark:text-dark-text-muted">{t('animalDetail.health.untilDate', { date: formatDate(animal.quarantineStatus.endDate) })}</p>}
                                </div>
                            </div>
                        )}
                        {isUnderTreatment && !isQuarantined && (
                             <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400">
                                <Activity size={16} className="text-blue-500" />
                                 <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">{t('animalDetail.health.underActiveTreatment')}</p>
                            </div>
                        )}
                    </div>
                    {hasPreventiveCare ? (
                        <>
                            {(parasiteSchedule.length > 0 || parasiteScheduleText) && (
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 rounded mb-4">
                                    <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-2">📅 {t('animalDetail.health.upcomingPreventionSchedule')}</p>
                                    {parasiteScheduleText && <p className="text-sm text-blue-900 dark:text-blue-200">{parasiteScheduleText}</p>}
                                    {parasiteSchedule.map((item, i) => (
                                        <p key={i} className="text-sm text-blue-900 dark:text-blue-200">
                                            {[item.treatment, item.startDate && t('animalDetail.health.fromDate', { date: formatDate(item.startDate) }), everyLabel(item.interval, item.intervalUnit)].filter(Boolean).join(' – ')}
                                        </p>
                                    ))}
                                </div>
                            )}
                            {vaccinations.length > 0 && <DetailJsonList label={t('animalDetail.health.vaccinations')} data={vaccinations} renderItem={v => `${v.name} ${v.date ? `(${formatDate(v.date)})` : ''}`} />}
                            {dewormingRecords.length > 0 && <DetailJsonList label={t('animalDetail.health.dewormingRecords')} data={dewormingRecords} renderItem={r => `${r.medication} ${r.date ? `(${formatDate(r.date)})` : ''}`} />}
                            {parasiteControl.length > 0 && <DetailJsonList label={t('animalDetail.health.parasiteControl')} data={parasiteControl} renderItem={r => `${r.treatment || r.name || r.medication || t('animalList.unknown')} ${r.date ? `(${formatDate(r.date)})` : ''}`} />}
                        </>
                    ) : (
                        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.health.noPreventiveCareRecords')}</p>
                    )}

                    {/* Quarantine Details - Inside Health Status Card */}
                    {(() => {
                        if (animal.quarantineDetails || animal.quarantineStatus) {
                            const quarantine = animal.quarantineDetails || animal.quarantineStatus || {};
                            const status = quarantine.status || (quarantine.active ? 'Quarantine' : 'None');
                            
                            if (!status || status === 'None') {
                                return null;
                            }
                            
                            return (
                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-border">
                                    <p className="text-xs font-semibold text-orange-700 dark:text-orange-300 mb-3">{t('animalDetail.health.quarantineInformation')}</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <InfoItem
                                            label={t('animalDetail.health.status')}
                                            value={status === 'Quarantine' ? t('health.quarantine') : status === 'Isolation' ? t('health.isolation') : status}
                                        />
                                        {(quarantine.type || quarantine.reason) && (
                                            <InfoItem
                                                label={t('animalDetail.health.typeReason')}
                                                value={quarantine.type ? getQuarantineTypeLabel(quarantine.type, t) : quarantine.reason || t('animalDetail.health.notSpecified')}
                                            />
                                        )}
                                        {quarantine.reason && (
                                            <InfoItem label={t('animalDetail.health.details')} value={quarantine.reason} />
                                        )}
                                        {quarantine.startDate && (
                                            <InfoItem label={t('animalDetail.health.startDate')} value={formatDate(quarantine.startDate)} />
                                        )}
                                        {quarantine.endDate && (
                                            <InfoItem label={t('animalDetail.health.endDate')} value={formatDate(quarantine.endDate)} />
                                        )}
                                    </div>
                                </div>
                            );
                        }
                        return null;
                    })()}
                </InfoCard>

                {/* Quarantine Information - REMOVED - Now inside Health Status Card */}

                <InfoCard title={t('animalDetail.health.proceduresAndDiagnostics')} icon={<Microscope size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {hasProcedures ? (
                        <>
                            {medicalProcedures.length > 0 && <DetailJsonList label={t('animalDetail.health.medicalProcedures')} data={medicalProcedures.filter(Boolean)} renderItem={p => `${p.name} ${p.date ? `(${formatDate(p.date)})` : ''}`} />}
                            {labResults.length > 0 && <DetailJsonList label={t('animalDetail.health.laboratoryResults')} data={labResults.filter(Boolean)} renderItem={r => `${r.testName} - ${r.result} ${r.date ? `(${formatDate(r.date)})` : ''}`} />}
                        </>
                    ) : (
                        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.health.noProceduresOrDiagnosticsRecorded')}</p>
                    )}
                </InfoCard>
            <InfoCard title={t('animalDetail.health.activeMedicalRecords')} icon={<HeartPulse size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {hasActiveRecords ? (
                         <>
                            {medicalConditions.length > 0 && <DetailJsonList label={t('animalDetail.health.medicalConditions')} data={medicalConditions.filter(Boolean)} renderItem={item => withCategory(t, item.category, item.condition || item.name)} />}
                            {allergies.length > 0 && <DetailJsonList label={t('animalDetail.health.allergies')} data={allergies.filter(Boolean)} renderItem={item => `${item.allergen || item.name}`} />}
                            {medications.length > 0 && <DetailJsonList label={t('animalDetail.health.currentMedications')} data={medications.filter(Boolean)} renderItem={item => {
                                const parts = [item.name || item.medication];
                                if (item.reason) parts.push(item.reason);
                                if (item.dose) parts.push(item.dose);
                                if (item.intervalValue && item.intervalUnit) {
                                    const intervalUnit = { hours: 'h', days: 'd', weeks: 'w', months: 'mo' }[item.intervalUnit] || item.intervalUnit;
                                    parts.push(t('health.intervalEvery', { count: item.intervalValue, unit: intervalUnit }));
                                }
                                if (item.startDate) parts.push(t('animalDetail.health.fromDate', { date: formatDate(item.startDate) }));
                                if (item.stopDate) parts.push(t('animalDetail.health.toDate', { date: formatDate(item.stopDate) }));
                                let text = parts.filter(Boolean).join(' \u2013 ');
                                if (item.notes) text += ` (${item.notes})`;
                                return text;
                            }} />}
                        </>
                    ) : (
                         <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.health.noActiveMedicalRecords')}</p>
                    )}
                </InfoCard>
            {/* Owner-only dose history (given / skipped / missed); renders nothing until a dose was reminded */}
            {!isPublic && animal.id_public && medications.length > 0 && <MedicationDoseHistory animalId={animal.id_public} />}
            <InfoCard title={t('animalDetail.health.veterinaryCare')} icon={<Stethoscope size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {hasVetCare ? (
                        <>
                            {animal.primaryVet && <InfoItem label={t('animalDetail.health.primaryVeterinarian')} value={animal.primaryVet} />}
                            {vetVisits.length > 0 && <DetailJsonList label={t('animalDetail.health.veterinaryVisits')} data={vetVisits.filter(Boolean)} renderItem={v => `${v.reason} ${v.date ? `(${formatDate(v.date)})` : ''}`} />}
                        </>
                    ) : (
                        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.health.noVeterinaryInformation')}</p>
                    )}
                </InfoCard>
            <InfoCard title={t('animalDetail.health.healthClearancesAndScreening')} icon={<HeartPulse size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {!hasClearances && (!animal.healthClearances || animal.healthClearances.length === 0) ? (
                        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.health.noHealthClearancesRecorded')}</p>
                    ) : (
                        <div className="space-y-3">
                            {/* Structured Health Clearances */}
                            {animal.healthClearances && animal.healthClearances.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary uppercase">{t('animalDetail.health.clearances')}</p>
                                    {animal.healthClearances.map((clearance, i) => (
                                        <StructuredClearanceItem 
                                            key={i}
                                            test={clearance.clearanceType} 
                                            score={clearance.result} 
                                            date={clearance.dateIssued} 
                                            certId={clearance.certificateId}
                                            notes={clearance.notes}
                                            dateLabel={t('animalDetail.health.date')}
                                            idLabel={t('animalDetail.health.id')}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* Legacy Fields */}
                            {((!hidden('spayNeuterDate') && animal.spayNeuterDate) || (!hidden('heartwormStatus') && animal.heartwormStatus) || (!hidden('hipElbowScores') && animal.hipElbowScores) || (!hidden('eyeClearance') && animal.eyeClearance) ||
                              (!hidden('cardiacClearance') && animal.cardiacClearance) || (!hidden('dentalRecords') && animal.dentalRecords) || animal.geneticTestResults || animal.chronicConditions) && (
                                <div className="pt-2 border-t">
                                    {!hidden('spayNeuterDate') && animal.spayNeuterDate && <InfoItem label={t('animalDetail.health.spayNeuterDate')} value={formatDate(animal.spayNeuterDate)} />}
                                    {!hidden('heartwormStatus') && animal.heartwormStatus && <InfoItem label={t('animalDetail.health.heartwormStatus')} value={animal.heartwormStatus} />}
                                    {!hidden('hipElbowScores') && animal.hipElbowScores && <InfoItem label={t('animalDetail.health.hipElbowScores')} value={animal.hipElbowScores} />}
                                    {!hidden('eyeClearance') && animal.eyeClearance && <InfoItem label={t('animalDetail.health.eyeClearance')} value={animal.eyeClearance} />}
                                    {!hidden('cardiacClearance') && animal.cardiacClearance && <InfoItem label={t('animalDetail.health.cardiacClearance')} value={animal.cardiacClearance} />}
                                    {!hidden('dentalRecords') && animal.dentalRecords && <InfoItem label={t('animalDetail.health.dentalRecords')} value={animal.dentalRecords} />}
                                    {animal.geneticTestResults && <InfoItem label={t('animalDetail.health.geneticTestResults')} value={animal.geneticTestResults} />}
                                    {animal.chronicConditions && <InfoItem label={t('animalDetail.health.chronicConditions')} value={animal.chronicConditions} />}
                                </div>
                            )}
                        </div>
                    )}
                </InfoCard>
                {/* End of Life Card */}
                <InfoCard title={t('animalDetail.health.endOfLifeInformation')} icon={<Scale size={18} className="text-gray-400 dark:text-dark-text-muted" />}>
                    {(animal.deceasedDate || animal.causeOfDeath || animal.deathCategory || animal.necropsyResults || animal.endOfLifeCareNotes) ? (
                        <div className="space-y-3">
                            {animal.deceasedDate && <InfoItem label={animal.status === 'Culled' ? t('animalDetail.health.culledDate') : t('animalDetail.health.deceasedDate')} value={formatDate(animal.deceasedDate)} />}
                            {(animal.causeOfDeath || animal.deathCategory) && <InfoItem label={t('animalDetail.health.causeOfDeath')} value={withCategory(t, animal.deathCategory, animal.causeOfDeath)} />}
                            {animal.necropsyResults && <InfoItem label={t('animalDetail.health.necropsyResults')} value={animal.necropsyResults} />}
                            {animal.endOfLifeCareNotes && <InfoItem label={t('animalDetail.health.endOfLifeCareNotes')}>
                                <p className="whitespace-pre-wrap">{animal.endOfLifeCareNotes}</p>
                            </InfoItem>}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400 dark:text-dark-text-muted">{t('animalDetail.health.noEndOfLifeInformationRecorded')}</p>
                    )}
                </InfoCard>
            </div>
    );
};