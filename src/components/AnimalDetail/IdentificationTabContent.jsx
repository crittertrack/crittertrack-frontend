
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Hash, FolderOpen, Globe, Tag, Users } from 'lucide-react';

import { InfoCard, InfoItem } from './DashboardComponents';
import {
    isFieldHiddenForSpecies,
    getFieldLabel
} from '../../utils/speciesFieldTemplates';
import {
    breedingLineGlyph,
    breedingLineButtonStyle,
    sortLinesGradientFirst
} from '../../utils/breedingLineColor';
import { getLocalizedSpeciesName } from '../../utils/speciesUtils';

const FIELD_LABEL_KEYS = {
    Breed: 'breed',
    Subspecies: 'subspecies',
    'Colony ID': 'colonyId',
    'Hive ID': 'hiveId',
};

const ORIGIN_KEYS = {
    'Captive-bred': 'captiveBred',
    'Wild-caught': 'wildCaught',
    Rescue: 'rescue',
};

const CONSERVATION_STATUS_KEYS = {
    'Not Evaluated': 'notEvaluated',
    'Data Deficient': 'dataDeficient',
    'Least Concern': 'leastConcern',
    'Near Threatened': 'nearThreatened',
    Vulnerable: 'vulnerable',
    Endangered: 'endangered',
    'Critically Endangered': 'criticallyEndangered',
    'Extinct in the Wild': 'extinctInTheWild',
    Extinct: 'extinct',
};

export const getLocalizedOrigin = (origin, t) => (
    ORIGIN_KEYS[origin]
        ? t(`animalDetail.identification.origins.${ORIGIN_KEYS[origin]}`)
        : origin
);

const parseJsonArrayField = (data) => {
    if (!data) return [];

    if (typeof data === 'string') {
        try {
            const parsed = JSON.parse(data);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    return Array.isArray(data) ? data : [];
};

// Identification Numbers Card
export const IdentificationNumbersCard = ({ animal }) => {
    const { t } = useTranslation();

    const species = animal.species;
    const hidden = (field) => isFieldHiddenForSpecies(field, species);

    const label = (field, def) => {
        const fieldLabel = getFieldLabel(field, species, def);
        const key = FIELD_LABEL_KEYS[fieldLabel];

        return key
            ? t(`animalDetail.identification.${key}`)
            : fieldLabel;
    };

    return (
        <InfoCard
            title={t('animalDetail.identification.identificationNumbers')}
            icon={<Hash size={18} className="text-gray-400 dark:text-dark-text-muted" />}
        >
            <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                <InfoItem
                    label={t('animalDetail.identification.critterTrackId')}
                    value={animal.id_public}
                />

                {animal.breederAssignedId && (
                    <InfoItem
                        label={t('animalDetail.identification.breederAssignedId')}
                        value={animal.breederAssignedId}
                    />
                )}

                {animal.microchipNumber && !hidden('microchipNumber') && (
                    <InfoItem
                        label={t('animalDetail.identification.microchipNumber')}
                        value={animal.microchipNumber}
                    />
                )}

                {animal.tattooId && !hidden('tattooId') && (
                    <InfoItem
                        label={t('animalDetail.identification.tattoo')}
                        value={animal.tattooId}
                    />
                )}

                {animal.ringId && !hidden('ringId') && (
                    <InfoItem
                        label={t('animalDetail.identification.ringId')}
                        value={animal.ringId}
                    />
                )}

                {animal.eartagNumber && !hidden('eartagNumber') && (
                    <InfoItem
                        label={t('animalDetail.identification.earTag')}
                        value={animal.eartagNumber}
                    />
                )}

                {animal.pedigreeRegistrationId && !hidden('pedigreeRegistrationId') && (
                    <InfoItem
                        label={t('animalDetail.identification.pedigreeRegistration')}
                        value={animal.pedigreeRegistrationId}
                    />
                )}

                {animal.colonyId && (
                    <InfoItem
                        label={label('colonyId', 'Colony ID')}
                        value={animal.colonyId}
                    />
                )}

                {parseJsonArrayField(animal.identifiers).map((identifier, index) => (
                    <InfoItem
                        key={index}
                        label={identifier.title}
                        value={identifier.value}
                    />
                ))}

            </dl>
        </InfoCard>
    );
};

// Identification Tab
export const IdentificationTabContent = ({
    animal,
    breedingLineDefs = [],
    animalBreedingLines = {},
    toggleAnimalBreedingLine,
    setAnimalBreedingLinesDirect,
    isEditable = true
}) => {
    const { t } = useTranslation();

    const species = animal.species;
    const hidden = (field) => isFieldHiddenForSpecies(field, species);

    const label = (field, def) => {
        const fieldLabel = getFieldLabel(field, species, def);
        const key = FIELD_LABEL_KEYS[fieldLabel];

        return key
            ? t(`animalDetail.identification.${key}`)
            : fieldLabel;
    };

    const origin = getLocalizedOrigin(animal.origin, t);

    const conservationStatus =
        CONSERVATION_STATUS_KEYS[animal.conservationStatus || 'Not Evaluated']
            ? t(
                `animalDetail.identification.conservationStatuses.${CONSERVATION_STATUS_KEYS[animal.conservationStatus || 'Not Evaluated']}`
            )
            : animal.conservationStatus;

    return (
        <div className="space-y-6">

            {/* Projects */}
            <InfoCard
                title={t('animalDetail.identification.projects')}
                icon={<Tag size={18} className="text-gray-400 dark:text-dark-text-muted" />}
            >
                {animal.projects && animal.projects.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {animal.projects.map(project => (
                            <span
                                key={project}
                                className="bg-primary dark:bg-dark-primary text-primary-foreground dark:text-dark-text text-xs font-medium px-2 py-1 rounded-full"
                            >
                                {project}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-dark-text-muted">
                        {t('animalDetail.identification.noProjects')}
                    </p>
                )}
            </InfoCard>

            {/* Identification Numbers */}
            <IdentificationNumbersCard animal={animal} />

            {/* Classification */}
            <InfoCard
                title={t('animalDetail.identification.classification')}
                icon={<FolderOpen size={18} className="text-gray-400 dark:text-dark-text-muted" />}
            >
                <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                    <InfoItem
                        label={t('animalDetail.identification.species')}
                        value={getLocalizedSpeciesName(animal.species)}
                    />

                    {animal.breed && !hidden('breed') && (
                        <InfoItem
                            label={label('breed', 'Breed')}
                            value={animal.breed}
                        />
                    )}

                    {animal.strain && !hidden('strain') && (
                        <InfoItem
                            label={t('animalDetail.identification.strain')}
                            value={animal.strain}
                        />
                    )}

                </dl>
            </InfoCard>

            {/* Origin and Conservation */}
            {!hidden('origin') && (
                <InfoCard
                    title={t('animalDetail.identification.origin')}
                    icon={<Globe size={18} className="text-gray-400 dark:text-dark-text-muted" />}
                >
                    <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                        <InfoItem
                            label={t('animalDetail.identification.origin')}
                            value={origin}
                        />

                        <InfoItem
                            label={t('animalDetail.identification.conservationStatus')}
                            value={conservationStatus}
                        />

                    </dl>
                </InfoCard>
            )}

            {/* Tags */}
            <InfoCard
                title={t('animalDetail.identification.tags')}
                icon={<Tag size={18} className="text-gray-400 dark:text-dark-text-muted" />}
            >
                {animal.tags && animal.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {animal.tags.map(tag => (
                            <span
                                key={tag}
                                className="bg-gray-200 dark:bg-dark-surface text-gray-800 dark:text-dark-text text-xs font-medium px-2.5 py-1 rounded-full"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-dark-text-muted">
                        {t('animalDetail.identification.noTags')}
                    </p>
                )}
            </InfoCard>

            {/* Breeding Lines */}
            {isEditable && (
                <InfoCard
                    title={t('animalDetail.identification.breedingLines')}
                    icon={<Users size={18} className="text-gray-400 dark:text-dark-text-muted" />}
                >
                    {(() => {
                        const namedLines = sortLinesGradientFirst(
                            breedingLineDefs.filter(
                                l => l.name && l.enabled !== false
                            )
                        );

                        if (namedLines.length === 0) {
                            return (
                                <p className="text-sm text-gray-400 dark:text-dark-text-muted">
                                    {t('animalDetail.identification.noBreedingLinesAvailable')}
                                </p>
                            );
                        }

                        const assignedIds =
                            animalBreedingLines[animal.id_public] || [];

                        // Compute lines inherited from parents
                        const sireId = animal.sireId_public;
                        const damId = animal.damId_public;

                        const parentLineIds = [...new Set([
                            ...(sireId
                                ? (animalBreedingLines[sireId] || [])
                                : []),
                            ...(damId
                                ? (animalBreedingLines[damId] || [])
                                : []),
                        ])];

                        const uninheritedParentLines = parentLineIds.filter(
                            id => !assignedIds.includes(id)
                        );

                        const inheritedLineNames = uninheritedParentLines
                            .map(id => breedingLineDefs.find(l => l.id === id)?.name)
                            .filter(Boolean);

                        return (
                            <div>

                                {/* Inherit from parents */}
                                <div className="flex items-center justify-end flex-wrap gap-2 -mt-2 -mr-1 mb-3">
                                    {uninheritedParentLines.length > 0 &&
                                        setAnimalBreedingLinesDirect &&
                                        toggleAnimalBreedingLine && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const merged = [...new Set([
                                                        ...assignedIds,
                                                        ...parentLineIds
                                                    ])];

                                                    setAnimalBreedingLinesDirect(
                                                        animal.id_public,
                                                        merged
                                                    );
                                                }}
                                                className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-purple-400 text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 text-xs font-medium transition"
                                                title={t(
                                                    'animalDetail.identification.inheritTitle',
                                                    {
                                                        lines: inheritedLineNames.join(', ')
                                                    }
                                                )}
                                            >
                                                <span>↑</span>
                                                {t('animalDetail.identification.inheritFromParents')}
                                            </button>
                                        )}
                                </div>

                                {/* Available breeding lines */}
                                <div className="flex flex-wrap gap-2">
                                    {namedLines.map(l => {
                                        const assigned = assignedIds.includes(l.id);

                                        return (
                                            <button
                                                key={l.id}
                                                type="button"
                                                onClick={() =>
                                                    toggleAnimalBreedingLine(
                                                        animal.id_public,
                                                        l.id
                                                    )
                                                }
                                                style={{
                                                    ...breedingLineButtonStyle(
                                                        l.color,
                                                        assigned
                                                    ),
                                                    cursor: 'pointer'
                                                }}
                                                className="flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-sm font-medium transition hover:opacity-80"
                                            >
                                                <span>
                                                    {breedingLineGlyph(l.color)}
                                                </span>
                                                {l.name}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* No assigned lines */}
                                {assignedIds.length === 0 &&
                                    parentLineIds.length === 0 && (
                                        <p className="text-sm text-gray-400 dark:text-dark-text-muted mt-2">
                                            {t('animalDetail.identification.noBreedingLinesAssigned')}
                                        </p>
                                    )}

                            </div>
                        );
                    })()}
                </InfoCard>
            )}

        </div>
    );
};
