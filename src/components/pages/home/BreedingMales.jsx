
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Dna,
  Heart,
  HeartPulse,
  Users,
  PawPrint,
  Image as ImageIcon,
  ShieldCheck,
  Baby,
  Activity,
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';

// Fixed breeder identity: Mousery Morningstar (CTU2).
const FIXED_CREATOR_ID = breedingAnimalsApi.FIXED_CREATOR_ID;


// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getVariety(animal) {
  return [
    animal?.color,
    animal?.markings,
    animal?.coat,
  ]
    .filter(Boolean)
    .join(' ');
}

function getImageUrl(image) {
  if (!image) return null;

  if (typeof image === 'string') return image;

  if (typeof image === 'object') {
    return (
      image.url ||
      image.imageUrl ||
      image.photoUrl ||
      image.src ||
      null
    );
  }

  return null;
}

function getAnimalImages(animal) {
  const images = [
    animal?.imageUrl,
    animal?.photoUrl,
    ...(Array.isArray(animal?.extraImages) ? animal.extraImages : []),
  ]
    .map(getImageUrl)
    .filter(Boolean);

  return [...new Set(images)];
}

function parseBirthDate(value) {
  if (!value) return null;

  // Parse YYYY-MM-DD as a local calendar date to avoid timezone shifts.
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);

  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDate(value) {
  const date = parseBirthDate(value);
  if (!date) return null;

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function calculateAge(birthDate) {
  const birth = parseBirthDate(birthDate);
  if (!birth) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (birth > today) return null;

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months--;

    const previousMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      0
    );

    days += previousMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const parts = [];

  if (years > 0) {
    parts.push(`${years} year${years !== 1 ? 's' : ''}`);
  }

  if (months > 0) {
    parts.push(`${months} month${months !== 1 ? 's' : ''}`);
  }

  if (days > 0 || parts.length === 0) {
    parts.push(`${days} day${days !== 1 ? 's' : ''}`);
  }

  return parts.join(', ');
}

function hasValue(value) {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

function formatValue(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean).join(', ');
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'object') {
    return null;
  }

  return value;
}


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
      <Icon size={19} className="text-primary shrink-0" />
      <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">
        {children}
      </h3>
    </div>
  );
}

function InfoCard({ label, value }) {
  if (!hasValue(value)) return null;

  const displayValue = formatValue(value);

  if (!displayValue) return null;

  return (
    <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">
        {label}
      </p>

      <p className="text-sm font-medium text-gray-800 dark:text-dark-text whitespace-pre-line">
        {displayValue}
      </p>
    </div>
  );
}

function InfoRow({ label, value }) {
  if (!hasValue(value)) return null;

  const displayValue = formatValue(value);

  if (!displayValue) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2 border-b border-gray-100 dark:border-dark-border last:border-0">
      <span className="text-xs text-gray-500 dark:text-dark-text-secondary sm:w-40 shrink-0">
        {label}
      </span>

      <span className="text-sm text-gray-800 dark:text-dark-text">
        {displayValue}
      </span>
    </div>
  );
}


// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function BreedingMales() {
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedMale, setSelectedMale] = useState(null);
  const [activePhoto, setActivePhoto] = useState(null);

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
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
        const result =
          await breedingAnimalsApi.fetchPublicBreedingAnimals(
            FIXED_CREATOR_ID
          );

        if (!cancelled) {
          setAnimals(Array.isArray(result) ? result : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Failed to load breeding males.');
          console.error('[BreedingMales] Error fetching animals:', err);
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
      (animal.gender ?? animal.sex) === 'Male'
  );

  const projectFilteredAnimals =
    selectedProject === 'All'
      ? filteredAnimals
      : filteredAnimals.filter((animal) =>
          (animal.projects || []).includes(selectedProject)
        );


  // ------------------------------------------------
  // LOAD ANIMAL PROFILE
  // ------------------------------------------------

  const openMale = async (animal, isOffspring = false) => {
    setProfileLoading(true);
    setSelectedMale(null);
    setActivePhoto(null);

    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const found = await breedingAnimalsApi.fetchPublicAnimalById(
        animal.id_public
      );

      const detail = found || animal;

      // Preserve manually maintained information from the gallery.
      const merged = {
        ...animal,
        ...detail,

        projects: animal.projects || [],
        about: animal.about || detail.about || '',
        isOffspring,
      };

      // Parent records are looked up using their actual public IDs.
      const [mother, father] = await Promise.all([
        detail.damId_public
          ? breedingAnimalsApi.fetchPublicAnimalById(detail.damId_public)
              .catch(() => null)
          : Promise.resolve(null),

        detail.sireId_public
          ? breedingAnimalsApi.fetchPublicAnimalById(detail.sireId_public)
              .catch(() => null)
          : Promise.resolve(null),
      ]);

      // Find direct offspring among animals returned by the existing
      // public CTU2 breeding-animals endpoint.
      const directOffspring = animals.filter((candidate) => {
        if (!candidate.id_public || candidate.id_public === detail.id_public) {
          return false;
        }

        return (
          candidate.sireId_public === detail.id_public ||
          candidate.damId_public === detail.id_public
        );
      });

      const profile = {
        ...merged,
        parents: {
          mother,
          father,
        },
        offspring: directOffspring,
      };

      setSelectedMale(profile);

      const photos = getAnimalImages(profile);
      setActivePhoto(photos[0] || null);

    } catch (err) {
      console.error('[BreedingMales] Error loading animal profile:', err);

      // Fall back to the information already available in the gallery.
      setSelectedMale({
        ...animal,
        parents: {},
        offspring: [],
        isOffspring,
      });

      const photos = getAnimalImages(animal);
      setActivePhoto(photos[0] || null);

    } finally {
      setProfileLoading(false);
    }
  };


  // ------------------------------------------------
  // OPEN OFFSPRING
  // ------------------------------------------------

  const openOffspring = (offspring) => {
    openMale(offspring, true);
  };


  // ------------------------------------------------
  // BACK TO GALLERY
  // ------------------------------------------------

  const backToGallery = () => {
    setSelectedMale(null);
    setActivePhoto(null);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  // ------------------------------------------------
  // PROFILE DATA
  // ------------------------------------------------

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-10 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint size={32} className="mx-auto text-primary mb-3" />
          <p className="text-gray-600 dark:text-dark-text-secondary">
            Loading animal profile...
          </p>
        </div>
      </div>
    );
  }

  if (selectedMale) {
    const male = selectedMale;

    const displayName = formatAnimalDisplayName(male);
    const variety = getVariety(male);
    const photos = getAnimalImages(male);

    const birthDate = formatDate(male.birthDate);
    const age = calculateAge(male.birthDate);

    const mother = male.parents?.mother;
    const father = male.parents?.father;

    const hasParents = mother || father;

    const hasGenetics =
      hasValue(male.geneticCode) ||
      hasValue(male.possibleHets) ||
      hasValue(male.carrierTraits);

    const hasBreedingInformation =
      hasValue(male.availableForBreeding) ||
      hasValue(male.breedingRole) ||
      hasValue(male.breedingRestrictions) ||
      hasValue(male.fertilityStatus) ||
      hasValue(male.successfulMatings) ||
      hasValue(male.litterCount) ||
      hasValue(male.offspringCount);

    const hasHealthInformation =
      hasValue(male.healthStatus) ||
      hasValue(male.healthClearances) ||
      hasValue(male.geneticTestResults) ||
      hasValue(male.cardiacClearance) ||
      hasValue(male.chronicConditions) ||
      hasValue(male.healthMonitoringNotes);

    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-8 font-sans">
        <div className="max-w-5xl mx-auto">

          <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

            {/* Back */}
            <button
              onClick={backToGallery}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors mb-7"
            >
              <ArrowLeft size={16} />
              Back to breeding males
            </button>


            {/* ======================================
                MAIN PROFILE
            ====================================== */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-start">

              {/* Main photograph and gallery */}
              <div>
                <AnimalImage
                  image={activePhoto || male.imageUrl || male.photoUrl}
                  name={displayName}
                  className="w-full aspect-square rounded-xl"
                />

                {photos.length > 1 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                    {photos.map((photo, index) => (
                      <button
                        key={`${photo}-${index}`}
                        type="button"
                        onClick={() => setActivePhoto(photo)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                          activePhoto === photo
                            ? 'border-primary'
                            : 'border-transparent'
                        }`}
                      >
                        <img
                          src={photo}
                          alt={`${displayName} photograph ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>


              {/* Main details */}
              <div>
                <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
                  {male.isOffspring ? 'Offspring' : 'Breeding male'}
                </p>

               <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-5">
  {displayName}
</h1>

<div className="flex items-center gap-3 mb-5">
  <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
  <span className="w-2 h-2 rounded-full bg-primary/80" />
  <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
</div>

                {male.projects?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-5">
                    {male.projects.map((project) => (
                      <ProjectBadge
                        key={project}
                        project={project}
                      />
                    ))}
                  </div>
                )}

                <div className="space-y-3 text-sm text-gray-700 dark:text-dark-text-secondary">

                  {variety && (
                    <div className="flex items-start gap-3">
                      <PawPrint
                        size={17}
                        className="text-primary shrink-0 mt-0.5"
                      />
                      <div>
                        <span className="font-semibold">Variety</span>
                        <p>{variety}</p>
                      </div>
                    </div>
                  )}

                  
{birthDate && (
  <div className="flex items-center gap-3">
    <CalendarDays
      size={17}
      className="text-primary shrink-0"
    />
    <div>
    <span className="font-semibold">Birth Date</span>
      <p>{birthDate} {age && ` ~ ${age}`}</p>
    </div>
  </div>
)}

{male.geneticCode && (
  <div className="flex items-center gap-3">
    <Dna
      size={17}
      className="text-primary shrink-0"
    />
    <div>
    <span className="font-semibold">Genetics</span>
      <p>{male.geneticCode}</p>
    </div>
  </div>
)}


                  {(male.manualBreederName || male.breeder) && (
                    <div className="flex items-center gap-3">
                      <Users
                        size={17}
                        className="text-primary shrink-0"
                      />
                      <span>
                        Bred by {male.manualBreederName || male.breeder}
                      </span>
                    </div>
                  )}

                </div>
              </div>
            </div>


            {/* ======================================
                ABOUT
            ====================================== */}

            {male.about ? (
              <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Heart}>
                  About {displayName}
                </SectionHeading>

                <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed whitespace-pre-line">
                  {male.about}
                </p>
              </div>
            ) : (
              <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Heart}>
                  About {displayName}
                </SectionHeading>

                <p className="text-gray-500 dark:text-dark-text-secondary text-sm leading-relaxed whitespace-pre-line">
                  No about information available. Add details about this animal's background, lineage, or characteristics to this section.
                </p>
              </div>
            )}


            {/* ======================================
                CHARACTERISTICS & GENETICS
            ====================================== */}

            {(variety || hasGenetics) && (
              <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Dna}>
                  Characteristics & genetics
                </SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <InfoCard
                    label="Variety"
                    value={variety}
                  />

                  <InfoCard
                    label="Genetic information"
                    value={male.geneticCode}
                  />

                  <InfoCard
                    label="Possible hets"
                    value={male.possibleHets}
                  />

                  <InfoCard
                    label="Carrier traits"
                    value={male.carrierTraits}
                  />

                </div>
              </div>
            )}


            {/* ======================================
                FAMILY & PEDIGREE
            ====================================== */}

            {hasParents && (
              <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Users}>
                  Family & pedigree
                </SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {mother && (
                    <button
                      type="button"
                      onClick={() => openMale(mother)}
                      className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-primary transition-all"
                    >
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                        Mother
                      </p>

                      <div className="flex items-center gap-3">
                        <AnimalImage
                          image={mother.imageUrl || mother.photoUrl}
                          name={formatAnimalDisplayName(mother)}
                          className="w-16 h-16 rounded-lg shrink-0"
                        />

                        <div>
                          <p className="font-semibold text-gray-800 dark:text-dark-text">
                            {formatAnimalDisplayName(mother)}
                          </p>

                          {getVariety(mother) && (
                            <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                              {getVariety(mother)}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  )}

                  {father && (
                    <button
                      type="button"
                      onClick={() => openMale(father)}
                      className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-primary transition-all"
                    >
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                        Father
                      </p>

                      <div className="flex items-center gap-3">
                        <AnimalImage
                          image={father.imageUrl || father.photoUrl}
                          name={formatAnimalDisplayName(father)}
                          className="w-16 h-16 rounded-lg shrink-0"
                        />

                        <div>
                          <p className="font-semibold text-gray-800 dark:text-dark-text">
                            {formatAnimalDisplayName(father)}
                          </p>

                          {getVariety(father) && (
                            <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                              {getVariety(father)}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  )}

                </div>

                <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-3">
                  Parent information is retrieved from the recorded CritterTrack parent relationships.
                </p>
              </div>
            )}


            {/* ======================================
                BREEDING INFORMATION
            ====================================== */}

            {hasBreedingInformation && (
              <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={Baby}>
                  Breeding information
                </SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <InfoCard
                    label="Available for breeding"
                    value={male.availableForBreeding}
                  />

                  <InfoCard
                    label="Breeding role"
                    value={male.breedingRole}
                  />

                  <InfoCard
                    label="Fertility status"
                    value={male.fertilityStatus}
                  />

                  <InfoCard
                    label="Successful matings"
                    value={male.successfulMatings}
                  />

                  <InfoCard
                    label="Litter count"
                    value={male.litterCount}
                  />

                  <InfoCard
                    label="Recorded offspring"
                    value={male.offspringCount}
                  />

                  {male.breedingRestrictions && (
                    <div className="sm:col-span-2">
                      <InfoCard
                        label="Breeding restrictions"
                        value={male.breedingRestrictions}
                      />
                    </div>
                  )}

                </div>
              </div>
            )}


            {/* ======================================
                HEALTH
            ====================================== */}

            {hasHealthInformation && (
              <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7">
                <SectionHeading icon={ShieldCheck}>
                  Health information
                </SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <InfoCard
                    label="Health status"
                    value={male.healthStatus}
                  />

                  <InfoCard
                    label="Health clearances"
                    value={male.healthClearances}
                  />

                  <InfoCard
                    label="Genetic test results"
                    value={male.geneticTestResults}
                  />

                  <InfoCard
                    label="Cardiac clearance"
                    value={male.cardiacClearance}
                  />

                  <InfoCard
                    label="Chronic conditions"
                    value={male.chronicConditions}
                  />

                  {male.healthMonitoringNotes && (
                    <div className="sm:col-span-2">
                      <InfoCard
                        label="Health monitoring notes"
                        value={male.healthMonitoringNotes}
                      />
                    </div>
                  )}

                </div>
              </div>
            )}


            {/* ======================================
                DIRECT OFFSPRING
            ====================================== */}

            {male.offspring?.length > 0 && (
              <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7">

                <div className="flex items-center justify-between mb-5">
                  <SectionHeading icon={PawPrint}>
                    {displayName}'s offspring
                  </SectionHeading>

                  <span className="text-xs text-gray-500 dark:text-dark-text-secondary">
                    {male.offspring.length} animals
                  </span>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-3">

                  {male.offspring.map((offspring) => (
                    <button
                      key={offspring.id_public || offspring._id}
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

                      {getVariety(offspring) && (
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                          {getVariety(offspring)}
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


  // ------------------------------------------------
  // BREEDING MALES GALLERY
  // ------------------------------------------------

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
            Breeding males
          </h1>

          <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed mb-7">
            Meet the males currently part of my breeding program. Select an
            animal to learn more about him, his background and his contribution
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
              Loading breeding males...
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-600">
              {error}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 dark:text-dark-text-secondary">
                  {projectFilteredAnimals.length} males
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
                        <h3 className="font-semibold text-gray-800 dark:text-dark-text group-hover:text-primary transition-colors">
                          {formatAnimalDisplayName(male)}
                        </h3>

                        {getVariety(male) && (
                          <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                            {getVariety(male)}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {(male.projects || []).map((project) => (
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
                    No males in this project yet.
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
