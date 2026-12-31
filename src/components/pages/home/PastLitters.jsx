
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Mars,
  Venus,
  VenusAndMars,
  Circle,
  Image as ImageIcon,
  CalendarDays,
} from 'lucide-react';

import apiClient from '../../../utils/apiClient';
import { formatDateShort } from '../../../utils/dateFormatter';
import { computeConfirmedOffspringTraits } from '../../../utils/expectedOffspring';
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

const getDateKey = (date) => {
  if (!date) return null;

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? null
    : parsed.toISOString().split('T')[0];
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

function BirthDate({ date }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="hidden sm:flex w-9 h-9 rounded-lg bg-page-bg dark:bg-dark-surface items-center justify-center shrink-0">
        <CalendarDays size={18} className="text-success" />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted">
          {t('homePages.litters.bornOn')}
        </p>

        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">
          {formatDateShort(date || '') || t('homePages.litters.dateNotSpecified')}
        </p>
      </div>
    </div>
  );
}

// Retrieves actual publicly displayed offspring and calculates
// confirmed traits using the same function as GeneticsTab.
function ConfirmedOffspring({ litter }) {
  const { t } = useTranslation();
  const [offspring, setOffspring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const sireId =
    litter.sireId_public ||
    litter.sireAnimal?.id_public ||
    null;

  const damId =
    litter.damId_public ||
    litter.damAnimal?.id_public ||
    null;

  const species =
    litter.species ||
    litter.sireAnimal?.species ||
    litter.damAnimal?.species;

  useEffect(() => {
    let cancelled = false;

    const fetchConfirmedOffspring = async () => {
      setLoading(true);
      setError(false);
      setOffspring([]);

      const parentId = sireId || damId;

      if (!parentId) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiClient.get(
          `/public/animal/${encodeURIComponent(parentId)}/offspring`
        );

        const groups = Array.isArray(response.data)
          ? response.data
          : [];

        const targetBirthDate = getDateKey(litter.birthDate);

        const matchingGroup = groups.find((group) => {
          const sameParents =
            group.sireId_public === sireId &&
            group.damId_public === damId;

          const sameBirthDate =
            !targetBirthDate ||
            getDateKey(group.birthDate) === targetBirthDate;

          return sameParents && sameBirthDate;
        });

        if (!cancelled) {
          setOffspring(
            Array.isArray(matchingGroup?.offspring)
              ? matchingGroup.offspring
              : []
          );
        }
      } catch (err) {
        console.error(
          '[PastLitters] Failed to fetch confirmed offspring:',
          err
        );

        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchConfirmedOffspring();

    return () => {
      cancelled = true;
    };
  }, [sireId, damId, litter.birthDate]);

  // Calculate total offspring and gender breakdown.
  const offspringCounts = offspring.reduce(
    (counts, animal) => {
      const gender = String(
        animal.gender ?? animal.sex ?? ''
      ).trim().toLowerCase();

      counts.total += 1;

      if (['male', 'm'].includes(gender)) {
        counts.male += 1;
      } else if (['female', 'f'].includes(gender)) {
        counts.female += 1;
      } else {
        counts.unknown += 1;
      }

      return counts;
    },
    {
      total: 0,
      male: 0,
      female: 0,
      unknown: 0,
    }
  );

  // Same confirmed offspring calculation used by GeneticsTab.
  const confirmedTraits = computeConfirmedOffspringTraits(
    offspring.map((animal) =>
      animal.geneticCode || animal.genetic_code || {}
    ),
    species,
    offspring.map((animal) => ({
      color: animal.color,
      markings: animal.markings,
      coat: animal.coat,
      earset: animal.earset,
      eyeColor: animal.eyeColor,
      body: animal.body,
      carrierTraits: animal.carrierTraits,
    })),
    { includeGenes: true }
  );

  // Show every trait that occurs in at least one offspring.
  // Carrier-only entries are excluded.
  const uniqueVarieties = [
    ...new Set(
      confirmedTraits
        .filter((trait) => Number(trait.percentage) > 0)
        .map((trait) => trait.trait || trait.name || '')
        .filter(
          (trait) =>
            trait && !/\s*\(carrier\)\s*$/i.test(trait)
        )
    ),
  ];

  return (
    <div className="space-y-4">

      {/* BIRTHDATE + OFFSPRING COUNTS */}
      <div className="grid grid-cols-2 gap-4 items-center">

        {/* BIRTHDATE */}
        <div className="pr-4 border-r border-gray-200 dark:border-dark-border min-h-[56px] flex items-center min-w-0">
          <BirthDate date={litter.birthDate} />
        </div>

        {/* OFFSPRING COUNTS */}
        <div className="min-w-0">
          <h3 className="text-xs uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted mb-3">
            {t('homePages.litters.offspring')}
          </h3>

          {loading ? (
            <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">
              {t('homePages.litters.loadingCounts')}
            </p>
          ) : error ? (
            <p className="text-xs text-red-500 italic">
              {t('homePages.litters.countsError')}
            </p>
          ) : (
            <div className="flex items-center flex-wrap gap-1 sm:gap-2 text-sm text-gray-800 dark:text-dark-text">

              <span className="text-lg font-bold tabular-nums">
                {offspringCounts.total}
              </span>

              <span className="text-gray-400">•</span>

              <span className="inline-flex items-center gap-1 tabular-nums">
                <Mars
                  size={15}
                  strokeWidth={2.5}
                  className="text-primary shrink-0"
                />
                {offspringCounts.male}
              </span>

              <span className="text-gray-400">/</span>

              <span className="inline-flex items-center gap-1 tabular-nums">
                <Venus
                  size={15}
                  strokeWidth={2.5}
                  className="text-accent shrink-0"
                />
                {offspringCounts.female}
              </span>

              <span className="text-gray-400">/</span>

              <span className="inline-flex items-center gap-1 tabular-nums">
                <VenusAndMars
                  size={15}
                  strokeWidth={2.5}
                  className="text-gray-500 dark:text-dark-text-muted shrink-0"
                />
                {offspringCounts.unknown}
              </span>

            </div>
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-dark-border" />

      {/* CONFIRMED OFFSPRING */}
      <div>
        <h3 className="text-xs uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted mb-3">
          {t('homePages.litters.confirmedOffspring')}
        </h3>

        {loading ? (
          <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">
            {t('homePages.litters.loadingConfirmed')}
          </p>
        ) : error ? (
          <p className="text-xs text-red-500 italic">
            {t('homePages.litters.confirmedError')}
          </p>
        ) : uniqueVarieties.length > 0 ? (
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
            {offspring.length > 0
              ? t('homePages.litters.noConfirmedVarieties')
              : t('homePages.litters.noLinkedOffspring')}
          </p>
        )}
      </div>

    </div>
  );
}

// Every card loads its own offspring, so the list is shown in parts.
const PAGE_SIZE = 10;

export default function PastLitters() {
  const { t } = useTranslation();
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [shown, setShown] = useState(PAGE_SIZE);
  const [litters, setLitters] = useState([]);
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

        // Past litters are litters whose weaning has been confirmed.
        // Sort newest first, keeping litters without a valid mating date last.
        const pastLitters = data
          .filter((litter) => litter.weaningConfirmed === true)
          .sort((a, b) => {
            const dateA = sortDate(a);
            const dateB = sortDate(b);

            if (!Number.isFinite(dateA)) return 1;
            if (!Number.isFinite(dateB)) return -1;

            return dateB - dateA;
          });

        setLitters(pastLitters);
      } catch (err) {
        if (cancelled) return;

        console.error('[PastLitters] Failed to fetch litters:', err);

        setError('homePages.litters.past.loadError');
        setLitters([]);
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

  // Generate available years from litter birth dates.
  const availableYears = [
    ...new Set(
      litters
        .map((litter) => {
          if (!litter.birthDate) return null;

          const date = new Date(litter.birthDate);

          return Number.isNaN(date.getTime())
            ? null
            : String(date.getFullYear());
        })
        .filter(Boolean)
    ),
  ].sort((a, b) => Number(b) - Number(a));

  // Apply both project and year filters.
  const filtered = litters.filter((litter) => {
    const projects = new Set([
      ...(litter.sireAnimal?.projects || []),
      ...(litter.damAnimal?.projects || []),
    ]);

    const matchesProject =
      selectedProject === 'All' ||
      projects.has(selectedProject);

    const birthYear = litter.birthDate
      ? String(new Date(litter.birthDate).getFullYear())
      : null;

    const matchesYear =
      selectedYear === 'All' ||
      birthYear === selectedYear;

    return matchesProject && matchesYear;
  });

  let emptyMessageKey = 'homePages.litters.past.none';
  if (selectedProject !== 'All' && selectedYear !== 'All') {
    emptyMessageKey = 'homePages.litters.past.noneProjectYear';
  } else if (selectedProject !== 'All') {
    emptyMessageKey = 'homePages.litters.past.noneProject';
  } else if (selectedYear !== 'All') {
    emptyMessageKey = 'homePages.litters.past.noneYear';
  }

  // Summary statistics.
  const totalPast = litters.length;

  const pastByGender = litters.reduce((acc, litter) => {
    const sireGender =
      litter.sireAnimal?.gender || litter.sireAnimal?.sex;

    const damGender =
      litter.damAnimal?.gender || litter.damAnimal?.sex;

    if (sireGender) {
      acc.sire[sireGender] = (acc.sire[sireGender] || 0) + 1;
    }

    if (damGender) {
      acc.dam[damGender] = (acc.dam[damGender] || 0) + 1;
    }

    return acc;
  }, { sire: {}, dam: {} });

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
                {t('homePages.litters.past.title')}
              </h1>

              <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                {t('homePages.litters.past.intro')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              {/* PROJECT FILTERS */}
              {PROJECT_FILTERS.map((project) => (
                <button
                  key={project}
                  onClick={() => { setSelectedProject(project); setShown(PAGE_SIZE); }}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    selectedProject === project
                      ? 'bg-primary text-gray-900'
                      : 'bg-page-bg dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary hover:bg-pink-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {getProjectLabel(t, project)}
                </button>
              ))}

              {/* YEAR FILTER */}
              <select
                value={selectedYear}
                onChange={(e) => { setSelectedYear(e.target.value); setShown(PAGE_SIZE); }}
                className="rounded-full px-4 py-2 text-base sm:text-sm font-semibold bg-page-bg dark:bg-dark-surface text-gray-700 dark:text-dark-text-secondary border border-gray-200 dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="All">{t('homePages.allYears')}</option>

                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-500 dark:text-dark-text-secondary">
              {t('homePages.litters.past.loading')}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              {t(error)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-700 dark:text-dark-text font-medium">
                {t(emptyMessageKey, {
                  project: getProjectLabel(t, selectedProject),
                  year: selectedYear,
                })}
              </p>

              <p className="text-gray-500 dark:text-dark-text-muted text-sm mt-2">
                {t('homePages.litters.past.emptyHint')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {filtered.slice(0, shown).map((litter) => (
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

                    <ConfirmedOffspring litter={litter} />

                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && filtered.length > shown && (
            <button
              type="button"
              onClick={() => setShown((count) => count + PAGE_SIZE)}
              className="mt-5 mx-auto block w-full sm:w-auto rounded-lg bg-primary text-gray-900 font-semibold text-sm px-8 py-3 hover:bg-primary/90 transition"
            >
              {t('tableImport.showMore', { count: filtered.length - shown })}
            </button>
          )}

        </div>
      </div>
    </div>
  );
}
