
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PawPrint,
  Image as ImageIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import apiClient from '../../../utils/apiClient';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import AnimalNameWithFlag from '../../../components/AnimalNameWithFlag';


// Fixed breeder identity: Mousery Morningstar (CTU2).
const FIXED_CREATOR_ID = 'CTU2';

// Project values are stored in English on the animals; only their labels are translated.
const PROJECT_LABEL_KEYS = {
  All: 'homePages.breedingMales.filterAll',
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
          loading="lazy"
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

export default function BreedingMales() {
  const { t } = useTranslation();
  const [selectedProject, setSelectedProject] = useState('All');
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const projectLabel = (project) =>
    PROJECT_LABEL_KEYS[project] ? t(PROJECT_LABEL_KEYS[project]) : project;


  // ------------------------------------------------
  // FETCH PUBLIC ANIMALS
  // Same endpoint used by PublicProfileView.jsx
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const fetchPublicAnimals = async ({ silent = false } = {}) => {
      try {
        if (!silent) {
          setLoading(true);
          setError(null);
        }

        const response = await apiClient.get(
          `/public/animals/${FIXED_CREATOR_ID}`
        );

        if (!cancelled) {
          const fetchedAnimals = Array.isArray(response.data)
            ? response.data
            : [];

          setAnimals(
            fetchedAnimals.map((animal) => ({
              ...animal,
              gender: animal.gender ?? animal.sex,
            }))
          );
        }
      } catch (err) {
        console.error(
          '[BreedingMales] Error fetching public animals:',
          err
        );

        if (!cancelled) {
          setAnimals([]);
          setError('homePages.breedingMales.loadError');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchPublicAnimals();

    // Re-fetch when animal privacy changes globally
    const refreshAnimals = () => fetchPublicAnimals({ silent: true });
    window.addEventListener('animal-updated', refreshAnimals);
    window.addEventListener('animals-changed', refreshAnimals);

    return () => {
      cancelled = true;
      window.removeEventListener('animal-updated', refreshAnimals);
      window.removeEventListener('animals-changed', refreshAnimals);
    };
  }, []);


  // ------------------------------------------------
  // FILTER ANIMALS
  // ------------------------------------------------

  // Only owned breeder animals.
  const breederAnimals = animals.filter(
    (animal) =>
      animal.status === 'Breeder' &&
      animal.isOwned !== false
  );

  // Only males.
  const males = breederAnimals.filter(
    (animal) =>
      (animal.gender ?? animal.sex) === 'Male'
  );

  // Apply selected project filter.
  const projectFilteredAnimals =
    selectedProject === 'All'
      ? males
      : males.filter((animal) =>
          (animal.projects || []).includes(selectedProject)
        );


  // ------------------------------------------------
  // OPEN ANIMAL DETAIL PAGE
  // ------------------------------------------------

  const openMale = (male) => {
    if (!male.id_public) {
      console.error(
        '[BreedingMales] Cannot open animal: missing id_public',
        male
      );
      return;
    }

    navigate(`/animal/male/${male.id_public}`);
  };


  // ------------------------------------------------
  // BREEDING MALES GALLERY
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
              {t('homePages.breedingMales.backToHome')}
            </NavLink>
          </nav>

          <h1 className="text-2xl sm:text-3xl hyphens-auto break-words font-bold text-gray-800 dark:text-dark-text mb-4">
            {t('homePages.breedingMales.title')}
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-7">
            {t('homePages.breedingMales.intro')}
          </p>


          {/* Project filters */}
          <div className="mb-7">
            <p className="text-sm font-semibold text-gray-700 dark:text-dark-text mb-3">
              {t('homePages.breedingMales.projectFilter')}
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
              {t('homePages.breedingMales.loading')}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              {t(error)}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 dark:text-dark-text-secondary">
                  {t('homePages.breedingMales.count', { count: projectFilteredAnimals.length })}
                </p>
              </div>

              {projectFilteredAnimals.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">

                  {projectFilteredAnimals.map((male) => (
                    <button
                      key={male.id_public}
                      onClick={() => openMale(male)}
                      className="text-left group min-w-0"
                    >
                      <AnimalImage
                        image={male.imageUrl || male.photoUrl}
                        name={formatAnimalDisplayName(male)}
                        className="w-full aspect-square rounded-xl group-hover:opacity-85 transition-opacity"
                      />

                      <div className="pt-3">
                        <h3 className="font-semibold text-gray-800 dark:text-dark-text group-hover:text-primary transition-colors min-w-0">
  <AnimalNameWithFlag
    animal={male}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
    textClassName="break-words leading-tight text-left"
  />
</h3>

                        {[
                          male.color,
                          male.markings,
                          male.coat,
                        ].filter(Boolean).join(' ') && (
                          <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                            {[
                              male.color,
                              male.markings,
                              male.coat,
                            ].filter(Boolean).join(' ')}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {(male.projects || []).map((project) => (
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
                    {t('homePages.breedingMales.none')}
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
