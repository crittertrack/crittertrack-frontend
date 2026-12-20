
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Mars, Venus, Circle, Image as ImageIcon } from 'lucide-react';

import apiClient from '../../../utils/apiClient';
import { formatDateShort } from '../../../utils/dateFormatter';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import { deriveStoredStatus } from '../../../utils/litterStatus';
import AnimalImage from '../../shared/AnimalImage';

const FIXED_CREATOR_ID = 'CTU2';

const PROJECT_FILTERS = ['All', 'Merle', 'Red & Rosette'];

const GENDER_ICON_PROPS = {
  size: 13,
  strokeWidth: 2.5,
  className: 'shrink-0'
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

// Supports expectedOutcomes as either an array or newline-separated text.
const expectedVarieties = (litter) => {
  const lines = Array.isArray(litter.expectedOutcomes)
    ? litter.expectedOutcomes
    : String(litter.expectedOutcomes || '').split(/\r?\n/);

  const seen = new Set();

  return lines
    .map((line) => String(line).trim())
    .filter(Boolean)
    .filter((value) => !/\(carrier\)/i.test(value))
    .filter((value) => {
      if (seen.has(value)) return false;
      seen.add(value);
      return true;
    });
};

const sortDate = (litter) => {
  const date = new Date(litter.matingDate || '');

  return Number.isNaN(date.getTime())
    ? Infinity
    : date.getTime();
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
    <div className="flex items-start gap-2 min-w-0">
      <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-dark-card-bg">
        {image ? (
          <AnimalImage
            src={image}
            alt={name}
            className="w-full h-full object-cover"
            iconSize={18}
            FallbackIcon={ImageIcon}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-dark-card-bg">
            {genderIcon(gender)}
          </div>
        )}
      </div>

      <div className="min-w-0 flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {genderIcon(gender)}
          <span className="text-sm font-medium text-gray-800 dark:text-dark-text leading-tight truncate">
            {name}
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {projects.map((project) => (
            <span key={project} className={PILL}>
              {project}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PlannedLitters() {
  const [selectedProject, setSelectedProject] = useState('All');
  const [litters, setLitters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchLitters = async () => {
      try {
        setLoading(true);
        setError(null);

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

        setLitters(plannedLitters);
      } catch (err) {
        if (cancelled) return;

        console.error('[PlannedLitters] Failed to fetch litters:', err);

        setError('Unable to load planned litters.');
        setLitters([]);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchLitters();

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = litters.filter((litter) => {
    if (selectedProject === 'All') return true;

    const projects = new Set([
      ...(litter.sireAnimal?.projects || []),
      ...(litter.damAnimal?.projects || [])
    ]);

    return projects.has(selectedProject);
  });

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-6 pt-1 pb-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-8">

          <nav className="mb-3">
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
                Planned litters
              </h1>

              <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                Below you'll find an overview of the litters we have planned.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROJECT_FILTERS.map((project) => (
                <button
                  key={project}
                  onClick={() => setSelectedProject(project)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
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
              {filtered.map((litter) => (
                <div
                  key={litter._id || litter.litter_id_public}
                  className="rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg shadow-sm p-5 overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start">

                    {/* Parents */}
                    <div className="flex flex-col gap-4">
                      <ParentBlock
                        animal={litter.sireAnimal}
                        role="Sire"
                        fallbackId={litter.sireId_public}
                      />

                      <ParentBlock
                        animal={litter.damAnimal}
                        role="Dam"
                        fallbackId={litter.damId_public}
                      />
                    </div>

                    {/* Planned date and expected varieties */}
                    <div className="flex flex-col gap-3 w-full min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary">
                          Planned for:
                        </span>

                        <span className="text-sm font-medium text-gray-800 dark:text-dark-text">
                          {formatDateShort(litter.matingDate || '') || '–'}
                        </span>
                      </div>

                      <div className="mt-0.5">
                        <div className="text-xs font-semibold text-gray-600 dark:text-dark-text-secondary mb-1">
                          Expected varieties
                        </div>

                        {(() => {
                          const varieties = expectedVarieties(litter);

                          return varieties.length > 0 ? (
                            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-700 dark:text-dark-text-secondary">
                              {varieties.map((variety) => (
                                <li key={variety}>{variety}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs text-gray-400 dark:text-dark-text-muted italic">
                              No expected varieties recorded
                            </p>
                          );
                        })()}
                      </div>
                    </div>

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
