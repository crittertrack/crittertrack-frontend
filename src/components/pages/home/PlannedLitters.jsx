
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
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import { deriveStoredStatus } from '../../../utils/litterStatus';
import { computeExpectedOffspring } from '../../../utils/expectedOffspring';
import AnimalImage from '../../shared/AnimalImage';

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
  'text-[10px] rounded-full px-2 py-1 bg-page-bg dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary';

const sortDate = (litter) => {
  const date = new Date(litter.matingDate || '');

  return Number.isNaN(date.getTime())
    ? Infinity
    : date.getTime();
};

const hasGeneticCode = (code) => {
  return typeof code === 'string'
    ? code.trim().length > 0
    : code && typeof code === 'object' && Object.keys(code).length > 0;
};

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

// Supports either a direct array or a common wrapped API response.
const extractRecords = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.pairings)) return data.pairings;
  if (Array.isArray(data?.litters)) return data.litters;
  if (Array.isArray(data?.data)) return data.data;

  return [];
};

// Creates a key for identifying the same record across both endpoints.
const getRecordKey = (item) => {
  const id =
    item._id ||
    item.id ||
    item.litter_id_public ||
    item.litterId ||
    item.pairing_id_public ||
    item.pairingId;

  if (id) return `id:${id}`;

  const sireId =
    item.sireId_public ||
    item.sireAnimal?.id_public ||
    '';

  const damId =
    item.damId_public ||
    item.damAnimal?.id_public ||
    '';

  const matingDate = item.matingDate
    ? new Date(item.matingDate).toISOString().slice(0, 10)
    : '';

  if (sireId || damId || matingDate) {
    return `pair:${sireId}:${damId}:${matingDate}`;
  }

  return null;
};

// Combines records while preserving information from both sources.
const combineRecords = (pairings, litters) => {
  const records = new Map();
  let unidentifiedIndex = 0;

  // Pairings are inserted first, so their values take precedence
  // when both endpoints contain the same record.
  [...pairings, ...litters].forEach((item) => {
    const key = getRecordKey(item) || `unknown:${unidentifiedIndex++}`;

    if (!records.has(key)) {
      records.set(key, item);
      return;
    }

    const existing = records.get(key);

    records.set(key, {
      ...item,
      ...existing,
      sireAnimal: {
        ...item.sireAnimal,
        ...existing.sireAnimal,
      },
      damAnimal: {
        ...item.damAnimal,
        ...existing.damAnimal,
      },
      expectedTraits:
        existing.expectedTraits?.length
          ? existing.expectedTraits
          : item.expectedTraits,
    });
  });

  return [...records.values()];
};

function ParentBlock({ animal, role, fallbackId }) {
  const hasAnimal = !!animal;

  const name = hasAnimal
    ? formatAnimalDisplayName(animal)
    : (fallbackId || `${role} not recorded`);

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
            alt={name}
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

      <div className="mt-2 flex items-center justify-center gap-1.5 min-w-0 w-full">
        {genderIcon(gender)}
        <span className="text-sm font-semibold text-gray-800 dark:text-dark-text leading-tight truncate">
          {name}
        </span>
      </div>

      {projects.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1 mt-1.5">
          {projects.map((project) => (
            <span key={project} className={PILL}>
              {project}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function COIBlock({ value }) {
  return (
    <div className="flex flex-col items-center justify-center px-2 min-w-[68px] pt-2">
      <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted">
        COI
      </span>

      <span className="text-base font-bold text-gray-800 dark:text-dark-text tabular-nums mt-1">
        {value || '–'}
      </span>
    </div>
  );
}

function PlannedDate({ date }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-page-bg dark:bg-dark-surface flex items-center justify-center shrink-0">
        <CalendarDays size={18} className="text-primary" />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider font-semibold text-gray-500 dark:text-dark-text-muted">
          Planned for
        </p>

        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">
          {formatDateShort(date || '') || 'Date not specified'}
        </p>
      </div>
    </div>
  );
}

function ExpectedOffspring({ litter }) {
  const sire = litter.sireAnimal || {};
  const dam = litter.damAnimal || {};

  const species =
    litter.species ||
    sire.species ||
    dam.species;

  const sireId = sire.id_public || litter.sireId_public;
  const damId = dam.id_public || litter.damId_public;

  const sireCodeFromLitter =
    sire.geneticCode || sire.genetic_code || null;

  const damCodeFromLitter =
    dam.geneticCode || dam.genetic_code || null;

  const [sireCode, setSireCode] = useState(sireCodeFromLitter);
  const [damCode, setDamCode] = useState(damCodeFromLitter);

  const [loadingCodes, setLoadingCodes] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchParentCode = async (id, code) => {
      if (hasGeneticCode(code) || !id) return code;

      const response = await apiClient.get(
        `/animals/any/${encodeURIComponent(id)}`
      );

      const animal = response.data;

      const fetchedCode =
        animal?.geneticCode || animal?.genetic_code;

      return hasGeneticCode(fetchedCode)
        ? fetchedCode
        : null;
    };

    setSireCode(sireCodeFromLitter);
    setDamCode(damCodeFromLitter);

    setLoadingCodes(true);

    Promise.all([
      fetchParentCode(sireId, sireCodeFromLitter),
      fetchParentCode(damId, damCodeFromLitter),
    ])
      .then(([resolvedSireCode, resolvedDamCode]) => {
        if (cancelled) return;

        setSireCode(resolvedSireCode);
        setDamCode(resolvedDamCode);
      })
      .catch((error) => {
        if (cancelled) return;

        console.error(
          '[PlannedLitters] Error fetching parent genetic codes:',
          error
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingCodes(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    sireId,
    damId,
    sireCodeFromLitter,
    damCodeFromLitter,
  ]);

  const calculatedExpectedTraits = hasGeneticCode(sireCode) &&
    hasGeneticCode(damCode)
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
        Expected offspring
      </h3>

      {uniqueVarieties.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {uniqueVarieties.map((variety) => (
            <span
              key={variety}
              className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium bg-primary/20 text-gray-800 dark:bg-primary/15 dark:text-dark-text"
            >
              {variety}
            </span>
          ))}
        </div>
      ) : loadingCodes ? (
        <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">
          Calculating expected offspring...
        </p>
      ) : (
        <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">
          No expected varieties recorded
        </p>
      )}
    </div>
  );
}

export default function PlannedLitters() {
  const [selectedProject, setSelectedProject] = useState('All');
  const [pairings, setPairings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchLitters = async () => {
      setLoading(true);
      setError(null);

      // Fetch both endpoints independently.
      const [pairingsResult, littersResult] = await Promise.allSettled([
        apiClient.get(`/public/litters/user/${FIXED_CREATOR_ID}`),
        apiClient.get(`/public/litters/${FIXED_CREATOR_ID}`),
      ]);

      if (cancelled) return;

      const pairingsData =
        pairingsResult.status === 'fulfilled'
          ? extractRecords(pairingsResult.value)
          : [];

      const littersData =
        littersResult.status === 'fulfilled'
          ? extractRecords(littersResult.value)
          : [];

      if (pairingsResult.status === 'rejected') {
        console.warn(
          '[PlannedLitters] Pairings endpoint failed:',
          pairingsResult.reason
        );
      }

      if (littersResult.status === 'rejected') {
        console.warn(
          '[PlannedLitters] Litters endpoint failed:',
          littersResult.reason
        );
      }

      // Only show an error if both requests failed.
      if (
        pairingsResult.status === 'rejected' &&
        littersResult.status === 'rejected'
      ) {
        setError('Unable to load planned litters from either endpoint.');
        setPairings([]);
        setLoading(false);
        return;
      }

      const combined = combineRecords(pairingsData, littersData);

      const plannedLitters = combined
        .filter((litter) => deriveStoredStatus(litter) === 'planned')
        .sort((a, b) => sortDate(a) - sortDate(b));

      setPairings(plannedLitters);
      setLoading(false);
    };

    fetchLitters();

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = pairings.filter((litter) => {
    if (selectedProject === 'All') return true;

    const projects = new Set([
      ...(litter.sireAnimal?.projects || []),
      ...(litter.damAnimal?.projects || []),
    ]);

    return projects.has(selectedProject);
  });

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-6 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

          <nav className="mb-4">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <span>←</span> Back to Home
            </NavLink>
          </nav>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-2">
                Planned pairings
              </h1>

              <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                Below you'll find an overview of the pairings we have planned.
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
                  {project}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-500 dark:text-dark-text-secondary">
              Loading planned litters...
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              {error}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-700 dark:text-dark-text font-medium">
                {selectedProject === 'All'
                  ? 'There are currently no planned litters.'
                  : `No planned litters in the "${selectedProject}" project yet.`}
              </p>

              <p className="text-gray-500 dark:text-dark-text-muted text-sm mt-2">
                Keep an eye on this page for updates!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {filtered.map((litter, index) => (
                <div
                  key={
                    getRecordKey(litter) ||
                    `planned-litter-${index}`
                  }
                  className="rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg shadow-sm overflow-hidden"
                >
                  <div className="p-4 sm:p-5">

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
