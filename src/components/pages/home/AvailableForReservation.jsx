
import React, { useState, useEffect } from 'react';
import {
  formatAnimalAge,
  formatDateShort,
} from '../../../utils/dateFormatter';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import apiClient from '../../../utils/apiClient';
import { getCurrencySymbol } from '../../../utils/locationUtils';
import AnimalNameWithFlag from '../../../components/AnimalNameWithFlag';

import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Image as ImageIcon,
  PawPrint,
  Heart,
  Info,
} from 'lucide-react';


// --------------------------------------------------
// FIXED BREEDER IDENTITY
// --------------------------------------------------

const FIXED_CREATOR_ID = 'CTU2';


// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const formatPrice = (amount, currency) => {
  if (
    currency === 'Negotiable' ||
    amount === null ||
    amount === undefined ||
    amount === ''
  ) {
    return 'Negotiable';
  }

  return `${getCurrencySymbol(currency)}${amount}`;
};


const placementLabel = (salePlacementType) => {
  if (!salePlacementType) return null;

  return (
    salePlacementType.charAt(0).toUpperCase() +
    salePlacementType.slice(1)
  );
};


const getAnimalBirthDate = (animal) =>
  animal.birthDate || animal.birthdate || null;


// Parse a date as a local calendar date to avoid UTC date shifts.
const parseLocalDate = (value) => {
  if (!value) return null;

  const dateString = String(value).slice(0, 10);
  const parts = dateString.split('-').map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};


const getExpectedMovingDate = (animal) => {
  const birthDate = parseLocalDate(getAnimalBirthDate(animal));

  if (!birthDate) return null;

  const movingDate = new Date(birthDate);
  movingDate.setDate(movingDate.getDate() + 42);

  return movingDate;
};


// Animals are shown only while younger than six weeks.
const isYoungerThanSixWeeks = (animal) => {
  const birthDate = parseLocalDate(getAnimalBirthDate(animal));

  if (!birthDate) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sixWeeksLater = new Date(birthDate);
  sixWeeksLater.setDate(sixWeeksLater.getDate() + 42);

  return birthDate <= today && today < sixWeeksLater;
};


const getAnimalVariety = (animal) =>
  animal.variety ||
  [
    animal.color,
    animal.markings,
    animal.coat,
  ].filter(Boolean).join(' ');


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
          alt={name || 'Animal'}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-primary/70">
          <ImageIcon size={34} strokeWidth={1.3} />
          <span className="text-xs mt-2">
            {t('homePages.animalPhotograph')}
          </span>
        </div>
      )}
    </div>
  );
}


function DetailRow({ icon: Icon, children }) {
  return (
    <div className="flex items-start gap-2 text-xs text-gray-600 dark:text-dark-text-secondary">
      <Icon
        size={14}
        className="shrink-0 mt-0.5 text-primary"
      />
      <span>{children}</span>
    </div>
  );
}


// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function AvailableForReservation() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  // ------------------------------------------------
  // FETCH PUBLIC ANIMALS
  // Same endpoint used by BreedingMales.jsx / BreedingFemales.jsx
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const fetchPublicAnimals = async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }

      try {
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

              // Normalize gender field spellings.
              gender: animal.gender ?? animal.sex,

              // Build variety from existing animal fields when needed.
              variety: getAnimalVariety(animal),
            }))
          );
        }
      } catch (err) {
        console.error(
          '[AvailableForReservation] Error fetching public animals:',
          err
        );

        if (!cancelled) {
          setAnimals([]);
          setError(
            'Unable to load available mice. Please try again later.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchPublicAnimals();

    // Refresh when animal information or privacy changes.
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
  // FILTER AVAILABLE ANIMALS
  // ------------------------------------------------

  // Only animals marked for sale and younger than six weeks.
  // The endpoint already limits the results to the public CTU2 animals.
  const availableAnimals = animals.filter(
    (animal) =>
      animal.isForSale === true &&
      isYoungerThanSixWeeks(animal)
  );


  // ------------------------------------------------
  // RENDER PAGE
  // ------------------------------------------------

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">

        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

          {/* Back navigation */}
          <nav className="mb-5">
            <NavLink
              to="/"
              className="text-sm text-gray-500 hover:text-primary flex items-center gap-1"
            >
              <ArrowLeft size={16} />
              Back to Home
            </NavLink>
          </nav>


          {/* Page introduction */}
          <div className="mb-7">

            <h1 className="text-3xl font-bold text-gray-800 dark:text-dark-text mb-3">
              Available for reservation
            </h1>

            <p className="text-sm sm:text-base text-gray-700 dark:text-dark-text-secondary leading-relaxed">
              Meet the newest generations of Mousery Morningstar! These little
              ones are still growing up in our mousery, but you can already
              express your interest in welcoming them into your home.
            </p>

            <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed mt-3">
              Please keep in mind that young mice are still developing. Their
              appearance, markings, coat characteristics and personalities may
              change as they grow.
            </p>

            <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed mt-3">
              My offspring can normally move to their new homes from six weeks
              of age, with exceptions where appropriate.
            </p>

            <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed mt-3">
              Once a reservation is secured, a collection appointment must be
              arranged within 14 days of the mouse reaching six weeks of age.
              The actual collection date may be later. This requirement does
              not apply to pet fair collections.
            </p>

            <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed mt-3">
              Please read our{' '}
              <NavLink
                to="/adoption-process"
                className="text-primary font-semibold hover:underline"
              >
                Adoption Process
              </NavLink>{' '}
              and{' '}
              <NavLink
                to="/adoption-policies"
                className="text-primary font-semibold hover:underline"
              >
                Adoption Policies
              </NavLink>{' '}
              before submitting an enquiry.
            </p>

          </div>


          {/* Animal count */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800 dark:text-dark-text">
              Growing up in the mousery
            </h2>

            {!loading && !error && (
              <span className="text-xs text-gray-500 dark:text-dark-text-secondary">
                {availableAnimals.length} animals
              </span>
            )}
          </div>


          {/* Loading state */}
          {loading && (
            <div className="text-center py-12 text-gray-500 dark:text-dark-text-secondary">
              Loading available mice...
            </div>
          )}


          {/* Error state */}
          {!loading && error && (
            <div className="text-center py-12">
              <Info
                size={30}
                className="mx-auto text-red-400 mb-3"
              />

              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}


          {/* Animal cards */}
          {!loading && !error && (
            <>
              {availableAnimals.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">

                  {availableAnimals.map((animal) => {
                    const animalId = animal.id_public || animal.id;
                    const animalBirthDate = getAnimalBirthDate(animal);
                    const movingDate = getExpectedMovingDate(animal);
                    const placement = placementLabel(animal.salePlacementType);

                    return (
                      <div
                        key={animalId}
                        className="min-w-0 overflow-hidden rounded-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm"
                      >

                        {/* Animal photograph */}
                        <AnimalImage
                          image={animal.imageUrl || animal.photoUrl}
                          name={animal.name}
                          className="w-full aspect-square"
                        />


                        <div className="p-3.5">

                          {/* Name and placement */}
                          <div className="flex items-start justify-between gap-2">

                            <div className="min-w-0">
                              <h3 className="font-semibold text-gray-800 dark:text-dark-text leading-tight">
                                <AnimalNameWithFlag animal={animal} />
                              </h3>

                              <p className="text-[11px] text-gray-400 mt-1">
                                ID: {animalId}
                              </p>
                            </div>

                            {placement && (
                              <span className="shrink-0 rounded-full bg-page-bg dark:bg-dark-surface px-2 py-1 text-[10px] font-semibold text-gray-600 dark:text-dark-text-secondary">
                                {placement}
                              </span>
                            )}

                          </div>


                          {/* Variety */}
                          {getAnimalVariety(animal) && (
                            <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-2">
                              {getAnimalVariety(animal)}
                            </p>
                          )}


                          {/* Dates and age */}
                          <div className="border-t border-gray-100 dark:border-gray-700 mt-3 pt-3 space-y-2">

                            {animalBirthDate && (
                              <DetailRow icon={CalendarDays}>
                                Born: {formatDateShort(animalBirthDate)}
                              </DetailRow>
                            )}

                            {animalBirthDate && (
                              <DetailRow icon={Clock3}>
                                Age: {formatAnimalAge(animalBirthDate)?.label || 'Unknown'}
                              </DetailRow>
                            )}

                            {movingDate && (
                              <DetailRow icon={CalendarDays}>
                                Expected to move: {formatDateShort(movingDate)}
                              </DetailRow>
                            )}

                          </div>


                          {/* Placement price */}
                          {animal.isForSale && (
                            <div className="border-t border-gray-100 dark:border-gray-700 mt-3 pt-3">

                              <p className="text-[11px] font-semibold text-gray-500 dark:text-dark-text-secondary mb-2">
                                Placement price
                              </p>

                              <div className="flex flex-wrap gap-1.5">

                                {placement && (
                                  <span className="rounded-full bg-page-bg dark:bg-dark-surface px-2.5 py-1 text-xs font-semibold text-gray-700 dark:text-dark-text">
                                    {placement}{' '}
                                    {formatPrice(
                                      animal.salePriceAmount,
                                      animal.salePriceCurrency
                                    )}
                                  </span>
                                )}

                              </div>
                            </div>
                          )}


                          {/* Enquiry placeholder */}
                          <button
                            type="button"
                            disabled
                            title="Enquiry functionality coming soon"
                            className="w-full mt-4 rounded-lg bg-primary text-gray-900 font-semibold text-sm py-2.5 opacity-60 cursor-not-allowed"
                          >
                            <span className="inline-flex items-center justify-center gap-2">
                              <Heart size={15} />
                              Make an enquiry
                            </span>
                          </button>

                        </div>
                      </div>
                    );
                  })}

                </div>
              ) : (
                <div className="text-center py-12">
                  <PawPrint
                    size={32}
                    className="mx-auto text-primary mb-3"
                  />

                  <p className="text-gray-700 dark:text-dark-text font-medium">
                    No young mice are currently available for reservation.
                  </p>

                  <p className="text-sm text-gray-500 dark:text-dark-text-secondary mt-2">
                    Please check back later for future litters.
                  </p>
                </div>
              )}
            </>
          )}


          {/* Bottom note */}
          <div className="mt-7 rounded-xl bg-page-bg dark:bg-dark-surface p-4 flex gap-3">
            <PawPrint
              size={20}
              className="shrink-0 text-primary mt-0.5"
            />

            <p className="text-xs text-gray-600 dark:text-dark-text-secondary leading-relaxed">
              An enquiry is the first step in the adoption process. It does not
              automatically reserve an animal. All reservations are discussed
              and confirmed individually.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
