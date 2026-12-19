
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PawPrint,
  Image as ImageIcon,
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';

// Fixed breeder identity: Mousery Morningstar (CTU2).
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
  const [selectedProject, setSelectedProject] = useState('All');
  const navigate = useNavigate();

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  // ------------------------------------------------
  // FETCH PUBLIC BREEDING ANIMALS
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadAnimals = async () => {
      setLoading(true);
      setError(null);

      try {
        // --- FIRST: Fetch YOUR animals directly (fast, returns ~120) ---
        const myAnimals = await breedingAnimalsApi.fetchPublicBreedingAnimals(FIXED_CREATOR_ID);

        if (!cancelled) {
          setAnimals(
            Array.isArray(myAnimals)
              ? myAnimals.map((a) => ({ ...a, gender: a.gender ?? a.sex }))
              : []
          );
        }

        // Your animals are now visible — stop loading state immediately
        if (!cancelled) {
          setLoading(false);
        }

        // --- THEN: Background-load remaining pages from public-all for completeness ---
        // (optional, can be removed if not needed)
        let page = 1;
        const limit = 500;
        let hasMore = true;

        while (hasMore && !cancelled) {
          const pageData = await breedingAnimalsApi.fetchAllAnimalsPublic({ page, limit });

          if (!cancelled) {
            const animals = Array.isArray(pageData) ? pageData : [];
            // Only append animals that aren't already in state (dedupe by id_public)
            setAnimals((prev) => {
              const existingIds = new Set(prev.map(a => a.id_public).filter(Boolean));
              const newAnimals = animals
                .filter(a => a.id_public && !existingIds.has(a.id_public))
                .map(a => ({ ...a, gender: a.gender ?? a.sex }));
              return [...prev, ...newAnimals];
            });

            if (animals.length < limit) {
              hasMore = false;
            } else {
              page++;
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError('Failed to load breeding females.');
          console.error('[BreedingFemales] Error fetching animals:', err);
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


  // ------------------------------------------------
  // FILTER MALES
  // ------------------------------------------------

  const filteredAnimals = animals.filter(
    (animal) =>
      animal.creatorId_public === FIXED_CREATOR_ID &&
      animal.isOwned !== false &&
      animal.status === 'Breeder' &&
      (animal.gender ?? animal.sex) === 'Female'
  );

  const projectFilteredAnimals =
    selectedProject === 'All'
      ? filteredAnimals
      : filteredAnimals.filter((animal) =>
          (animal.projects || []).includes(selectedProject)
        );


  // ------------------------------------------------
  // OPEN ANIMAL DETAIL PAGE
  // ------------------------------------------------

  const openFemale = (female) => {
    if (!female.id_public) {
      console.error(
        '[BreedingFemales] Cannot open animal: missing id_public',
        female
      );
      return;
    }

    navigate(`/animal/female/${female.id_public}`);
  };


  // ------------------------------------------------
  // BREEDING FEMALES GALLERY
  // ------------------------------------------------

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">

        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

          <nav className="mb-5">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <ArrowLeft size={16} />
              Back to Home
            </NavLink>
          </nav>

          <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">
            Breeding females
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-7">
            Meet the females currently part of my breeding program. Select an
            animal to learn more about her, her background and her contribution
            to my breeding projects.
          </p>


          {/* Project filters */}
          <div className="mb-7">
            <p className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-3">
              Breeding project
            </p>

            <div className="flex flex-wrap gap-2">
              {['All', 'Merle', 'Red & Rosette'].map((project) => (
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


          {/* Loading, errors and gallery */}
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
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 dark:text-dark-text-secondary">
                  {projectFilteredAnimals.length} females
                </p>
              </div>

              {projectFilteredAnimals.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">

                  {projectFilteredAnimals.map((female) => (
                    <button
                      key={female.id_public}
                      onClick={() => openFemale(female)}
                      className="text-left group min-w-0"
                    >
                      <AnimalImage
                        image={female.imageUrl || female.photoUrl}
                        name={formatAnimalDisplayName(female)}
                        className="w-full aspect-square rounded-xl group-hover:opacity-85 transition-opacity"
                      />

                      <div className="pt-3">
                        <h3 className="font-semibold text-gray-800 dark:text-dark-text group-hover:text-primary transition-colors">
                          {formatAnimalDisplayName(female)}
                        </h3>

                        {[
                          female.color,
                          female.markings,
                          female.coat,
                        ].filter(Boolean).join(' ') && (
                          <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                            {[
                              female.color,
                              female.markings,
                              female.coat,
                            ].filter(Boolean).join(' ')}
                          </p>
                        )}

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
                    No females in this project yet.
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
