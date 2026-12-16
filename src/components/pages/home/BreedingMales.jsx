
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
  ShieldCheck,
  Baby,
  DnaIcon,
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

  // Handle date-only values without timezone shifting.
  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (match) {
      const [, year, month, day] = match;
      const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
      );

      return Number.isNaN(date.getTime()) ? null : date;
    }
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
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
    parts.push(`${years} year${years === 1 ? '' : 's'}`);
  }

  if (months > 0) {
    parts.push(`${months} month${months === 1 ? '' : 's'}`);
  }

  if (days > 0 || parts.length === 0) {
    parts.push(`${days} day${days === 1 ? '' : 's'}`);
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

function hasAnyValue(values) {
  return values.some(hasValue);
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

function EmptyMessage({ children = 'No information has been added yet.' }) {
  return (
    <p className="text-sm text-gray-500 dark:text-dark-text-secondary italic py-2">
      {children}
    </p>
  );
}

function ProfileSection({ icon, title, children, className = '' }) {
  return (
    <section
    className={`rounded-2xl border-2 border-primary dark:border-primary/70 bg-white dark:bg-dark-card-bg shadow-sm p-5 sm:p-6 ${className}`}
    >
      <SectionHeading icon={icon}>
        {title}
      </SectionHeading>

      {children}
    </section>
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
          setAnimals(
            Array.isArray(result)
              ? result.map((a) => ({
                  ...a,
                  gender: a.gender ?? a.sex,
                }))
              : []
          );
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
      const found = await breedingAnimalsApi.fetchAnimalAllFields(
        animal.id_public
      );

      const detail = found || animal;

      // Preserve manually maintained information from the gallery.
      // Also preserve breeding-specific fields from the API detail.
      const merged = {
        ...animal,
        ...detail,
        projects: animal.projects || [],
        about: animal.about || detail.about || '',
        isOffspring,
        // Preserve breeding count fields from API detail (may be missing from gallery data)
        offspringCount: detail.offspringCount ?? animal.offspringCount,
        litterCount: detail.litterCount ?? animal.litterCount,
        availableForBreeding: detail.availableForBreeding ?? animal.availableForBreeding,
        breedingRole: detail.breedingRole ?? animal.breedingRole,
        fertilityStatus: detail.fertilityStatus ?? animal.fertilityStatus,
        successfulMatings: detail.successfulMatings ?? animal.successfulMatings,
      };

      // Compute breeder name from breeder profile if breederId_public is available.
      let breederName;
      if (detail.breederId_public) {
        try {
          const breederResponse = await apiClient.get(
            `/public/profiles/search?query=${detail.breederId_public}&limit=1`
          );
          if (breederResponse.data && breederResponse.data.length > 0) {
            const breeder = breederResponse.data[0];
            const showPersonalName = breeder.showPersonalName ?? false;
            const showBreederName = breeder.showBreederName ?? false;
            if (showBreederName && showPersonalName && breeder.personalName && breeder.breederName) {
              breederName = `${breeder.personalName} (${breeder.breederName})`;
            } else if (showBreederName && breeder.breederName) {
              breederName = breeder.breederName;
            } else if (showPersonalName && breeder.personalName) {
              breederName = breeder.personalName;
            } else {
              breederName = 'Anonymous Breeder';
            }
          }
        } catch (error) {
          console.error('[BreedingMales] Error fetching breeder profile:', error);
        }
      } else if (detail.manualBreederName) {
        breederName = detail.manualBreederName;
      }

      // Retrieve parents using their actual public IDs.
      const [mother, father] = await Promise.all([
        detail.damId_public
          ? breedingAnimalsApi
              .fetchAnimalAllFields(detail.damId_public)
              .catch(() => null)
          : Promise.resolve(null),

        detail.sireId_public
          ? breedingAnimalsApi
              .fetchAnimalAllFields(detail.sireId_public)
              .catch(() => null)
          : Promise.resolve(null),
      ]);

      // Find direct offspring among animals returned by the
      // existing public CTU2 breeding-animals endpoint.
      const directOffspring = animals.filter((candidate) => {
        if (
          !candidate.id_public ||
          candidate.id_public === detail.id_public
        ) {
          return false;
        }

        return (
          candidate.sireId_public === detail.id_public ||
          candidate.damId_public === detail.id_public
        );
      });

      const profile = {
        ...merged,
        breederName,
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

      // Fall back to the information already available in the gallery,
      // preserving breeding count fields so the profile shows correct data.
      setSelectedMale({
        ...animal,
        parents: {},
        offspring: [],
        isOffspring,
        offspringCount: animal.offspringCount,
        litterCount: animal.litterCount,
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
  // PROFILE LOADING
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


  // ------------------------------------------------
  // ANIMAL PROFILE
  // ------------------------------------------------

  if (selectedMale) {
    const male = selectedMale;

    const displayName = formatAnimalDisplayName(male);
    const variety = getVariety(male);
    const photos = getAnimalImages(male);

    const birthDate = formatDate(male.birthDate);
    const age = calculateAge(male.birthDate);

    const mother = male.parents?.mother;
    const father = male.parents?.father;

    const hasGenetics = hasAnyValue([
      male.geneticCode,
      male.possibleHets,
      male.carrierTraits,
    ]);

    const hasBreedingInformation = hasAnyValue([
      male.availableForBreeding,
      male.breedingRole,
      male.breedingRestrictions,
      male.fertilityStatus,
      male.successfulMatings,
      male.litterCount,
      male.offspringCount,
    ]);

    const hasHealthInformation = hasAnyValue([
      male.healthStatus,
      male.healthClearances,
      male.geneticTestResults,
      male.cardiacClearance,
      male.chronicConditions,
      male.healthMonitoringNotes,
    ]);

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

                {/* Decorative divider */}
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

                  {male.carrierTraits && (
                    <div className="flex items-start gap-3">
                      <Dna
                        size={17}
                        className="text-primary shrink-0 mt-0.5"
                      />
                      <div>
                        <span className="font-semibold">Carried genes</span>
                        <p>{male.carrierTraits}</p>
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
                        <span className="font-semibold">Birthdate & Age</span>
                        <p>
                          {birthDate} {age && ` ~ ${age}`}
                        </p>
                      </div>
                    </div>
                  )}

                  {male.geneticCode && (
                    <div className="flex items-start gap-3">
                      <Dna
                        size={17}
                        className="text-primary shrink-0 mt-0.5"
                      />
                      <div>
                        <span className="font-semibold">Genetic Code</span>
                        <p>{male.geneticCode}</p>
                      </div>
                    </div>
                  )}

                  {(male.breederName) && (
                    <div className="flex items-center gap-3">
                      <Users
                        size={17}
                        className="text-primary shrink-0"
                      />
                      <span className="font-semibold">Bred by</span>
                      <span>
                      {male.breederName}
                      </span>
                    </div>
                  )}

                  {male.breederAssignedId && (
                    <div className="flex items-start gap-3">
                      <Dna
                        size={17}
                        className="text-primary shrink-0 mt-0.5"
                      />
                      <div>
                        <span className="font-semibold">Identification</span>
                        <p>{male.breederAssignedId}</p>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>


            {/* Divider between the main profile and information columns */}
<div className="flex items-center gap-3 mt-10 mb-7">
  <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
  <span className="w-2 h-2 rounded-full bg-primary/80" />
  <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
</div>

{/* ======================================
    FOUR PROFILE SECTIONS
    Row 1: Family | About
    Row 2: Breeding | Health
====================================== */}

<div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* FAMILY & PEDIGREE — TOP LEFT */}
              <ProfileSection
                icon={Users}
                title="Family & pedigree"
              >
                {mother || father ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {mother ? (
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

                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-gray-800 dark:text-dark-text">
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
                    ) : (
                      <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                          Mother
                        </p>
                        <EmptyMessage>No mother recorded.</EmptyMessage>
                      </div>
                    )}

                    {father ? (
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

                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-gray-800 dark:text-dark-text">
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
                    ) : (
                      <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                          Father
                        </p>
                        <EmptyMessage>No father recorded.</EmptyMessage>
                      </div>
                    )}

                  </div>
                ) : (
                  <EmptyMessage>
                    No parent or pedigree information has been recorded yet.
                  </EmptyMessage>
                )}

                <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-4">
                  Parent information is retrieved from the recorded CritterTrack parent relationships.
                </p>
              </ProfileSection>


              {/* ABOUT — TOP RIGHT */}
              <ProfileSection
                icon={Heart}
                title={`About ${displayName}`}
              >
                {male.about ? (
                  <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed whitespace-pre-line">
                    {male.about}
                  </p>
                ) : (
                  <EmptyMessage>
                    No introduction has been added for this animal yet.
                  </EmptyMessage>
                )}
              </ProfileSection>


              {/* BREEDING INFORMATION — BOTTOM LEFT */}
<ProfileSection
  icon={Baby}
  title="Breeding information"
>
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

    <InfoCard
  label="Breeding status"
  value={Number(male.offspringCount || 0) > 0 ? "Proven" : "Not yet proven"}
/>

    <InfoCard
      label="Amount of litters"
      value={male.litterCount ?? 0}
    />

    <InfoCard
      label="Amount of offspring"
      value={male.offspringCount ?? 0}
    />

  </div>
</ProfileSection>


              {/* HEALTH — BOTTOM RIGHT */}
              <ProfileSection
                icon={ShieldCheck}
                title="Health information"
              >
                {hasHealthInformation ? (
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

                    {hasValue(male.healthMonitoringNotes) && (
                      <div className="sm:col-span-2">
                        <InfoCard
                          label="Health monitoring notes"
                          value={male.healthMonitoringNotes}
                        />
                      </div>
                    )}

                  </div>
                ) : (
                  <EmptyMessage>
                    No health information has been recorded yet.
                  </EmptyMessage>
                )}
              </ProfileSection>

            </div>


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
