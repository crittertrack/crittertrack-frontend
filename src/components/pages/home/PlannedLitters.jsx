import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Mars,
  Venus,
  Circle,
  Image as ImageIcon,
  CalendarDays,
} from 'lucide-react';

import apiClient from '../../../utils/apiClient';
import { formatDateShort } from '../../../utils/dateFormatter';
import { deriveStoredStatus } from '../../../utils/litterStatus';
import { computeExpectedOffspring } from '../../../utils/expectedOffspring';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import { getProjectLabel } from '../../../utils/projectLabel';
import { getTraitLabel } from '../../../utils/traitLabel';
import AnimalImage from '../../shared/AnimalImage';
import AnimalNameWithFlag from '../../../components/AnimalNameWithFlag';
import { useTranslation } from 'react-i18next';

const FIXED_CREATOR_ID = 'CTU2';

const PROJECT_FILTERS = ['All', 'Merle', 'Red & Rosette'];

const GENDER_ICON_PROPS = {
  size: 13,
  strokeWidth: 2.5,
  className: 'shrink-0',
};

const MaleIcon = ({ size = 13 }) => (
  <Mars
    {...GENDER_ICON_PROPS}
    size={size}
    className="text-primary shrink-0"
  />
);

const FemaleIcon = ({ size = 13 }) => (
  <Venus
    {...GENDER_ICON_PROPS}
    size={size}
    className="text-accent shrink-0"
  />
);

const UnknownIcon = ({ size = 13 }) => (
  <Circle
    {...GENDER_ICON_PROPS}
    size={size}
    className="text-gray-500 dark:text-dark-text-muted shrink-0"
  />
);

const genderIcon = (gender) => {
  if (gender === 'Male') return <MaleIcon />;
  if (gender === 'Female') return <FemaleIcon />;
  return <UnknownIcon />;
};

const PILL =
  'text-[11px] rounded-full px-2 py-1 bg-page-bg dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary';

const sortDate = (litter) => {
  const date = new Date(litter.matingDate || '');

  return Number.isNaN(date.getTime())
    ? Infinity
    : date.getTime();
};

// Matches GeneticsTab's genetic-code validation.
const hasGeneticCode = (code) => {
  return typeof code === 'string'
    ? code.trim().length > 0
    : code && typeof code === 'object' && Object.keys(code).length > 0;
};

// Reads the existing COI value without performing a new calculation.
const getCOI = (litter) => {
  const possibleValues = [
    litter.inbreedingCoefficient,
    litter.coi,
    litter.COI,
    litter.coefficientOfInbreeding,
    litter.sireAnimal?.inbreedingCoefficient,
    litter.damAnimal?.inbreedingCoefficient,
    litter.sireAnimal?.coi,
    litter.damAnimal?.coi,
  ];

  const value = possibleValues.find(
    (item) => item !== undefined && item !== null && item !== ''
  );

  if (value === undefined) return null;

  const number = Number(value);

  if (!Number.isFinite(number)) return null;

  return `${number.toFixed(2)}%`;
};

function ParentBlock({ animal, role, fallbackId }) {
  const { t } = useTranslation();
  const hasAnimal = !!animal;

  const fallbackName = fallbackId || (role === 'Sire' ? t('homePages.litters.sireNotRecorded') : t('homePages.litters.damNotRecorded'));

  const gender = hasAnimal
    ? (animal.gender ?? animal.sex)
    : (role === 'Sire' ? 'Male' : role === 'Dam' ? 'Female' : null);

  const image = hasAnimal
    ? (animal.imageUrl || animal.photoUrl)
    : null;

  const projects = hasAnimal && Array.isArray(animal.projects)
    ? animal.projects
    : [];

  return (
    <div className="flex flex-col items-center text-center min-w-0 flex-1">
      <div className="w-full max-w-[112px] aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-dark-surface shadow-sm">
        {image ? (
          <AnimalImage
            src={image}
            alt={formatAnimalDisplayName(animal)}
            className="w-full h-full object-cover"
            iconSize={24}
            FallbackIcon={ImageIcon}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {genderIcon(gender)}
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 min-w-0 w-full">
  {genderIcon(gender)}

  {hasAnimal ? (
    <AnimalNameWithFlag
      animal={animal}
      wrapperClassName="inline-flex max-w-full items-start justify-center gap-1 min-w-0"
      wrapperStyle={{ flexWrap: 'wrap' }} // the flag goes above a long name
      textClassName="text-sm font-semibold text-gray-800 dark:text-dark-text leading-tight text-center break-words"
    />
  ) : (
    <span className="text-sm font-semibold text-gray-800 dark:text-dark-text leading-tight truncate">
      {fallbackName}
    </span>
  )}
</div>

      {projects.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1 mt-1.5">
          {projects.map((project) => (
            <span key={project} className={PILL}>
              {getProjectLabel(t, project)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function COIBlock({ value }) {
  return (
    <div className="flex flex-col items-center justify-center sm:px-2 min-w-[52px] sm:min-w-[68px] pt-2">
      <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted">
        COI
      </span>

      <span className="text-base font-bold text-gray-800 dark:text-dark-text tabular-nums mt-1">
        {value || '–'}
      </span>
    </div>
  );
}

function PlannedDate({ date }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-3">
      <div className="hidden sm:flex w-9 h-9 rounded-lg bg-page-bg dark:bg-dark-surface items-center justify-center shrink-0">
        <CalendarDays size={18} className="text-primary" />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted">
          {t('homePages.litters.planned.date')}
        </p>

        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">
          {formatDateShort(date || '') || t('homePages.litters.dateNotSpecified')}
        </p>
      </div>
    </div>
  );
}

// Uses only the parent genetic codes already present in the litter response.
// No additional animal API requests are made from this component.
function ExpectedOffspring({ litter }) {
  const { t } = useTranslation();
  const sire = litter.sireAnimal || {};
  const dam = litter.damAnimal || {};

  const species =
    litter.species ||
    sire.species ||
    dam.species;

  const sireCode = sire.geneticCode || sire.genetic_code || null;
  const damCode = dam.geneticCode || dam.genetic_code || null;

  const calculatedExpectedTraits =
    hasGeneticCode(sireCode) && hasGeneticCode(damCode)
      ? computeExpectedOffspring(
          sireCode,
          damCode,
          species,
          { includeGenes: true }
        )
      : [];

  const expectedTraits = calculatedExpectedTraits.length
    ? calculatedExpectedTraits
    : (
        Array.isArray(litter.expectedTraits)
          ? litter.expectedTraits
          : []
      );

    const varieties = expectedTraits
    .map((trait) => {
      if (typeof trait === 'string') return trait;

      return trait?.trait || trait?.name || '';
    })
    .filter((trait) => {
      return trait && !/\s*\(carrier\)\s*$/i.test(trait);
    });

  const uniqueVarieties = [...new Set(varieties)];

  return (
    <div>
      <h3 className="text-xs uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted mb-3">
        {t('homePages.litters.expectedOffspring')}
      </h3>

      {uniqueVarieties.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {uniqueVarieties.map((variety) => (
            <span
              key={variety}
              className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium bg-primary/20 text-gray-800 dark:bg-primary/15 dark:text-dark-text"
            >
              {getTraitLabel(t, variety)}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">
          {t('homePages.litters.noExpectedVarieties')}
        </p>
      )}
    </div>
  );
}

export default function PlannedLitters() {
  const { t } = useTranslation();
  const [selectedProject, setSelectedProject] = useState('All');
  const [pairings, setPairings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchLitters = async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setError(null);
        }

        // Existing API call intentionally unchanged.
        const response = await apiClient.get(
          `/public/litters/user/${FIXED_CREATOR_ID}`
        );

        const data = Array.isArray(response.data)
          ? response.data
          : [];

        if (cancelled) return;

        const plannedLitters = data
          .filter((litter) => deriveStoredStatus(litter) === 'planned')
          .sort((a, b) => sortDate(a) - sortDate(b));

        setPairings(plannedLitters);
      } catch (err) {
        if (cancelled) return;

        console.error(
          '[PlannedLitters] Failed to fetch litters:',
          err
        );

        setError('homePages.litters.planned.loadError');
        setPairings([]);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchLitters();

    // Re-fetch when animal privacy changes globally
    const refreshLitters = () => fetchLitters({ silent: true });
    window.addEventListener('animal-updated', refreshLitters);
    window.addEventListener('animals-changed', refreshLitters);

    return () => {
      cancelled = true;
      window.removeEventListener('animal-updated', refreshLitters);
      window.removeEventListener('animals-changed', refreshLitters);
    };
  }, []);

  // Filter the pairings state by the selected project.
  const filtered = pairings.filter((litter) => {
    if (selectedProject === 'All') return true;

    const projects = new Set([
      ...(litter.sireAnimal?.projects || []),
      ...(litter.damAnimal?.projects || []),
    ]);

    return projects.has(selectedProject);
  });

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-6 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8">

          <nav className="mb-4">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 py-2.5 -my-2.5"
            >
              <span>←</span> {t('homePages.litters.backToHome')}
            </NavLink>
          </nav>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-2">
                {t('homePages.litters.planned.title')}
              </h1>

              <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                {t('homePages.litters.planned.intro')}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROJECT_FILTERS.map((project) => (
                <button
                  key={project}
                  onClick={() => setSelectedProject(project)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    selectedProject === project
                      ? 'bg-primary text-gray-900'
                      : 'bg-page-bg dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-pink-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {getProjectLabel(t, project)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-500 dark:text-dark-text-secondary">
              {t('homePages.litters.planned.loading')}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              {t(error)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-700 dark:text-dark-text font-medium">
                {selectedProject === 'All'
                  ? t('homePages.litters.planned.none')
                  : t('homePages.litters.planned.noneProject', { project: getProjectLabel(t, selectedProject) })}
              </p>

              <p className="text-gray-500 dark:text-dark-text-muted text-sm mt-2">
                {t('homePages.litters.keepAnEye')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {filtered.map((litter) => (
                <div
                  key={litter._id || litter.litter_id_public}
                  className="rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg shadow-sm overflow-hidden"
                >
                  <div className="p-4 sm:p-5">

                    {/* Sire - COI - Dam */}
                    <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 sm:gap-4">
                      <ParentBlock
                        animal={litter.sireAnimal}
                        role="Sire"
                        fallbackId={litter.sireId_public}
                      />

                      <COIBlock value={getCOI(litter)} />

                      <ParentBlock
                        animal={litter.damAnimal}
                        role="Dam"
                        fallbackId={litter.damId_public}
                      />
                    </div>

                    <div className="border-t border-gray-200 dark:border-dark-border my-5" />

                    <PlannedDate date={litter.matingDate} />

                    <div className="border-t border-gray-200 dark:border-dark-border my-5" />

                    <ExpectedOffspring litter={litter} />

                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}