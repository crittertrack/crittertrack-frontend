
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Dna,
  Heart,
  Users,
  PawPrint,
  Image as ImageIcon,
  Baby,
  ScanBarcode,
  Pipette,
  Palette,
  House,
  Sprout,
  Layers,
  Brain,
  Pencil,
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import apiClient from '../../../utils/apiClient';
import { isDeadStatus } from '../../../utils/constants';
import { getAnimalPhenotypeDisplay } from '../../../utils/animalPhenotypeDisplay';
import AuthView from '../../Auth/AuthView';
import AnimalNameWithFlag from '../../../components/AnimalNameWithFlag';
import { useTranslation } from 'react-i18next';
import { getProjectLabel } from '../../../utils/projectLabel';
import { getBehaviorLabel } from '../../../utils/behaviorLabel';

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

async function fetchPublicBreedingAnimals() {
  const response = await apiClient.get(
    `/public/animals/${encodeURIComponent(FIXED_CREATOR_ID)}`
  );

  return unwrapPublicList(response.data);
}

async function fetchPublicAnimalById(idPublic) {
  if (!idPublic) return null;

  const response = await apiClient.get(
    `/public/global/animals?id_public=${encodeURIComponent(idPublic)}`
  );

  const animals = unwrapPublicList(response.data);

  return animals.find(animal => animal?.id_public === idPublic) ||
    animals[0] ||
    null;
}

async function fetchPublicBreedingLitters() {
  const response = await apiClient.get(
    `/public/litters/user/${encodeURIComponent(FIXED_CREATOR_ID)}`
  );

  return unwrapPublicList(response.data);
}

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getAnimalRoute(animal, breederAnimals = []) {
  if (!animal?.id_public) return null;

  // First check whether this animal is actually in our breeder gallery.
  const galleryAnimal = breederAnimals.find(
    item =>
      item.id_public === animal.id_public &&
      item.status === 'Breeder' &&
      item.isOwned !== false
  );

  // Fall back to the animal's own public ownership information.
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

  // Animals outside our breeder gallery use the general detail page.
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

function calculateAge(t, birthDate) {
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

// --------------------------------------------------
// UI COMPONENTS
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
        <div className="w-full h-full flex flex-col items-center justify-center text-accent/70">
          <ImageIcon size={34} strokeWidth={1.3} />
          <span className="text-xs mt-2">{t('homePages.animalPhotograph')}</span>
        </div>
      )}
    </div>
  );
}

function ProjectBadge({ project }) {
  const { t } = useTranslation();

  return (
    <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium bg-page-bg dark:bg-dark-bg text-gray-700 dark:text-dark-text-secondary">
      {getProjectLabel(t, project)}
    </span>
  );
}

function SectionHeading({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon size={19} className="text-accent shrink-0" />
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
      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">
        {label}
      </p>

      <p className="text-sm font-medium text-gray-800 dark:text-dark-text whitespace-pre-line">
        {displayValue}
      </p>
    </div>
  );
}

function EmptyMessage({ children }) {
  const { t } = useTranslation();

  return (
    <p className="text-sm text-gray-500 dark:text-dark-text-secondary italic py-2">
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
      className={`rounded-2xl border-2 border-accent dark:border-accent/70 bg-white dark:bg-dark-card-bg shadow-sm p-4 sm:p-6 ${className}`}
    >
      <SectionHeading icon={icon}>{title}</SectionHeading>
      {children}
    </section>
  );
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function BreedingFemaleDetail({
  id_public: propIdPublic,
  setAuthToken,
  fetchUserProfile,
  showModalMessage = () => {},
}) {
  const { t } = useTranslation();
  const params = useParams();
  const id_public = propIdPublic || params.id_public;
  const navigate = useNavigate();

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [female, setFemale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(null);
  const [breederName, setBreederName] = useState(null);
  const [ownerName, setOwnerName] = useState(null);
  const [lastLitterDate, setLastLitterDate] = useState(null);
  const [totalLitters, setTotalLitters] = useState(0);

  // --------------------------------------------------
  // LOGIN
  // --------------------------------------------------

  const handleLoginSuccess = async (token, keepSignedIn) => {
    try {
      if (!token) {
        showModalMessage(
          t('homePages.animalDetail.loginNoToken')
        );
        return;
      }

      if (typeof setAuthToken !== 'function') {
        showModalMessage(
          t('homePages.animalDetail.loginNotUpdated')
        );
        return;
      }

      localStorage.setItem('authToken', token);
      setAuthToken(token);

      if (typeof fetchUserProfile === 'function') {
        await fetchUserProfile(token);
      }

      setShowLoginModal(false);
      navigate('/breeding-admin');
    } catch (error) {
      console.error('[BreedingMaleDetail] Login error:', error);

      showModalMessage(
        t('homePages.animalDetail.openFormError')
      );
    }
  };

  // --------------------------------------------------
  // LOAD ANIMAL AND RELATED PUBLIC DATA
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadAnimal = async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
        setFemale(null);
        setActivePhoto(null);
        setTotalLitters(0);
        setLastLitterDate(null);
      }

      try {
        if (!id_public) {
          throw new Error('No animal ID provided.');
        }

        // Load the public animals belonging to Mousery Morningstar.
        const myAnimals = await fetchPublicBreedingAnimals();

        // Load the selected animal's full public record.
        let detail = null;

        try {
          detail = await fetchPublicAnimalById(id_public);
        } catch (error) {
          console.warn(
            '[BreedingMaleDetail] Public global animal lookup failed. Trying breeder list.',
            error
          );
        }

        // Fall back to the breeder list if the global lookup fails.
        if (!detail) {
          detail =
            myAnimals.find(
              animal => animal?.id_public === id_public
            ) || null;
        }

        if (!detail) {
          if (!cancelled) setFemale(null);
          return;
        }

        // Load public litters belonging to Mousery Morningstar.
let myLitters = [];

try {
  myLitters = await fetchPublicBreedingLitters();
} catch (error) {
  console.error(
    '[BreedingMaleDetail] Error loading public litters:',
    error
  );
}

// Find litters where this animal was the sire or dam.
const animalLitters = myLitters.filter(
  litter =>
    litter.sireId_public === id_public ||
    litter.damId_public === id_public
);

        // Load parents individually using the public animal endpoint.
        const [motherResult, fatherResult] =
          await Promise.allSettled([
            detail.damId_public
              ? fetchPublicAnimalById(detail.damId_public)
              : Promise.resolve(null),

            detail.sireId_public
              ? fetchPublicAnimalById(detail.sireId_public)
              : Promise.resolve(null),
          ]);

        const mother =
          motherResult.status === 'fulfilled'
            ? motherResult.value
            : null;

        const father =
          fatherResult.status === 'fulfilled'
            ? fatherResult.value
            : null;

        // Load all publicly displayed offspring, regardless of breeder.
const offspringResponse = await apiClient.get(
    `/public/animal/${encodeURIComponent(detail.id_public)}/offspring`
);

const offspringLitters = Array.isArray(offspringResponse.data)
    ? offspringResponse.data
    : [];

const directOffspring = offspringLitters.flatMap(
    litter => litter.offspring || []
);

        // Find the latest litter date for this animal.
const selectedAnimalId = String(detail.id_public);

const latestLitter = animalLitters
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
  breederGalleryAnimals: myAnimals,
  totalLitters: animalLitters.length,
};

        if (!cancelled) {
          setFemale(profile);
          setTotalLitters(animalLitters.length);
          setLastLitterDate(latestLitter?.birthDate || null);
          setActivePhoto(getAnimalImages(profile)[0] || null);
        }
      } catch (error) {
        console.error(
          '[BreedingFemaleDetail] Error loading animal:',
          error
        );

        if (!cancelled) {
          setFemale(null);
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
  // RESOLVE BREEDER NAME
  // --------------------------------------------------

  useEffect(() => {
    if (!female) {
      setBreederName(null);
      return undefined;
    }

    if (!female.breederId_public) {
      setBreederName(female.manualBreederName || null);
      return undefined;
    }

    let cancelled = false;

    const resolveBreederName = async () => {
      try {
        const response = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(
            female.breederId_public
          )}&limit=1`
        );

        if (cancelled) return;

        const breeder = Array.isArray(response?.data)
          ? response.data[0]
          : null;

        if (!breeder) {
          setBreederName(female.manualBreederName || null);
          return;
        }

        const showPersonalName = breeder.showPersonalName ?? false;
        const showBreederName = breeder.showBreederName ?? false;

        if (
          showBreederName &&
          showPersonalName &&
          breeder.personalName &&
          breeder.breederName
        ) {
          setBreederName(
            `${breeder.personalName} (${breeder.breederName})`
          );
        } else if (showBreederName && breeder.breederName) {
          setBreederName(breeder.breederName);
        } else if (showPersonalName && breeder.personalName) {
          setBreederName(breeder.personalName);
        } else {
          setBreederName(null);
        }
      } catch (error) {
        console.error(
          '[BreedingFemaleDetail] Error resolving breeder name:',
          error
        );

        if (!cancelled) {
          setBreederName(female.manualBreederName || null);
        }
      }
    };

    resolveBreederName();

    return () => {
      cancelled = true;
    };
  }, [female]);

  // --------------------------------------------------
  // RESOLVE OWNER NAME
  // --------------------------------------------------

  useEffect(() => {
    if (!female) {
      setOwnerName(null);
      return undefined;
    }

    if (!female.ownerId_public) {
      setOwnerName(female.manualownerName || null);
      return undefined;
    }

    let cancelled = false;

    const resolveOwnerName = async () => {
      try {
        const response = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(
            female.ownerId_public
          )}&limit=1`
        );

        if (cancelled) return;

        const owner = Array.isArray(response?.data)
          ? response.data[0]
          : null;

        if (!owner) {
          setOwnerName(female.manualownerName || null);
          return;
        }

        const showPersonalName = owner.showPersonalName ?? false;
        const showBreederName = owner.showBreederName ?? false;

        if (
          showPersonalName &&
          showBreederName &&
          owner.personalName &&
          owner.breederName
        ) {
          setOwnerName(
            `${owner.personalName} (${owner.breederName})`
          );
        } else if (showBreederName && owner.breederName) {
          setOwnerName(owner.breederName);
        } else if (showPersonalName && owner.personalName) {
          setOwnerName(owner.personalName);
        } else {
          setOwnerName(null);
        }
      } catch (error) {
        console.error(
          '[BreedingFemaleDetail] Error resolving owner name:',
          error
        );

        if (!cancelled) {
          setOwnerName(female.manualownerName || null);
        }
      }
    };

    resolveOwnerName();

    return () => {
      cancelled = true;
    };
  }, [female]);

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-10 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint
            size={32}
            className="mx-auto text-accent mb-3"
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

  if (!female) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint
            size={32}
            className="mx-auto text-accent mb-3"
          />

          <p className="text-gray-600 dark:text-dark-text-secondary">
            {t('homePages.animalDetail.notFound')}
          </p>

          <button
            type="button"
            onClick={() => navigate('/breeding-females')}
            className="mt-4 text-accent hover:underline"
          >
            {t('homePages.animalDetail.backToFemales')}
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // DISPLAY DATA
  // --------------------------------------------------

  const displayName = formatAnimalDisplayName(female);
  const variety = getVariety(female);
  const photos = getAnimalImages(female);
  const mainPhoto = activePhoto || photos[0] || null;
  const birthDate = formatDate(female.birthDate);
  const age = calculateAge(t, female.birthDate);

  const mother = female.parents?.mother;
  const father = female.parents?.father;

  const offspringCount = female.offspring?.length || 0;
  const breedingStatus = offspringCount > 0 ? t('homePages.animalDetail.proven') : t('homePages.animalDetail.unproven');

  const hasTemperamentInformation = hasAnyValue([
    female.behavioralTemperament,
    female.handling,
    female.activityLevel || female.activity,
    female.confidence,
  ]);

  const hasBreedingInformation =
    totalLitters > 0 ||
    offspringCount > 0 ||
    hasValue(lastLitterDate);

  const { possibleCarriers = [] } =
    getAnimalPhenotypeDisplay(female) || {};

  const possibleCarrierValues =
    possibleCarriers.length > 0
      ? possibleCarriers
      : (female.possibleHets || [])
          .filter(item => item && item.locus && item.percent)
          .map(item => item.locus);

  // --------------------------------------------------
  // PROFILE
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-0 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6">

          {/* TOP ACTIONS */}

          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-7">
            <button
              type="button"
              onClick={() => navigate('/breeding-females')}
              className="flex items-center gap-2 py-2.5 -my-2.5 text-sm text-gray-500 hover:text-accent transition-colors"
            >
              <ArrowLeft size={16} />
              {t('homePages.animalDetail.backToFemales')}
            </button>
          </div>

          {/* LOGIN MODAL */}

          {showLoginModal && (
            <AuthView
              onLoginSuccess={handleLoginSuccess}
              showModalMessage={showModalMessage}
              isRegister={false}
              userCount="..."
            />
          )}

          {/* MAIN PROFILE */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-7 items-start">

            {/* PHOTOS */}

            <div>
              <AnimalImage
                image={mainPhoto}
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
                      aria-label={t('homePages.animalDetail.viewPhoto', { number: index + 1 })}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                        mainPhoto === photo
                          ? 'border-accent'
                          : 'border-transparent'
                      }`}
                    >
                      <img
                        src={photo}
                        alt={t('homePages.animalDetail.photoAlt', { name: displayName, number: index + 1 })}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* BASIC INFORMATION */}

            <div>
              <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
                {female.isOffspring ? t('homePages.animalDetail.offspring') : t('homePages.animalDetail.breedingFemale')}
              </p>

              <h1 className="text-2xl sm:text-4xl font-bold break-words text-gray-800 dark:text-dark-text mb-4 sm:mb-5 min-w-0">
  <AnimalNameWithFlag
    animal={female}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
    textClassName="break-words leading-tight text-left"
  />
</h1>

              <div className="flex items-center gap-3 mb-5">
                <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-accent/90 via-accent/60 to-transparent" />
                <span className="w-2 h-2 rounded-full bg-accent/80" />
                <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-accent/90 via-accent/60 to-transparent" />
              </div>

              {female.projects?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {female.projects.map(project => (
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
                    <Palette
                      size={17}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-semibold">{t('homePages.variety')}</span>
                      <p>{variety}</p>
                    </div>
                  </div>
                )}

                {female.carrierTraits && (
                  <div className="flex items-start gap-3">
                    <Layers
                      size={17}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-semibold">
                        {t('homePages.animalDetail.provenCarriedGenes')}
                      </span>
                      <p>{female.carrierTraits}</p>
                    </div>
                  </div>
                )}

                {possibleCarrierValues.length > 0 && (
                  <div className="flex items-start gap-3">
                    <Pipette
                      size={17}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-semibold">
                        {t('homePages.animalDetail.possibleCarriedGenes')}
                      </span>
                      <p>{possibleCarrierValues.join(', ')}</p>
                    </div>
                  </div>
                )}

                {female.geneticCode && (
                  <div className="flex items-start gap-3">
                    <Dna
                      size={17}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-semibold">{t('homePages.geneticCode')}</span>
                      <p>{female.geneticCode}</p>
                    </div>
                  </div>
                )}

                {birthDate && (
                  <div className="flex items-center gap-3">
                    <CalendarDays
                      size={17}
                      className="text-accent shrink-0"
                    />
                    <div>
                      <span className="font-semibold">
                        {t('homePages.animalDetail.birthdateAge')}
                      </span>

                      <p>
                        {birthDate}
                        {!isDeadStatus(female.status) &&
                          age &&
                          ` ~ ${age}`}
                      </p>

                      {isDeadStatus(female.status) && (
                        <span className="text-accent text-xs">
                          {t('homePages.animalDetail.deceased')}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {breederName && (
                  <div className="flex items-start gap-3">
                    <Sprout
                      size={17}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-semibold">{t('homePages.bredBy')}</span>
                      <p>{breederName}</p>
                    </div>
                  </div>
                )}

                {ownerName && !isDeadStatus(female.status) && (
                  <div className="flex items-start gap-3">
                    <House
                      size={17}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-semibold">{t('homePages.ownedBy')}</span>
                      <p>{ownerName}</p>
                    </div>
                  </div>
                )}

                {female.breederAssignedId && (
                  <div className="flex items-start gap-3">
                    <ScanBarcode
                      size={17}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-semibold">
                        {t('homePages.identification')}
                      </span>
                      <p>{female.breederAssignedId}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION DIVIDER */}

          <div className="flex items-center gap-3 my-6 sm:mt-10 sm:mb-7">
            <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-accent/90 via-accent/60 to-transparent" />
            <span className="w-2 h-2 rounded-full bg-accent/80" />
            <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-accent/90 via-accent/60 to-transparent" />
          </div>

          {/* PROFILE SECTIONS */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* PARENTS */}

            <ProfileSection
              icon={Users}
              title={t('homePages.parentsAndProfile')}
            >
              {mother || father ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2 sm:gap-4">
                  {[
                    { animal: mother, label: t('homePages.animalDetail.mother'), emptyLabel: t('homePages.animalDetail.noMother') },
                    { animal: father, label: t('homePages.animalDetail.father'), emptyLabel: t('homePages.animalDetail.noFather') },
                  ].map(({ animal, label, emptyLabel }) =>
                    animal ? (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          const route = getAnimalRoute(
  animal,
  female.breederGalleryAnimals
);

                          if (route) navigate(route);
                        }}
                        disabled={!animal.id_public}
                        className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-accent transition-all disabled:cursor-default disabled:hover:ring-0"
                      >
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                          {label}
                        </p>

                        <div className="flex items-center gap-3">
                          <AnimalImage
                            image={getAnimalImages(animal)[0]}
                            name={formatAnimalDisplayName(animal)}
                            className="w-16 h-16 rounded-lg shrink-0"
                          />

                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-gray-800 dark:text-dark-text min-w-0">
  <AnimalNameWithFlag
    animal={animal}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
    textClassName="break-words leading-tight text-left"
  />
</p>

                            {getVariety(animal) && (
                              <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">
                                {getVariety(animal)}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    ) : (
                      <div
                        key={label}
                        className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4"
                      >
                        <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                          {label}
                        </p>

                        <EmptyMessage>
                          {emptyLabel}
                        </EmptyMessage>
                      </div>
                    )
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
                    `https://www.crittertrack.net/animal/${id_public}`,
                    '_blank',
                    'noopener,noreferrer'
                  )
                }
                className="mt-4 w-full sm:w-auto min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-md bg-accent text-black hover:bg-accent/90 text-sm font-medium transition-colors"
              >
                {t('homePages.animalDetail.seeFullProfile')}
              </button>
            </ProfileSection>

            {/* ABOUT */}

            <ProfileSection
              icon={Heart}
              title={t('homePages.animalDetail.about', { name: displayName })}
            >
              {female.about ? (
                <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed whitespace-pre-line">
                  {female.about}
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

            {/* TEMPERAMENT */}

            <ProfileSection
              icon={Brain}
              title={t('homePages.temperamentAndBehaviour')}
            >
              {hasTemperamentInformation ? (
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <InfoCard
                    label={t('homePages.animalDetail.behavioralTemperament')}
                    value={getBehaviorLabel(t, female.behavioralTemperament)}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.handling')}
                    value={getBehaviorLabel(t, female.handling)}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.activityLevel')}
                    value={getBehaviorLabel(t, female.activityLevel || female.activity)}
                  />

                  <InfoCard
                    label={t('homePages.animalDetail.confidence')}
                    value={getBehaviorLabel(t, female.confidence)}
                  />
                </div>
              ) : (
                <EmptyMessage>
                  {t('homePages.animalDetail.noTemperament')}
                </EmptyMessage>
              )}
            </ProfileSection>
          </div>

          {/* OFFSPRING */}

          {female.offspring?.length > 0 && (
            <div className="mt-7 sm:mt-10 border-t border-gray-200 dark:border-dark-border pt-5 sm:pt-7">
              <div className="flex items-baseline justify-between gap-3 mb-1 sm:mb-3">
                <SectionHeading icon={PawPrint}>
                  {t('homePages.animalDetail.offspringOf', { name: displayName })}
                </SectionHeading>

                <span className="shrink-0 text-xs text-gray-500 dark:text-dark-text-secondary">
                  {t('homePages.readyForAdoption.count', { count: female.offspring.length })}
                </span>
              </div>

              <div className="flex gap-3 sm:gap-4 overflow-x-auto snap-x pb-3 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0">
                {female.offspring.map(offspring => (
                  <button
                    key={offspring.id_public || offspring._id}
                    type="button"
                    onClick={() => {
  const route = getAnimalRoute(
    offspring,
    female.breederGalleryAnimals
  );

  if (route) navigate(route);
}}
                    disabled={!offspring.id_public}
                    className="snap-start flex-shrink-0 w-32 text-left group disabled:cursor-default"
                  >
                    <AnimalImage
                      image={getAnimalImages(offspring)[0]}
                      name={formatAnimalDisplayName(offspring)}
                      className="w-full aspect-square rounded-lg group-hover:opacity-80 transition-opacity"
                    />

                    <p className="font-semibold text-sm text-gray-800 dark:text-dark-text mt-2 group-hover:text-primary transition-colors min-w-0">
  <AnimalNameWithFlag
    animal={offspring}
    wrapperClassName="inline-flex max-w-full items-start justify-start gap-1"
    textClassName="break-words leading-tight text-left"
  />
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
