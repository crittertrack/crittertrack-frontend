
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PawPrint,
  Image as ImageIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import apiClient from '../../../utils/apiClient';
import AnimalNameWithFlag from '../../../components/AnimalNameWithFlag';

// Fixed breeder identity: Mousery Morningstar (CTU2).
const FIXED_CREATOR_ID = 'CTU2';

// Project values are stored in English on the animals; only their labels are translated.
const PROJECT_LABEL_KEYS = {
  All: 'homePages.breedingFemales.filterAll',
  Merle: 'homePages.breedingLines.merle.title',
  'Red & Rosette': 'homePages.breedingLines.redRosette.title',
};

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

function AnimalImage({ image, name, className = '' }) {
  const { t } = useTranslation();
  return (
    <div
      className={`relative overflow-hidden bg-page-bg dark:bg-dark-surface ${className}`}
    >
      {image ? (
        <img
          src={image}
          alt={name || t('homePages.animalPhotograph')}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-primary/70">
          <ImageIcon size={34} strokeWidth={1.3} />
          <span className="text-xs mt-2">{t('homePages.animalPhotograph')}</span>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function BreedingFemales() {
  const { t } = useTranslation();
  const [selectedProject, setSelectedProject] = useState('All');
  const navigate = useNavigate();

  const projectLabel = (project) =>
    PROJECT_LABEL_KEYS[project] ? t(PROJECT_LABEL_KEYS[project]) : project;

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ------------------------------------------------
  // FETCH PUBLIC ANIMALS
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadAnimals = async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }

      try {
        const response = await apiClient.get(
          `/public/animals/${FIXED_CREATOR_ID}`
        );

        if (!cancelled) {
          const publicAnimals = Array.isArray(response.data)
            ? response.data
            : [];

          setAnimals(
            publicAnimals.map((animal) => ({
              ...animal,
              gender: animal.gender ?? animal.sex,
            }))
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError('homePages.breedingFemales.loadError');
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

    // Re-fetch when animal privacy changes globally
    const refreshAnimals = () => loadAnimals({ silent: true });
    window.addEventListener('animal-updated', refreshAnimals);
    window.addEventListener('animals-changed', refreshAnimals);

    return () => {
      cancelled = true;
      window.removeEventListener('animal-updated', refreshAnimals);
      window.removeEventListener('animals-changed', refreshAnimals);
    };
  }, []);

  // ------------------------------------------------
  // FILTER FEMALES
  // ------------------------------------------------

  const breederAnimals = animals.filter(
    (animal) =>
      animal.status === 'Breeder' &&
      animal.isOwned !== false
  );

  const females = breederAnimals.filter(
    (animal) =>
      (animal.gender ?? animal.sex) === 'Female'
  );

  const projectFilteredAnimals =
    selectedProject === 'All'
      ? females
      : females.filter((animal) =>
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
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-8">

          <nav className="mb-5">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 py-2.5 -my-2.5"
            >
              <ArrowLeft size={16} />
              {t('homePages.breedingFemales.backToHome')}
            </NavLink>
          </nav>

          <h1 className="text-2xl sm:text-3xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-4">
            {t('homePages.breedingFemales.title')}
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-7">
            {t('homePages.breedingFemales.intro')}
          </p>

          {/* Project filters */}
          <div className="mb-7">
            <p className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-3">
              {t('homePages.breedingFemales.projectFilter')}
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
                  {projectLabel(project)}
                </button>
              ))}
            </div>
          </div>

          {/* Loading, errors and gallery */}
          {loading ? (
            <div className="text-center py-12 text-gray-500 dark:text-dark-text-secondary">
              {t('homePages.breedingFemales.loading')}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              {t(error)}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 dark:text-dark-text-secondary">
                  {t('homePages.breedingFemales.count', { count: projectFilteredAnimals.length })}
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
                        <h3 className="font-semibold text-gray-800 dark:text-dark-text group-hover:text-primary transition-colors min-w-0">
  <AnimalNameWithFlag
    animal={female}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
    textClassName="break-words leading-tight text-left"
  />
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
                              className="text-[11px] rounded-full px-2 py-1 bg-page-bg dark:bg-dark-surface text-gray-600 dark:text-dark-text-secondary"
                            >
                              {projectLabel(project)}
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
                    {t('homePages.breedingFemales.none')}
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
