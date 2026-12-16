
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PawPrint,
  Image as ImageIcon,
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';

// Fixed breeder identity — these galleries always show
// Mousery Morningstar's (CTU2) animals, independent of login.
const FIXED_CREATOR_ID = breedingAnimalsApi.FIXED_CREATOR_ID;

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

function AnimalImage({ image, name, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden bg-page-bg dark:bg-dark-surface ${className}`}
    >
      {image ? (
        <img
          src={image}
          alt={name || 'Animal'}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-primary/70">
          <ImageIcon size={34} strokeWidth={1.3} />
          <span className="text-xs mt-2">Animal photograph</span>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function BreedingFemales() {
  const navigate = useNavigate();

  const [selectedProject, setSelectedProject] = useState('All');

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --------------------------------------------------
  // FETCH ANIMALS
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadAnimals = async () => {
      setLoading(true);
      setError(null);

      try {
        // Public endpoint — no authentication required.
        const result = await breedingAnimalsApi.fetchAllAnimalsPublic();

        if (!cancelled) {
          setAnimals(
            Array.isArray(result)
              ? result.map((animal) => ({
                  ...animal,
                  variety:
                    animal.variety ||
                    [
                      animal.color,
                      animal.markings,
                      animal.coat,
                    ]
                      .filter(Boolean)
                      .join(' '),
                  gender: animal.gender ?? animal.sex,
                  dateOfBirth: animal.dateOfBirth || animal.birthDate,
                }))
              : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError('Failed to load animals');

          console.error(
            '[BreedingFemales] Error fetching animals:',
            err
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadAnimals();

    return () => {
      cancelled = true;
    };
  }, []);

  // --------------------------------------------------
  // FILTER FEMALE BREEDING ANIMALS
  //
  // Eligibility:
  // - Creator ID is CTU2 (Mousery Morningstar)
  // - Not transferred to another keeper
  // - Breeder status is 'Breeder'
  // - Sex is Female
  // --------------------------------------------------

  const filteredAnimals = animals.filter(
    (animal) => {
      const creatorId = animal.creatorId_public;
      const idMatches =
        creatorId &&
        (String(creatorId) === FIXED_CREATOR_ID ||  // 'CTU2'
          String(creatorId) === '2' ||             // numeric 2
          String(creatorId).toUpperCase() === FIXED_CREATOR_ID.toUpperCase() ||  // case-insensitive
          (typeof creatorId === 'string' && String(creatorId).startsWith('CTU'))  // starts with CTU
        );
      
      // Only show animals that are:
      // 1. Created by CTU2 (Mousery Morningstar)
      // 2. Still in possession (isOwned === true or not explicitly false - handles undefined/null)
      // 3. Active breeding females (status === 'Breeder')
      // 4. Female gender
      return (
        idMatches &&
        animal.isOwned !== false &&  // Show if true, undefined, or null (only exclude if explicitly false)
        animal.status === 'Breeder' &&
        (animal.gender === 'Female' || animal.sex === 'Female')
      );
    }
  );

  // --------------------------------------------------
  // PROJECT FILTERING
  // --------------------------------------------------

  const projectFilteredAnimals =
    selectedProject === 'All'
      ? filteredAnimals
      : filteredAnimals.filter((animal) =>
          (animal.projects || []).includes(selectedProject)
        );

  // --------------------------------------------------
  // PROFILE NAVIGATION
  // --------------------------------------------------

  const openFemale = (female) => {
    if (!female.id_public) {
      console.error(
        '[BreedingFemales] Cannot open female: missing id_public',
        female
      );
      return;
    }

    navigate(`/morningstar/animal/female/${female.id_public}`);
  };

  // --------------------------------------------------
  // BREEDING FEMALES GALLERY
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

          {/* BACK TO HOME */}

          <nav className="mb-5">
            <NavLink
              to="/morningstar"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <ArrowLeft size={16} />
              Back to Home
            </NavLink>
          </nav>

          {/* PAGE HEADING */}

          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">
            Breeding females
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-7">
            Meet the females currently part of my breeding program. Select an
            animal to learn more about her, her background and her contribution
            to my breeding projects.
          </p>

          {/* PROJECT FILTERS */}

          <div className="mb-7">
            <p className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-3">
              Breeding project
            </p>

            <div className="flex flex-wrap gap-2">
              {['All', 'Merle', 'Red & Rosette'].map((project) => (
                <button
                  key={project}
                  type="button"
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

          {/* LOADING AND ERROR STATES */}

          {loading ? (
            <div className="text-center py-12 text-gray-500 dark:text-dark-text-secondary">
              Loading breeding females...
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              {error}
            </div>
          ) : (
            <>
              {/* ANIMAL COUNT */}

              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 dark:text-dark-text-secondary">
                  {projectFilteredAnimals.length} females
                </p>
              </div>

              {/* FEMALE GRID */}

              {projectFilteredAnimals.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">

                  {projectFilteredAnimals.map((female) => (
                    <button
                      key={female.id_public}
                      type="button"
                      onClick={() => openFemale(female)}
                      className="text-left group min-w-0"
                    >

                      {/* PHOTOGRAPH */}

                      <AnimalImage
                        image={female.imageUrl || female.photoUrl}
                        name={formatAnimalDisplayName(female)}
                        className="w-full aspect-square rounded-xl group-hover:opacity-85 transition-opacity"
                      />

                      {/* ANIMAL INFORMATION */}

                      <div className="pt-3">

                        <h3 className="font-semibold text-gray-800 dark:text-dark-text group-hover:text-primary transition-colors">
                          {formatAnimalDisplayName(female)}
                        </h3>

                        {female.variety && (
                          <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                            {female.variety}
                          </p>
                        )}

                        {/* PROJECT BADGES */}

                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {(female.projects || []).map((project) => (
                            <span
                              key={project}
                              className="text-[10px] rounded-full px-2 py-1 bg-page-bg dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary"
                            >
                              {project}
                            </span>
                          ))}
                        </div>

                      </div>
                    </button>
                  ))}

                </div>
              ) : (
                <div className="text-center py-12">
                  <PawPrint
                    size={32}
                    className="mx-auto text-primary mb-3"
                  />

                  <p className="text-gray-700 dark:text-dark-text font-medium">
                    No females in this project yet
                  </p>
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
