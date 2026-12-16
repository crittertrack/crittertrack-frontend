
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Dna,
  Heart,
  Users,
  PawPrint,
  Image as ImageIcon,
  User,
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
        // Use the public endpoint that fetches ALL animals without authentication
        const result = await breedingAnimalsApi.fetchAllAnimalsPublic();

        if (!cancelled) {
          setAnimals(
            Array.isArray(result)
              ? result.map((animal) => ({
                  ...animal,
                  variety: animal.variety || [animal.color, animal.markings, animal.coat].filter(Boolean).join(' '),
                  gender: animal.gender ?? animal.sex,
                  dateOfBirth: animal.dateOfBirth || animal.birthDate,
                }))
              : []
          );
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

  const normalizeAnimal = (animal, fallback = {}) => {
    const source = { ...fallback, ...(animal || {}) };
    const varietyParts = [source.color, source.markings, source.coat].filter(Boolean);

    return {
      ...source,
      variety: source.variety || (varietyParts.length ? varietyParts.join(' ') : fallback.variety || ''),
      dateOfBirth: source.dateOfBirth || source.birthDate || fallback.dateOfBirth || fallback.birthDate || null,
      gender: source.gender ?? source.sex ?? fallback.gender ?? fallback.sex ?? null,
      breeder: source.breederName || fallback.breederName || null,
      geneticCode: source.geneticCode || fallback.geneticCode || null,
      projects: Array.isArray(source.projects)
        ? source.projects
        : (Array.isArray(fallback.projects) ? fallback.projects : []),
    };
  };

  const openFemale = async (female) => {
    try {
      const found = await breedingAnimalsApi.fetchAnimalAllFields(female.id_public);

      // Keep the gallery record as a fallback, but let actual database detail fields win.
      // normalizeAnimal prevents missing API properties from erasing values already available.
      const detail = normalizeAnimal(found, female);

      // Resolve parent IDs to animal records so the profile shows registered names.
      const [sireRecord, damRecord] = await Promise.all([
        detail.sireId_public
          ? breedingAnimalsApi.fetchAnimalAllFields(detail.sireId_public).catch(() => null)
          : Promise.resolve(null),
        detail.damId_public
          ? breedingAnimalsApi.fetchAnimalAllFields(detail.damId_public).catch(() => null)
          : Promise.resolve(null),
      ]);

      const getAnimalName = (record, fallbackName, fallbackId) => {
        if (record) return formatAnimalDisplayName(record);
        return fallbackName || fallbackId || null;
      };

      // The public creator list contains CTU2 animals. Merge matching offspring from
      // that list with offspring explicitly supplied by the individual-animal endpoint.
      const offspringFromList = animals.filter((animal) =>
        animal.sireId_public === detail.id_public || animal.damId_public === detail.id_public
      );
      const offspringById = new Map();
      const apiOffspring = Array.isArray(detail.offspring) ? detail.offspring : [];

      [...apiOffspring, ...offspringFromList].filter(Boolean).forEach((offspring, index) => {
        const key = offspring.id_public || offspring.id || `offspring-${index}`;
        offspringById.set(key, normalizeAnimal(offspring));
      });

      const profile = {
        ...detail,
        // Preserve manually written gallery text unless the detail endpoint has its own value.
        about: detail.about || female.about || null,
        breeder: detail.breederName || female.breederName || null,
        sire: getAnimalName(sireRecord, detail.sire, detail.sireId_public),
        dam: getAnimalName(damRecord, detail.dam, detail.damId_public),
        offspring: Array.from(offspringById.values()),
      };

      setSelectedFemale({
        ...profile,
        displayName: formatAnimalDisplayName(profile),
      });
    } catch (err) {
      console.error('[BreedingFemales] Error fetching public animal details:', err);
      // Do not show a blank profile if the detail request fails.
      setSelectedFemale(normalizeAnimal(female));
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openOffspring = (offspring) => {
    setSelectedFemale({
      ...normalizeAnimal(offspring),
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

                  {female.gender && (
                    <div className="flex items-center gap-3">
                      <User size={17} className="text-primary" />
                      <span>{female.gender}</span>
                    </div>
                  )}

                  {female.breeder && (
                    <div className="flex items-center gap-3">
                      <Users size={17} className="text-primary" />
                      <span>{female.breeder}</span>
                    </div>
                  )}

                  {female.geneticCode && (
                    <div className="flex items-center gap-3">
                      <Dna size={17} className="text-primary" />
                      <span>{female.geneticCode}</span>
                    </div>
                  )}

                  {female.sire && (
                    <div className="flex items-center gap-3">
                      <User size={17} className="text-primary" />
                      <span>Sire: {female.sire}</span>
                    </div>
                  )}

                  {female.dam && (
                    <div className="flex items-center gap-3">
                      <User size={17} className="text-primary" />
                      <span>Dam: {female.dam}</span>
                    </div>
                  )}

                  {female.dateOfBirth && (
                    <div className="flex items-center gap-3">
                      <CalendarDays size={17} className="text-primary" />
                      <span>Born {female.dateOfBirth}</span>
                    </div>
                  )}

                  {female.dateOfBirth && !Number.isNaN(new Date(female.dateOfBirth).getTime()) && (
                    <div className="flex items-center gap-3">
                      <Heart size={17} className="text-primary" />
                      <span>
                        {Math.floor((Date.now() - new Date(female.dateOfBirth).getTime()) / 31557600000)} years old
                      </span>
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
            {(female.variety || female.geneticCode) && (
              <div className="mt-9 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Dna}>
                  Characteristics & genetics
                </SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    ['Variety', female.variety],
                    ['Genetic information', female.geneticCode],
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
            {(female.sire || female.dam) && (
              <div className="mt-9 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Users}>
                  Family & pedigree
                </SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {female.dam && (
                    <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">
                        Mother
                      </p>
                      <p className="font-medium text-gray-800 dark:text-dark-text">
                        {female.dam}
                      </p>
                    </div>
                  )}

                  {female.sire && (
                    <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">
                        Father
                      </p>
                      <p className="font-medium text-gray-800 dark:text-dark-text">
                        {female.sire}
                      </p>
                    </div>
                  )}
                </div>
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
