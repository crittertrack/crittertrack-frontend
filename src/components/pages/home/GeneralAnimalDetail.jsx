
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Baby,
  Brain,
  CalendarDays,
  Dna,
  Heart,
  House,
  Image as ImageIcon,
  Layers,
  Palette,
  PawPrint,
  Pipette,
  ScanBarcode,
  Sprout,
  Users,
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import apiClient from '../../../utils/apiClient';
import { isDeadStatus } from '../../../utils/constants';
import { getAnimalPhenotypeDisplay } from '../../../utils/animalPhenotypeDisplay';
import AnimalNameWithFlag from '../../../components/AnimalNameWithFlag';
import { useTranslation } from 'react-i18next';
import { getProjectLabel } from '../../../utils/projectLabel';
import { getBehaviorLabel } from '../../../utils/behaviorLabel';

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const FIXED_CREATOR_ID = 'CTU2';

// --------------------------------------------------
// PUBLIC DATA HELPERS
// --------------------------------------------------

function unwrapPublicList(payload) {
  if (Array.isArray(payload)) return payload;

  if (!payload || typeof payload !== 'object') return [];

  if (Array.isArray(payload.animals)) return payload.animals;
  if (Array.isArray(payload.results)) return payload.results;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.litters)) return payload.litters;

  if (payload.animal && typeof payload.animal === 'object') {
    return unwrapPublicList(payload.animal);
  }

  if (payload.data && typeof payload.data === 'object') {
    return unwrapPublicList(payload.data);
  }

  if (payload.result && typeof payload.result === 'object') {
    return unwrapPublicList(payload.result);
  }

  return [payload];
}

async function fetchPublicAnimalById(idPublic) {
  if (!idPublic) return null;

  const response = await apiClient.get(
    `/public/global/animals?id_public=${encodeURIComponent(idPublic)}`
  );

  const animals = unwrapPublicList(response.data);

  return (
    animals.find(
      animal => String(animal?.id_public) === String(idPublic)
    ) || null
  );
}

async function fetchPublicOffspring(idPublic) {
  if (!idPublic) return [];

  const response = await apiClient.get(
    `/public/animal/${encodeURIComponent(idPublic)}/offspring`
  );

  return unwrapPublicList(response.data);
}

async function fetchPublicBreedingAnimals() {
  const response = await apiClient.get(
    `/public/animals/${FIXED_CREATOR_ID}`
  );

  return unwrapPublicList(response.data);
}

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getAnimalRoute(animal, breederAnimals = []) {
  if (!animal?.id_public) return null;

  const galleryAnimal = breederAnimals.find(
    item =>
      String(item.id_public) === String(animal.id_public) &&
      item.status === 'Breeder' &&
      item.isOwned !== false
  );

  const isOurBreeder =
    !!galleryAnimal ||
    (
      animal.creatorId_public === FIXED_CREATOR_ID &&
      animal.isOwned !== false &&
      animal.status === 'Breeder'
    );

  if (isOurBreeder) {
    const gender =
      galleryAnimal?.gender ??
      galleryAnimal?.sex ??
      animal.gender ??
      animal.sex;

    if (gender === 'Male') {
      return `/animal/male/${animal.id_public}`;
    }

    if (gender === 'Female') {
      return `/animal/female/${animal.id_public}`;
    }
  }

  return `/animal/general/${animal.id_public}`;
}

function getVariety(animal) {
  return [animal?.color, animal?.markings, animal?.coat]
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

  return `${String(date.getDate()).padStart(2, '0')}/${String(
    date.getMonth() + 1
  ).padStart(2, '0')}/${date.getFullYear()}`;
}

function calculateAge(t, birthDate, deceasedDate = null) {
  const birth = parseBirthDate(birthDate);

  if (!birth) return null;

  const endDate = deceasedDate
    ? parseBirthDate(deceasedDate)
    : new Date();

  if (!endDate || birth > endDate) return null;

  let years = endDate.getFullYear() - birth.getFullYear();
  let months = endDate.getMonth() - birth.getMonth();
  let days = endDate.getDate() - birth.getDate();

  if (days < 0) {
    months--;

    const previousMonth = new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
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
    parts.push(t('homePages.animalDetail.years', { count: years }));
  }

  if (months > 0) {
    parts.push(t('homePages.animalDetail.months', { count: months }));
  }

  if (days > 0 || parts.length === 0) {
    parts.push(t('homePages.animalDetail.days', { count: days }));
  }

  return parts.join(', ');
}

function hasValue(value) {
  if (value === null || value === undefined || value === '') {
    return false;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return true;
}

function formatArrayOfObjects(items) {
  if (!Array.isArray(items)) return '';

  return items
    .filter(Boolean)
    .map(item => item.locus || item.name || item.percent || '')
    .filter(Boolean)
    .join(', ');
}

function formatValue(t, value) {
  if (Array.isArray(value)) {
    if (value.length > 0 && typeof value[0] === 'object') {
      return formatArrayOfObjects(value);
    }

    return value.filter(Boolean).join(', ');
  }

  if (typeof value === 'boolean') {
    return value ? t('homePages.animalDetail.yes') : t('homePages.animalDetail.no');
  }

  if (typeof value === 'object') {
    return null;
  }

  return value;
}

function hasAnyValue(values) {
  return values.some(hasValue);
}

function getPossibleCarriers(animal) {
  let phenotypeDisplay = null;

  try {
    phenotypeDisplay = getAnimalPhenotypeDisplay(animal);
  } catch (error) {
    console.error(
      '[GeneralAnimalDetail] Error formatting possible carried genes:',
      error
    );
  }

  const possibleCarriers = Array.isArray(
    phenotypeDisplay?.possibleCarriers
  )
    ? phenotypeDisplay.possibleCarriers.filter(Boolean)
    : [];

  if (possibleCarriers.length > 0) {
    return possibleCarriers;
  }

  return Array.isArray(animal?.possibleHets)
    ? animal.possibleHets
        .filter(entry => entry && entry.locus && entry.percent)
        .map(entry => entry.locus)
    : [];
}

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
          className="w-full h-full object-cover max-w-full"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center text-accent-purple/70">
          <ImageIcon size={34} strokeWidth={1.3} />
          <span className="mt-2 text-xs">{t('homePages.animalPhotograph')}</span>
        </div>
      )}
    </div>
  );
}

function ProjectBadge({ project }) {
  const { t } = useTranslation();

  return (
    <span className="inline-flex items-center rounded-full bg-page-bg px-3 py-1 text-xs font-medium text-gray-700 dark:bg-dark-bg dark:text-dark-text-secondary">
      {getProjectLabel(t, project)}
    </span>
  );
}

function SectionHeading({ icon: Icon, children }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <Icon size={19} className="shrink-0 text-accent-purple" />
      <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">
        {children}
      </h3>
    </div>
  );
}

function InfoCard({ label, value }) {
  const { t } = useTranslation();

  if (!hasValue(value)) return null;

  const displayValue = formatValue(t, value);

  if (displayValue === null || displayValue === '') return null;

  return (
    <div className="min-w-0 rounded-lg bg-gray-50 dark:bg-dark-surface p-3 sm:p-4">
      <p className="mb-1 text-xs text-gray-500 dark:text-dark-text-secondary">
        {label}
      </p>

      <p className="whitespace-pre-line text-sm font-medium text-gray-800 dark:text-dark-text">
        {displayValue}
      </p>
    </div>
  );
}

function EmptyMessage({ children }) {
  const { t } = useTranslation();

  return (
    <p className="py-2 text-sm italic text-gray-500 dark:text-dark-text-secondary">
      {children || t('homePages.animalDetail.noInformation')}
    </p>
  );
}

function ProfileSection({
  icon,
  title,
  children,
  className = '',
}) {
  return (
    <section
      className={`rounded-2xl border-2 border-accent-purple bg-white p-5 shadow-sm dark:border-accent-purple/70 dark:bg-dark-card-bg sm:p-6 ${className}`}
    >
      <SectionHeading icon={icon}>{title}</SectionHeading>
      {children}
    </section>
  );
}

// --------------------------------------------------
// MAIN PROFILE COMPONENT
// --------------------------------------------------

export default function GeneralAnimalDetail({
  id_public: propIdPublic,
}) {
  const { t } = useTranslation();
  const params = useParams();
  const id_public = propIdPublic || params.id_public || params.id;
  const navigate = useNavigate();

  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(null);
  const [ownerName, setOwnerName] = useState(null);
  const [breederName, setBreederName] = useState(null);
  const [lastLitterDate, setLastLitterDate] = useState(null);
  const [totalLitters, setTotalLitters] = useState(0);

  // --------------------------------------------------
  // LOAD ANIMAL AND RELATED PUBLIC DATA
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadAnimal = async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
        setAnimal(null);
        setActivePhoto(null);
        setOwnerName(null);
        setBreederName(null);
        setLastLitterDate(null);
        setTotalLitters(0);
      }

      try {
        if (!id_public) {
          throw new Error('No animal ID provided.');
        }

        // Load the selected animal's public record.
        const detail = await fetchPublicAnimalById(id_public);

        if (!detail) {
          if (!cancelled) setAnimal(null);
          return;
        }

        // Load parents, offspring and our breeder gallery independently.
        const [
          motherResult,
          fatherResult,
          offspringResult,
          breederAnimalsResult,
        ] = await Promise.allSettled([
          detail.damId_public
            ? fetchPublicAnimalById(detail.damId_public)
            : Promise.resolve(null),

          detail.sireId_public
            ? fetchPublicAnimalById(detail.sireId_public)
            : Promise.resolve(null),

          fetchPublicOffspring(detail.id_public),

          fetchPublicBreedingAnimals(),
        ]);

        if (cancelled) return;

        const mother =
          motherResult.status === 'fulfilled'
            ? motherResult.value
            : null;

        const father =
          fatherResult.status === 'fulfilled'
            ? fatherResult.value
            : null;

        const breederGalleryAnimals =
          breederAnimalsResult.status === 'fulfilled'
            ? breederAnimalsResult.value
            : [];

        if (motherResult.status === 'rejected') {
          console.warn(
            '[GeneralAnimalDetail] Could not load mother:',
            motherResult.reason
          );
        }

        if (fatherResult.status === 'rejected') {
          console.warn(
            '[GeneralAnimalDetail] Could not load father:',
            fatherResult.reason
          );
        }

        if (breederAnimalsResult.status === 'rejected') {
          console.warn(
            '[GeneralAnimalDetail] Could not load breeder gallery:',
            breederAnimalsResult.reason
          );
        }

        let offspringLitters = [];

        if (offspringResult.status === 'fulfilled') {
          offspringLitters = offspringResult.value;
        } else {
          console.error(
            '[GeneralAnimalDetail] Could not load offspring:',
            offspringResult.reason
          );
        }

        // Flatten the litter groups into a unique list of direct offspring.
        const offspringMap = new Map();

        offspringLitters.forEach(litter => {
          (litter.offspring || []).forEach(offspring => {
            if (offspring?.id_public) {
              offspringMap.set(
                String(offspring.id_public),
                offspring
              );
            }
          });
        });

        const directOffspring = Array.from(offspringMap.values());

        const litterCount = offspringLitters.length;

        const selectedAnimalId = String(detail.id_public);

const mostRecentLitter = offspringLitters
  .filter(litter => {
    const sireId = String(litter.sireId_public || '');
    const damId = String(litter.damId_public || '');

    return (
      (sireId === selectedAnimalId ||
        damId === selectedAnimalId) &&
      litter.birthDate
    );
  })
  .sort((a, b) => {
    const dateA = parseBirthDate(a.birthDate);
    const dateB = parseBirthDate(b.birthDate);

    return (dateB?.getTime() || 0) - (dateA?.getTime() || 0);
  })[0] || null;

        const profile = {
          ...detail,
          parents: {
            mother,
            father,
          },
          offspring: directOffspring,
          breederGalleryAnimals,
          totalLitters: litterCount,
        };

        if (cancelled) return;

        setAnimal(profile);
        setTotalLitters(litterCount);
        setLastLitterDate(mostRecentLitter?.birthDate || null);

        const photos = getAnimalImages(profile);
        setActivePhoto(photos[0] || null);

      } catch (error) {
        console.error(
          '[GeneralAnimalDetail] Error loading animal:',
          error
        );

        if (!cancelled) {
          setAnimal(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadAnimal();

    // Re-fetch when animal privacy changes globally
    const refreshAnimal = () => loadAnimal({ silent: true });
    window.addEventListener('animal-updated', refreshAnimal);
    window.addEventListener('animals-changed', refreshAnimal);

    return () => {
      cancelled = true;
      window.removeEventListener('animal-updated', refreshAnimal);
      window.removeEventListener('animals-changed', refreshAnimal);
    };
  }, [id_public]);

  // --------------------------------------------------
  // RESOLVE OWNER NAME
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function resolveOwnerName() {
      const manualName =
        animal?.manualOwnerName ||
        animal?.manualownerName ||
        null;

      if (!animal) {
        setOwnerName(null);
        return;
      }

      if (!animal.ownerId_public) {
        setOwnerName(manualName);
        return;
      }

      setOwnerName(manualName);

      try {
        const response = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(
            animal.ownerId_public
          )}&limit=1`
        );

        if (cancelled) return;

        const owners = unwrapPublicList(response.data);
        const owner = owners[0];

        if (!owner) {
          setOwnerName(manualName);
          return;
        }

        const showPersonalName = owner.showPersonalName ?? false;
        const showBreederName = owner.showBreederName ?? false;

        let resolvedName = null;

        if (
          showPersonalName &&
          owner.personalName &&
          showBreederName &&
          owner.breederName
        ) {
          resolvedName = `${owner.personalName} (${owner.breederName})`;
        } else if (showBreederName && owner.breederName) {
          resolvedName = owner.breederName;
        } else if (showPersonalName && owner.personalName) {
          resolvedName = owner.personalName;
        }

        setOwnerName(resolvedName || manualName);

      } catch (error) {
        console.error(
          '[GeneralAnimalDetail] Error resolving owner name:',
          error
        );

        if (!cancelled) {
          setOwnerName(manualName);
        }
      }
    }

    resolveOwnerName();

    return () => {
      cancelled = true;
    };
  }, [animal]);

  // --------------------------------------------------
  // RESOLVE BREEDER NAME
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function resolveBreederName() {
      const manualName = animal?.manualBreederName || null;

      if (!animal) {
        setBreederName(null);
        return;
      }

      if (!animal.breederId_public) {
        setBreederName(manualName);
        return;
      }

      setBreederName(manualName);

      try {
        const response = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(
            animal.breederId_public
          )}&limit=1`
        );

        if (cancelled) return;

        const breeders = unwrapPublicList(response.data);
        const breeder = breeders[0];

        if (!breeder) {
          setBreederName(manualName);
          return;
        }

        const showPersonalName = breeder.showPersonalName ?? false;
        const showBreederName = breeder.showBreederName ?? false;

        let resolvedName = null;

        if (
          showPersonalName &&
          breeder.personalName &&
          showBreederName &&
          breeder.breederName
        ) {
          resolvedName = `${breeder.personalName} (${breeder.breederName})`;
        } else if (showBreederName && breeder.breederName) {
          resolvedName = breeder.breederName;
        } else if (showPersonalName && breeder.personalName) {
          resolvedName = breeder.personalName;
        }

        setBreederName(resolvedName || manualName);

      } catch (error) {
        console.error(
          '[GeneralAnimalDetail] Error resolving breeder name:',
          error
        );

        if (!cancelled) {
          setBreederName(manualName);
        }
      }
    }

    resolveBreederName();

    return () => {
      cancelled = true;
    };
  }, [animal]);

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg px-0 pb-8 pt-10 font-sans dark:bg-dark-bg sm:px-6">
        <div className="mx-auto max-w-4xl py-16 text-center">
          <PawPrint
            size={32}
            className="mx-auto mb-3 text-accent-purple"
          />

          <p className="text-gray-600 dark:text-dark-text-secondary">
            {t('homePages.animalDetail.loading')}
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // NOT FOUND STATE
  // --------------------------------------------------

  if (!animal) {
    return (
      <div className="min-h-screen bg-page-bg px-0 pb-8 pt-10 font-sans dark:bg-dark-bg sm:px-6">
        <div className="mx-auto max-w-4xl py-16 text-center">
          <PawPrint
            size={32}
            className="mx-auto mb-3 text-accent-purple"
          />

          <p className="text-gray-600 dark:text-dark-text-secondary">
            {t('homePages.animalDetail.notFound')}
          </p>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 text-accent-purple hover:underline"
          >
            {t('homePages.availableForReservation.backToHome')}
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // ANIMAL DISPLAY DATA
  // --------------------------------------------------

  const displayName = formatAnimalDisplayName(animal);
  const variety = getVariety(animal);
  const photos = getAnimalImages(animal);
  const mainPhoto = activePhoto || photos[0] || null;

  const birthDate = formatDate(animal.birthDate);

  const deceasedDate =
    animal.deathDate ||
    animal.dateOfDeath ||
    animal.deceasedDate ||
    null;

  const age = calculateAge(t, animal.birthDate,
    isDeadStatus(animal.status) ? deceasedDate : null
  );

  const mother = animal.parents?.mother;
  const father = animal.parents?.father;

  const offspringCount = animal.offspring?.length || 0;
  const breedingStatus = offspringCount > 0 ? t('homePages.animalDetail.proven') : t('homePages.animalDetail.unproven');

  const hasBreedingInformation = hasAnyValue([
    animal.availableForBreeding,
    animal.breedingRole,
    animal.breedingRestrictions,
    animal.fertilityStatus,
    animal.successfulMatings,
    animal.litterCount,
    animal.offspringCount,
    totalLitters,
    offspringCount,
  ]);

  const hasTemperamentInformation = hasAnyValue([
    animal.behavioralTemperament,
    animal.handling,
    animal.activityLevel || animal.activity,
    animal.confidence,
  ]);

  const possibleCarriers = getPossibleCarriers(animal);

  // --------------------------------------------------
  // PROFILE
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-page-bg px-0 pb-8 pt-1 font-sans dark:bg-dark-bg sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-dark-card-bg sm:p-6">

          {/* BACK */}

          <button
            type="button"
            onClick={() => navigate('/')}
            className="-mt-2.5 mb-2.5 sm:mb-[18px] py-2.5 flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-accent-purple"
          >
            <ArrowLeft size={16} />
            {t('homePages.availableForReservation.backToHome')}
          </button>

          {/* MAIN PROFILE */}

          <div className="grid grid-cols-1 items-start gap-5 md:gap-7 md:grid-cols-2">

            {/* MAIN PHOTOGRAPH AND GALLERY */}

            <div className="min-w-0">
              <AnimalImage
                image={mainPhoto}
                name={displayName}
                className="aspect-square w-full rounded-xl"
              />

              {photos.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                  {photos.map((photo, index) => (
                    <button
                      key={`${photo}-${index}`}
                      type="button"
                      onClick={() => setActivePhoto(photo)}
                      aria-label={t('homePages.animalDetail.viewPhoto', { number: index + 1 })}
                      aria-pressed={mainPhoto === photo}
                      className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                        mainPhoto === photo
                          ? 'border-accent-purple'
                          : 'border-transparent'
                      }`}
                    >
                      <img
                        src={photo}
                        alt={t('homePages.animalDetail.photoAlt', { name: displayName, number: index + 1 })}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* MAIN DETAILS */}

            <div className="min-w-0">

              {animal.isOffspring && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent-purple">
                  {t('homePages.animalDetail.offspring')}
                </p>
              )}

              <h1 className="text-2xl sm:text-4xl font-bold break-words text-gray-800 dark:text-dark-text mb-4 sm:mb-5 min-w-0">
  <AnimalNameWithFlag
    animal={animal}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
    textClassName="break-words leading-tight text-left"
  />
</h1>

              <div className="mb-5 flex items-center gap-3">
                <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-accent-purple/90 via-accent-purple/60 to-transparent" />
                <span className="h-2 w-2 rounded-full bg-accent-purple/80" />
                <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-accent-purple/90 via-accent-purple/60 to-transparent" />
              </div>

              {Array.isArray(animal.projects) && animal.projects.length > 0 && (
                <div className="mb-5 flex flex-wrap gap-2">
                  {animal.projects.map((project, index) => (
                    <ProjectBadge
                      key={`${project}-${index}`}
                      project={project}
                    />
                  ))}
                </div>
              )}

              <div className="space-y-3 text-sm text-gray-700 dark:text-dark-text-secondary">

                {variety && (
                  <div className="flex items-start gap-3">
                    <Palette
                      size={17}
                      className="mt-0.5 shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">{t('homePages.variety')}</span>
                      <p>{variety}</p>
                    </div>
                  </div>
                )}

                {hasValue(animal.carrierTraits) && (
                  <div className="flex items-start gap-3">
                    <Layers
                      size={17}
                      className="mt-0.5 shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">
                        {t('homePages.animalDetail.provenCarriedGenes')}
                      </span>
                      <p>{formatValue(t, animal.carrierTraits)}</p>
                    </div>
                  </div>
                )}

                {possibleCarriers.length > 0 && (
                  <div className="flex items-start gap-3">
                    <Pipette
                      size={17}
                      className="mt-0.5 shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">
                        {t('homePages.animalDetail.possibleCarriedGenes')}
                      </span>
                      <p>{possibleCarriers.join(', ')}</p>
                    </div>
                  </div>
                )}

                {animal.geneticCode && (
                  <div className="flex items-start gap-3">
                    <Dna
                      size={17}
                      className="mt-0.5 shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">{t('homePages.geneticCode')}</span>
                      <p>{animal.geneticCode}</p>
                    </div>
                  </div>
                )}

                {birthDate && (
                  <div className="flex items-center gap-3">
                    <CalendarDays
                      size={17}
                      className="shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">
                        {t('homePages.animalDetail.birthdateAge')}
                      </span>

                      <p>
                        {birthDate}
                        {!isDeadStatus(animal.status) &&
                          age &&
                          ` ~ ${age}`}
                      </p>
                    </div>

                    {isDeadStatus(animal.status) && (
                      <span className="ml-1 text-xs text-accent-purple">
                        {t('homePages.animalDetail.deceased')}
                      </span>
                    )}
                  </div>
                )}

                {breederName && (
                  <div className="flex items-start gap-3">
                    <Sprout
                      size={17}
                      className="mt-0.5 shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">{t('homePages.bredBy')}</span>
                      <p>{breederName}</p>
                    </div>
                  </div>
                )}

                {ownerName && !isDeadStatus(animal.status) && (
                  <div className="flex items-start gap-3">
                    <House
                      size={17}
                      className="mt-0.5 shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">{t('homePages.ownedBy')}</span>
                      <p>{ownerName}</p>
                    </div>
                  </div>
                )}

                {animal.breederAssignedId && (
                  <div className="flex items-start gap-3">
                    <ScanBarcode
                      size={17}
                      className="mt-0.5 shrink-0 text-accent-purple"
                    />

                    <div>
                      <span className="font-semibold">{t('homePages.identification')}</span>
                      <p>{animal.breederAssignedId}</p>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* DIVIDER */}

          <div className="flex items-center gap-3 my-6 sm:mt-10 sm:mb-7">
            <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-accent-purple/90 via-accent-purple/60 to-transparent" />
            <span className="h-2 w-2 rounded-full bg-accent-purple/80" />
            <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-accent-purple/90 via-accent-purple/60 to-transparent" />
          </div>

          {/* PROFILE SECTIONS */}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* FAMILY & PEDIGREE */}

            <ProfileSection
              icon={Users}
              title={t('homePages.parentsAndProfile')}
            >
              {mother || father ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2 sm:gap-4">

                  {mother ? (
                    <button
                      type="button"
                      onClick={() => {
                        const route = getAnimalRoute(
                          mother,
                          animal.breederGalleryAnimals
                        );

                        if (route) navigate(route);
                      }}
                      disabled={!mother.id_public}
                      className="rounded-lg bg-gray-50 p-4 text-left transition-all hover:ring-1 hover:ring-accent-purple disabled:cursor-default disabled:hover:ring-0 dark:bg-dark-surface"
                    >
                      <p className="mb-2 text-xs text-gray-500 dark:text-dark-text-secondary">
                        {t('homePages.animalDetail.mother')}
                      </p>

                      <div className="flex items-center gap-3">
                        <AnimalImage
                          image={getAnimalImages(mother)[0]}
                          name={formatAnimalDisplayName(mother)}
                          className="h-16 w-16 shrink-0 rounded-lg"
                        />

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                            {formatAnimalDisplayName(mother)}
                          </p>

                          {getVariety(mother) && (
                            <p className="mt-1 text-xs text-gray-500 dark:text-dark-text-secondary">
                              {getVariety(mother)}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div className="rounded-lg bg-gray-50 p-4 dark:bg-dark-surface">
                      <p className="mb-2 text-xs text-gray-500 dark:text-dark-text-secondary">
                        {t('homePages.animalDetail.mother')}
                      </p>

                      <EmptyMessage>
                        {t('homePages.animalDetail.noMother')}
                      </EmptyMessage>
                    </div>
                  )}

                  {father ? (
                    <button
                      type="button"
                      onClick={() => {
                        const route = getAnimalRoute(
                          father,
                          animal.breederGalleryAnimals
                        );

                        if (route) navigate(route);
                      }}
                      disabled={!father.id_public}
                      className="rounded-lg bg-gray-50 p-4 text-left transition-all hover:ring-1 hover:ring-accent-purple disabled:cursor-default disabled:hover:ring-0 dark:bg-dark-surface"
                    >
                      <p className="mb-2 text-xs text-gray-500 dark:text-dark-text-secondary">
                        {t('homePages.animalDetail.father')}
                      </p>

                      <div className="flex items-center gap-3">
                        <AnimalImage
                          image={getAnimalImages(father)[0]}
                          name={formatAnimalDisplayName(father)}
                          className="h-16 w-16 shrink-0 rounded-lg"
                        />

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                            {formatAnimalDisplayName(father)}
                          </p>

                          {getVariety(father) && (
                            <p className="mt-1 text-xs text-gray-500 dark:text-dark-text-secondary">
                              {getVariety(father)}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div className="rounded-lg bg-gray-50 p-4 dark:bg-dark-surface">
                      <p className="mb-2 text-xs text-gray-500 dark:text-dark-text-secondary">
                        {t('homePages.animalDetail.father')}
                      </p>

                      <EmptyMessage>
                        {t('homePages.animalDetail.noFather')}
                      </EmptyMessage>
                    </div>
                  )}

                </div>
              ) : (
                <EmptyMessage>
                  {t('homePages.animalDetail.noParents')}
                </EmptyMessage>
              )}

              <button
                type="button"
                onClick={() =>
                  window.open(
                    `https://www.crittertrack.net/animal/${animal.id_public}`,
                    '_blank',
                    'noopener,noreferrer'
                  )
                }
                className="mt-4 w-full sm:w-auto min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-md bg-accent-purple text-sm font-medium text-white transition-colors hover:bg-accent-purple/90"
              >
                {t('homePages.animalDetail.seeFullProfile')}
              </button>
            </ProfileSection>

            {/* ABOUT */}

            <ProfileSection
              icon={Heart}
              title={t('homePages.animalDetail.about', { name: displayName })}
            >
              {animal.about ? (
                <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-dark-text-secondary">
                  {animal.about}
                </p>
              ) : (
                <EmptyMessage>
                  {t('homePages.animalDetail.noAbout')}
                </EmptyMessage>
              )}
            </ProfileSection>

            {/* BREEDING INFORMATION */}

            <ProfileSection
              icon={Baby}
              title={t('homePages.breedingInfo')}
            >
              {hasBreedingInformation ? (
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <InfoCard
                    label={t('homePages.animalDetail.breedingStatus')}
                    value={breedingStatus}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.litterCount')}
                    value={totalLitters}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.offspringCount')}
                    value={offspringCount}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.lastLitterBorn')}
                    value={
                      lastLitterDate
                        ? formatDate(lastLitterDate)
                        : null
                    }
                  />
                </div>
              ) : (
                <EmptyMessage>
                  {t('homePages.animalDetail.noBreedingInfo')}
                </EmptyMessage>
              )}
            </ProfileSection>

            {/* TEMPERAMENT & BEHAVIOUR */}

            <ProfileSection
              icon={Brain}
              title={t('homePages.temperamentAndBehaviour')}
            >
              {hasTemperamentInformation ? (
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <InfoCard
                    label={t('homePages.animalDetail.behavioralTemperament')}
                    value={getBehaviorLabel(t, animal.behavioralTemperament)}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.handling')}
                    value={getBehaviorLabel(t, animal.handling)}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.activityLevel')}
                    value={getBehaviorLabel(t, animal.activityLevel || animal.activity)}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.confidence')}
                    value={getBehaviorLabel(t, animal.confidence)}
                  />
                </div>
              ) : (
                <EmptyMessage>
                  {t('homePages.animalDetail.noTemperament')}
                </EmptyMessage>
              )}
            </ProfileSection>

          </div>

          {/* DIRECT OFFSPRING */}

          {animal.offspring?.length > 0 && (
            <div className="mt-7 sm:mt-10 border-t border-gray-200 dark:border-dark-border pt-5 sm:pt-7">

              <div className="flex items-baseline justify-between gap-3 mb-1 sm:mb-3">
                <SectionHeading icon={PawPrint}>
                  {t('homePages.animalDetail.offspringOf', { name: displayName })}
                </SectionHeading>

                <span className="shrink-0 text-xs text-gray-500 dark:text-dark-text-secondary">
                  {t('homePages.readyForAdoption.count', { count: animal.offspring.length })}
                </span>
              </div>

              <div className="flex gap-3 sm:gap-4 overflow-x-auto snap-x pb-3 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0">
                {animal.offspring.map(offspring => (
                  <button
                    key={offspring.id_public || offspring._id}
                    type="button"
                    onClick={() => {
                      const route = getAnimalRoute(
                        offspring,
                        animal.breederGalleryAnimals
                      );

                      if (route) navigate(route);
                    }}
                    disabled={!offspring.id_public}
                    className="group snap-start flex-shrink-0 w-32 text-left disabled:cursor-default"
                  >
                    <AnimalImage
                      image={getAnimalImages(offspring)[0]}
                      name={formatAnimalDisplayName(offspring)}
                      className="aspect-square w-full rounded-lg transition-opacity group-hover:opacity-80"
                    />

                    <p className="font-semibold text-sm text-gray-800 dark:text-dark-text mt-2 group-hover:text-primary transition-colors min-w-0">
  <AnimalNameWithFlag
    animal={offspring}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
    textClassName="break-words leading-tight text-left"
  />
</p>

                    {getVariety(offspring) && (
                      <p className="mt-1 text-xs text-gray-500 dark:text-dark-text-secondary">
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
