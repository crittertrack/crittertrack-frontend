
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
    MessageSquare,
    Activity,
    AlertTriangle,
    CheckSquare,
    Dumbbell
} from 'lucide-react';

import { formatScheduleValue } from './utils';
import { InfoCard, InfoItem } from './DashboardComponents';
import { isFieldHiddenForSpecies } from '../../utils/speciesFieldTemplates';

export const BehaviorTabContent = ({ animal }) => {
    const { t } = useTranslation();

    const species = animal.species;
    const hidden = (field) => isFieldHiddenForSpecies(field, species);

    // General behavior information
    const hasBehavior =
        animal.temperament ||
        animal.handlingTolerance ||
        animal.socialStructure ||
        animal.handlingNotes ||
        animal.socializationNotes;

    // Activity and training information
    const hasActivity =
        (!hidden('exerciseRequirements') && animal.exerciseRequirements) ||
        (!hidden('dailyExerciseMinutes') && animal.dailyExerciseMinutes) ||
        (!hidden('trainingLevel') && animal.trainingLevel) ||
        (!hidden('trainingDisciplines') && animal.trainingDisciplines) ||
        (!hidden('workingRole') && animal.workingRole) ||
        (!hidden('certifications') && animal.certifications) ||
        animal.activityCycle;

    // Training status
    const hasTraining =
        (!hidden('crateTrained') && animal.crateTrained) ||
        (!hidden('litterTrained') && animal.litterTrained) ||
        (!hidden('leashTrained') && animal.leashTrained) ||
        (!hidden('freeFlightTrained') && animal.freeFlightTrained);

    // Known behavioral issues
    const hasKnownIssues =
        animal.behavioralIssues ||
        animal.biteHistory ||
        animal.reactivityNotes;

    // Training schedules
    const trainingSchedules = [
        { key: 'exerciseSchedule', labelKey: 'dailyExercise' },
        { key: 'crateTrainingSchedule', labelKey: 'crateTraining' },
        { key: 'litterTrainingSchedule', labelKey: 'litterTraining' },
        { key: 'leashTrainingSchedule', labelKey: 'leashTraining' },
        { key: 'freeFlightTrainingSchedule', labelKey: 'freeFlightTraining' },
        { key: 'workingRoleTrainingSchedule', labelKey: 'workingRoleTraining' },
        { key: 'behavioralIssueTrainingSchedule', labelKey: 'behavioralIssueTraining' },
        { key: 'reactivityTrainingSchedule', labelKey: 'reactivityTraining' },
        { key: 'flightRiskTrainingSchedule', labelKey: 'flightRiskTraining' },
    ].filter(def =>
        !hidden(def.key) &&
        formatScheduleValue(animal[def.key], t)
    );

    // Quick assessment
    const behavioralTemperament = animal.behavioralTemperament;
    const confidence = animal.confidence;
    const handling = animal.handling;
    const activity = animal.activity;

    const hasQuickAssessmentData =
        behavioralTemperament ||
        confidence ||
        handling ||
        activity;

    return (
        <div className="space-y-6">

            {/* Quick Assessment */}
            {hasQuickAssessmentData && (
                <InfoCard
                    title={t('animalDetail.behavior.quickAssessment')}
                    icon={<Activity size={18} className="text-gray-400 dark:text-dark-text-muted" />}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">

                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">
                                {t('animalForm.behavioralTemperament')}
                            </label>
                            <span className={`text-sm ${behavioralTemperament ? 'text-gray-900 dark:text-dark-text' : 'text-gray-400 dark:text-dark-text-muted'}`}>
                                {behavioralTemperament || t('animalForm.notAvailable')}
                            </span>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">
                                {t('animalForm.confidence')}
                            </label>
                            <span className={`text-sm ${confidence ? 'text-gray-900 dark:text-dark-text' : 'text-gray-400 dark:text-dark-text-muted'}`}>
                                {confidence || t('animalForm.notAvailable')}
                            </span>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">
                                {t('animalForm.handling')}
                            </label>
                            <span className={`text-sm ${handling ? 'text-gray-900 dark:text-dark-text' : 'text-gray-400 dark:text-dark-text-muted'}`}>
                                {handling || t('animalForm.notAvailable')}
                            </span>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text-secondary mb-1">
                                {t('animalForm.activityLevel')}
                            </label>
                            <span className={`text-sm ${activity ? 'text-gray-900 dark:text-dark-text' : 'text-gray-400 dark:text-dark-text-muted'}`}>
                                {activity || t('animalForm.notAvailable')}
                            </span>
                        </div>

                    </div>
                </InfoCard>
            )}

            {/* Temperament and Social */}
            <InfoCard
                title={t('animalDetail.behavior.temperamentAndSocial')}
                icon={<MessageSquare size={18} className="text-gray-400 dark:text-dark-text-muted" />}
            >
                {hasBehavior ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                        {animal.temperament && (
                            <InfoItem
                                label={t('animalDetail.behavior.temperament')}
                                value={animal.temperament}
                            />
                        )}

                        {animal.handlingTolerance && (
                            <InfoItem
                                label={t('animalDetail.behavior.handlingTolerance')}
                                value={animal.handlingTolerance}
                            />
                        )}

                        {animal.socialStructure && (
                            <InfoItem
                                label={t('animalDetail.behavior.socialStructure')}
                                value={animal.socialStructure}
                            />
                        )}

                        {animal.handlingNotes && (
                            <div className="md:col-span-2 lg:col-span-3">
                                <InfoItem label={t('animalDetail.behavior.handlingNotes')}>
                                    <p className="whitespace-pre-wrap text-sm">
                                        {animal.handlingNotes}
                                    </p>
                                </InfoItem>
                            </div>
                        )}

                        {animal.socializationNotes && (
                            <div className="md:col-span-2 lg:col-span-3">
                                <InfoItem label={t('animalDetail.behavior.socializationNotes')}>
                                    <p className="whitespace-pre-wrap text-sm">
                                        {animal.socializationNotes}
                                    </p>
                                </InfoItem>
                            </div>
                        )}

                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-dark-text-muted">
                        {t('animalDetail.behavior.noTemperamentSocialInformation')}
                    </p>
                )}
            </InfoCard>

            {/* Activity and Training */}
            <InfoCard
                title={t('animalDetail.behavior.activityAndTraining')}
                icon={<Activity size={18} className="text-gray-400 dark:text-dark-text-muted" />}
            >
                {hasActivity ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                        {animal.activityCycle && (
                            <InfoItem
                                label={t('animalDetail.behavior.activityCycle')}
                                value={t(
                                    `animalForm.behavior.activityCycles.${animal.activityCycle.toLowerCase()}`,
                                    { defaultValue: animal.activityCycle }
                                )}
                            />
                        )}

                        {animal.exerciseRequirements && !hidden('exerciseRequirements') && (
                            <InfoItem
                                label={t('animalDetail.behavior.exerciseRequirements')}
                                value={animal.exerciseRequirements}
                            />
                        )}

                        {animal.dailyExerciseMinutes && !hidden('dailyExerciseMinutes') && (
                            <InfoItem
                                label={t('animalDetail.behavior.dailyExerciseMinutes')}
                                value={animal.dailyExerciseMinutes}
                            />
                        )}

                        {animal.trainingLevel && !hidden('trainingLevel') && (
                            <InfoItem
                                label={t('animalDetail.behavior.trainingLevel')}
                                value={animal.trainingLevel}
                            />
                        )}

                        {animal.trainingDisciplines && !hidden('trainingDisciplines') && (
                            <InfoItem
                                label={t('animalDetail.behavior.trainingDisciplines')}
                                value={animal.trainingDisciplines}
                            />
                        )}

                        {animal.workingRole && !hidden('workingRole') && (
                            <InfoItem
                                label={t('animalDetail.behavior.workingRole')}
                                value={animal.workingRole}
                            />
                        )}

                        {animal.certifications && !hidden('certifications') && (
                            <InfoItem
                                label={t('animalDetail.behavior.certifications')}
                                value={animal.certifications}
                            />
                        )}

                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-dark-text-muted">
                        {t('animalDetail.behavior.noActivityTrainingInformation')}
                    </p>
                )}
            </InfoCard>

            {/* Training Status */}
            {hasTraining && (
                <InfoCard
                    title={t('animalDetail.behavior.trainingStatus')}
                    icon={<CheckSquare size={18} className="text-gray-400 dark:text-dark-text-muted" />}
                >
                    <div className="flex flex-wrap gap-2">

                        {animal.crateTrained && !hidden('crateTrained') && (
                            <span className="text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full flex items-center gap-1">
                                <CheckSquare size={12} />
                                {t('animalDetail.behavior.crateTrained')}
                            </span>
                        )}

                        {animal.litterTrained && !hidden('litterTrained') && (
                            <span className="text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full flex items-center gap-1">
                                <CheckSquare size={12} />
                                {t('animalDetail.behavior.litterTrained')}
                            </span>
                        )}

                        {animal.leashTrained && !hidden('leashTrained') && (
                            <span className="text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full flex items-center gap-1">
                                <CheckSquare size={12} />
                                {t('animalDetail.behavior.leashTrained')}
                            </span>
                        )}

                        {animal.freeFlightTrained && !hidden('freeFlightTrained') && (
                            <span className="text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-2 py-1 rounded-full flex items-center gap-1">
                                <CheckSquare size={12} />
                                {t('animalDetail.behavior.freeFlightTrained')}
                            </span>
                        )}

                    </div>
                </InfoCard>
            )}

            {/* Training Schedules */}
            {trainingSchedules.length > 0 && (
                <InfoCard
                    title={t('animalDetail.behavior.trainingSchedules')}
                    icon={<Dumbbell size={18} className="text-gray-400 dark:text-dark-text-muted" />}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {trainingSchedules.map(def => (
                            <InfoItem
                                key={def.key}
                                label={t(`animalDetail.behavior.schedules.${def.labelKey}`)}
                                value={formatScheduleValue(animal[def.key], t)}
                            />
                        ))}
                    </div>
                </InfoCard>
            )}

            {/* Known Issues */}
            <InfoCard
                title={t('animalDetail.behavior.knownIssues')}
                icon={<AlertTriangle size={18} className="text-gray-400 dark:text-dark-text-muted" />}
            >
                {hasKnownIssues ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                        {animal.behavioralIssues && (
                            <div className="md:col-span-2 lg:col-span-3">
                                <InfoItem label={t('animalDetail.behavior.behavioralIssues')}>
                                    <p className="whitespace-pre-wrap text-sm">
                                        {animal.behavioralIssues}
                                    </p>
                                </InfoItem>
                            </div>
                        )}

                        {animal.biteHistory && (
                            <div className="md:col-span-2 lg:col-span-3">
                                <InfoItem label={t('animalDetail.behavior.biteHistory')}>
                                    <p className="whitespace-pre-wrap text-sm">
                                        {animal.biteHistory}
                                    </p>
                                </InfoItem>
                            </div>
                        )}

                        {animal.reactivityNotes && (
                            <div className="md:col-span-2 lg:col-span-3">
                                <InfoItem label={t('animalDetail.behavior.reactivityNotes')}>
                                    <p className="whitespace-pre-wrap text-sm">
                                        {animal.reactivityNotes}
                                    </p>
                                </InfoItem>
                            </div>
                        )}

                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-dark-text-muted">
                        {t('animalDetail.behavior.noKnownIssuesRecorded')}
                    </p>
                )}
            </InfoCard>

        </div>
    );
};
