
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import apiClient from '../../../utils/apiClient';
import {
  ArrowLeft,
  CalendarDays,
  Dna,
  Heart,
  Users,
  PawPrint,
  Image as ImageIcon,
} from 'lucide-react';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';

// Fixed breeder identity — these galleries always show Mousery Morningstar's (CTU2) animals,
// independent of whoever is logged in.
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

function ProjectBadge({ project }) {
  return (
    <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-page-bg dark:bg-dark-bg text-gray-700 dark:text-dark-text-secondary">
      {project}
    </span>
  );
}

function SectionHeading({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon size={19} className="text-primary" />
      <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">
        {children}
      </h3>
    </div>
  );
}

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function BreedingFemales() {
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedFemale, setSelectedFemale] = useState(null);

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadAnimals = async () => {
      setLoading(true);
      setError(null);

      try {
        const animals = await breedingAnimalsApi.fetchPublicBreedingAnimals(FIXED_CREATOR_ID);

        if (!cancelled) {
          setAnimals(animals);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Failed to load animals');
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

  // --------------------------------------------------
  // FILTER FEMALE BREEDING ANIMALS
  // Eligibility:
  //   - creator ID is CTU2 (Mousery Morningstar)
  //   - not transferred to another keeper (isOwned !== false)
  //   - breeder status is 'Breeder'
  //   - sex is Female
  // --------------------------------------------------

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

  // --------------------------------------------------
  // PROFILE NAVIGATION
  // --------------------------------------------------

  const openFemale = async (female) => {
    // Fetch full animal details from the public database endpoint
    // This works without authentication, allowing public visitors to view animal details
    try {
      const found = await breedingAnimalsApi.fetchPublicAnimalById(female.id_public);
      // Debug: log what was fetched and key field names
      console.log('[BreedingFemales] fetchPublicAnimalById result for', female.id_public, ':', found ? Object.keys(found).length + ' keys' : 'null');
      if (found) {
        // Debug: log key field names to see if UI fields exist
        const keys = Object.keys(found);
        console.log('[BreedingFemales] API has keys:', keys.slice(0, 30));
        console.log('[BreedingFemales] API has variety:', 'variety' in found);
        console.log('[BreedingFemales] API has coatType:', 'coatType' in found);
        console.log('[BreedingFemales] API has dateOfBirth:', 'dateOfBirth' in found);
        console.log('[BreedingFemales] API has age:', 'age' in found);
        console.log('[BreedingFemales] API has about:', 'about' in found);
        console.log('[BreedingFemales] API has parents:', 'parents' in found);
        console.log('[BreedingFemales] API has offspring:', 'offspring' in found);
        // Use formatAnimalDisplayName to show prefix/suffix (kennel names, flag emojis, etc.)
        setSelectedFemale({ ...female, ...found, displayName: formatAnimalDisplayName(found) });
      } else {
        // Not found in public data, fall back to gallery data
        console.warn('[BreedingFemales] Animal not found in public data, using gallery data for', female.id_public);
        setSelectedFemale(female);
      }
    } catch (err) {
      // If fetch fails for any reason, fall back to the gallery animal object
      console.error('[BreedingFemales] Error fetching public animal details:', err);
      setSelectedFemale(female);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openOffspring = (offspring) => {
    setSelectedFemale({
      ...offspring,
      projects: [],
      isOffspring: true,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToGallery = () => {
    setSelectedFemale(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --------------------------------------------------
  // INDIVIDUAL ANIMAL PROFILE
  // --------------------------------------------------

  if (selectedFemale) {
    const female = selectedFemale;

    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-8 font-sans">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

            <button
              onClick={backToGallery}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors mb-6"
            >
              <ArrowLeft size={16} />
              Back to Breeding females
            </button>

            {/* Main profile */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-start">

              <AnimalImage
                image={female.imageUrl || female.photoUrl}
                name={formatAnimalDisplayName(female)}
                className="w-full aspect-square rounded-xl"
              />

              <div>
                <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
                  {female.isOffspring ? 'Offspring' : 'Breeding female'}
                </p>

                <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-4">
                  {formatAnimalDisplayName(female)}
                </h1>

                {female.projects?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-5">
                    {female.projects.map((project) => (
                      <ProjectBadge key={project} project={project} />
                    ))}
                  </div>
                )}

                <div className="space-y-3 text-sm text-gray-700 dark:text-dark-text-secondary">

                  {female.variety && (
                    <div className="flex items-center gap-3">
                      <PawPrint size={17} className="text-primary" />
                      <span>{female.variety}</span>
                    </div>
                  )}

                  {female.coatType && (
                    <div className="flex items-center gap-3">
                      <Dna size={17} className="text-primary" />
                      <span>{female.coatType}</span>
                    </div>
                  )}

                  {female.dateOfBirth && (
                    <div className="flex items-center gap-3">
                      <CalendarDays size={17} className="text-primary" />
                      <span>Born {female.dateOfBirth}</span>
                    </div>
                  )}

                  {female.age && (
                    <div className="flex items-center gap-3">
                      <Heart size={17} className="text-primary" />
                      <span>{female.age}</span>
                    </div>
                  )}

                  {female.breeder && (
                    <div className="flex items-center gap-3">
                      <Users size={17} className="text-primary" />
                      <span>{female.breeder}</span>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* About */}
            {female.about && (
              <div className="mt-9">
                <SectionHeading icon={Heart}>
                  About {formatAnimalDisplayName(female)}
                </SectionHeading>

                <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                  {female.about}
                </p>
              </div>
            )}

            {/* Characteristics */}
            {(female.variety || female.coatType || female.genetics) && (
              <div className="mt-9 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Dna}>
                  Characteristics & genetics
                </SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    ['Variety', female.variety],
                    ['Coat type', female.coatType],
                    ['Genetic information', female.genetics],
                  ]
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4"
                      >
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">
                          {label}
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-dark-text">
                          {value}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Family */}
            {female.parents &&
              (female.parents.mother || female.parents.father) && (
                <div className="mt-9 border-t border-gray-200 dark:border-dark-border pt-7">
                  <SectionHeading icon={Users}>
                    Family & pedigree
                  </SectionHeading>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {female.parents.mother && (
                      <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">
                          Mother
                        </p>
                        <p className="font-medium text-gray-800 dark:text-dark-text">
                          {female.parents.mother}
                        </p>
                      </div>
                    )}

                    {female.parents.father && (
                      <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">
                          Father
                        </p>
                        <p className="font-medium text-gray-800 dark:text-dark-text">
                          {female.parents.father}
                        </p>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-3">
                    Full pedigree information will be connected through CritterTrack.
                  </p>
                </div>
              )}

            {/* Direct offspring */}
            {female.offspring?.length > 0 && (
              <div className="mt-9 border-t border-gray-200 dark:border-dark-border pt-7">

                <div className="flex items-center justify-between mb-5">
                  <SectionHeading icon={PawPrint}>
                    {formatAnimalDisplayName(female)}'s offspring
                  </SectionHeading>

                  <span className="text-xs text-gray-500 dark:text-dark-text-secondary">
                    {female.offspring.length} animals
                  </span>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-3">
                  {female.offspring.map((offspring) => (
                    <button
                      key={offspring.id_public || offspring.id}
                      onClick={() => openOffspring(offspring)}
                      className="flex-shrink-0 w-32 text-left group"
                    >
                      <AnimalImage
                        image={offspring.imageUrl || offspring.photoUrl}
                        name={formatAnimalDisplayName(offspring)}
                        className="w-full aspect-square rounded-lg group-hover:opacity-80 transition-opacity"
                      />

                      <p className="font-semibold text-sm text-gray-800 dark:text-dark-text mt-2 group-hover:text-primary transition-colors">
                        {formatAnimalDisplayName(offspring)}
                      </p>

                      {offspring.variety && (
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                          {offspring.variety}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // BREEDING FEMALES GALLERY
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

          <nav className="mb-5">
            <NavLink
              to="/morningstar"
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

          {/* Loading and errors */}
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

                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                          {female.variety}
                        </p>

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
                  <PawPrint size={32} className="mx-auto text-primary mb-3" />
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
