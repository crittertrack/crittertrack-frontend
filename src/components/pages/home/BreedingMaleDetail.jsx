
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Dna,
  Heart,
  Users,
  User,
  PawPrint,
  Image as ImageIcon,
  ShieldCheck,
  Baby,
  ScanBarcode,
  Pipette,
  Palette,
  House,
  Sprout,
  Layers,
  Brain,
  Pencil,
  CheckCircle,
  Mail,
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';
import apiClient from '../../../utils/apiClient';
import { isDeadStatus } from '../../../utils/constants';
import { getAnimalPhenotypeDisplay } from '../../../utils/animalPhenotypeDisplay';
import { fetchAllLittersPublic } from '../../../utils/littersApi';
import { fetchPublicLitters } from '../../../utils/littersApi';
import { useNavigation } from 'react-router-dom';

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const FIXED_CREATOR_ID = 'CTU2';

function getAnimalRoute(animal) {
  if (!animal?.id_public) return null;
  
  // Check if it's our breeder and currently owned
  const isOurBreeder = animal.creatorId_public === FIXED_CREATOR_ID && 
                       animal.isOwned !== false && 
                       animal.status === 'Breeder';
  
  if (isOurBreeder) {
    const gender = animal.gender ?? animal.sex;
    if (gender === 'Male') {
      return `/animal/male/${animal.id_public}`;
    } else if (gender === 'Female') {
      return `/animal/female/${animal.id_public}`;
    }
  }
  
  // Default to general animal detail
  return `/animal/${animal.id_public}`;
}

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

function formatValue(value) {
  if (Array.isArray(value)) {
    // Delegate to formatArrayOfObjects for arrays of objects
    if (value.length > 0 && typeof value[0] === 'object') {
      return formatArrayOfObjects(value);
    }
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

  if (displayValue === null || displayValue === '') return null;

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

function EmptyMessage({
  children = 'No information has been added yet.',
}) {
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
// MAIN PROFILE COMPONENT
// --------------------------------------------------

export default function BreedingMaleDetail({ id_public: propIdPublic }) {
  const params = useParams();
  const id_public = propIdPublic || params.id_public;
  const navigate = useNavigate();

  // Auth state for code request screen
  

  const [male, setMale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(null);
  const [ownerName, setOwnerName] = useState(null);
  const [breederName, setBreederName] = useState(null);
  const [totalLitters, setTotalLitters] = useState(0);
  const [lastLitterDate, setLastLitterDate] = useState(null);

  // Auth state for code request screen
  const [showCodeRequestScreen, setShowCodeRequestScreen] = useState(false);
  const [codeRequestError, setCodeRequestError] = useState('');
  const [requestingCode, setRequestingCode] = useState(false);

  // Auth state for code verification screen
  const [showCodeVerificationScreen, setShowCodeVerificationScreen] = useState(false);
  const [codeVerificationError, setCodeVerificationError] = useState('');
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');

  // ------------------------------------------------
  // FETCH ANIMAL AND RELATED INFORMATION
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadAnimal = async () => {
      setLoading(true);
      setMale(null);
      setActivePhoto(null);

      try {
        if (!id_public) {
          throw new Error('No animal ID provided.');
        }

        const allAnimals = await breedingAnimalsApi.fetchAllAnimalsPublic();
        const litters = await fetchAllLittersPublic();
        const detail = allAnimals.find(a => a.id_public === id_public);

        if (!detail) {
          if (!cancelled) {
            setMale(null);
          }
          return;
        }

        const mother = detail.damId_public ? allAnimals.find(a => a.id_public === detail.damId_public) : null;
        const father = detail.sireId_public ? allAnimals.find(a => a.id_public === detail.sireId_public) : null;

        // Find direct offspring using recorded parent relationships.
        const directOffspring = allAnimals.filter((candidate) => {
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

        // Count total litters where this animal is sire or dam (from public litters collection).
        const totalLitters = litters.filter(
          (litter) =>
            litter.sireId_public === detail.id_public ||
            litter.damId_public === detail.id_public
        ).length;

        // Last successful litter (most recent with a birthDate) for this animal.
        const animalLitters = litters.filter(
          (litter) =>
            litter.sireId_public === detail.id_public ||
            litter.damId_public === detail.id_public
        );
        const lastLitterWithBirth = animalLitters
          .filter((litter) => litter.birthDate)
          .sort((a, b) => new Date(a.birthDate).getTime() - new Date(b.birthDate).getTime())
          .slice(-1)[0] || null;
        const lastLitterDate = lastLitterWithBirth ? lastLitterWithBirth.birthDate : null;

        const profile = {
          ...detail,
          parents: {
            mother,
            father,
          },
          offspring: directOffspring,
          totalLitters,
        };

        if (!cancelled) {
          setMale(profile);
          setTotalLitters(totalLitters);
          setLastLitterDate(lastLitterDate);

          const photos = getAnimalImages(profile);
          setActivePhoto(photos[0] || null);
        }
      } catch (err) {
        console.error(
          '[BreedingMaleDetail] Error loading animal:',
          err
        );

        if (!cancelled) {
          setMale(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadAnimal();

    return () => {
      cancelled = true;
    };
// Handle requesting auth code - hardcoded to crittertrackowner@gmail.com
const handleRequestCode = async () => {
  setCodeRequestError('');
  setRequestingCode(true);

  try {
    // Hardcoded email - only crittertrackowner@gmail.com can authenticate
    const hardcodedEmail = 'crittertrackowner@gmail.com';
    const response = await fetch(`${API_BASE_URL}/admin/send-2fa-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: hardcodedEmail }),
    });

    if (response.ok) {
      // Code sent successfully - hide code request screen and navigate to admin
      setShowCodeRequestScreen(false);
      setRequestingCode(false);
      setCodeRequestError('Verification code sent to crittertrackowner@gmail.com. Please check your email.');
      // Navigate to breeding admin form
      navigate(`/breeding-admin?animalId=${id_public}`);
    } else {
      const errorData = await response.json();
      setCodeRequestError(`Failed to send verification code: ${errorData.error}`);
      setRequestingCode(false);
    }
  } catch (codeError) {
    console.error('Error sending auth code:', codeError);
    setCodeRequestError('Failed to send verification code. Please try again.');
    setRequestingCode(false);
  }
};
  }, [id_public]);


// Handle requesting auth code - hardcoded to crittertrackowner@gmail.com
const handleRequestCode = async () => {
  setCodeRequestError('');
  setRequestingCode(true);

  try {
    // Hardcoded email - only crittertrackowner@gmail.com can authenticate
    const hardcodedEmail = 'crittertrackowner@gmail.com';
    const response = await fetch(`${API_BASE_URL}/admin/send-2fa-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: hardcodedEmail }),
    });

    if (response.ok) {
      // Code sent successfully - hide code request screen and show code verification screen
      setShowCodeRequestScreen(false);
      setRequestingCode(false);
      setCodeRequestError('Verification code sent to crittertrackowner@gmail.com. Please check your email.');
      setEnteredCode('');
      setShowCodeVerificationScreen(true);
    } else {
      const errorData = await response.json();
      setCodeRequestError(`Failed to send verification code: ${errorData.error}`);
      setRequestingCode(false);
    }
  } catch (codeError) {
    console.error('Error sending auth code:', codeError);
    setCodeRequestError('Failed to send verification code. Please try again.');
    setRequestingCode(false);
  }
};

// Handle code verification - verify the 6-digit code entered by user
const handleCodeVerify = async () => {
  if (enteredCode.length !== 6) {
    setCodeVerificationError('Please enter a 6-digit code');
    return;
  }

  setVerifyingCode(true);
  try {
    const response = await fetch(`${API_BASE_URL}/admin/verify-2fa-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code: enteredCode }),
    });

    if (response.ok) {
      // Code verified successfully - navigate to breeding admin form
      setShowCodeVerificationScreen(false);
      setVerifyingCode(false);
      navigate(`/breeding-admin?animalId=${id_public}`);
    } else {
      const errorData = await response.json();
      setCodeVerificationError(`Invalid verification code: ${errorData.error}`);
      setVerifyingCode(false);
    }
  } catch (verifyError) {
    console.error('Error verifying auth code:', verifyError);
    setCodeVerificationError('Failed to verify verification code. Please try again.');
    setVerifyingCode(false);
  }
};


  // ------------------------------------------------
  // RESOLVE OWNER NAME FROM OWNER PROFILE
  // ------------------------------------------------

  useEffect(() => {
    if (!male?.ownerId_public) {
      setOwnerName(male?.manualownerName || null);
      return;
    }

    let cancelled = false;

    const resolveOwnerName = async () => {
      try {
        const ownerResponse = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(male.ownerId_public)}&limit=1`
        );

        if (cancelled) return;

        const owners = ownerResponse?.data || [];
        const owner = Array.isArray(owners) ? owners[0] : null;

        if (owner) {
          const showPersonalName = owner.showPersonalName ?? false;
          const showBreederName = owner.showBreederName ?? false;

          if (showPersonalName && owner.personalName && owner.breederName) {
            setOwnerName(`${owner.personalName} (${owner.breederName})`);
          } else if (showBreederName && owner.breederName) {
            setOwnerName(owner.breederName);
          } else if (showPersonalName && owner.personalName) {
            setOwnerName(owner.personalName);
          } else {
            setOwnerName(null);
          }
        } else {
          setOwnerName(male?.manualownerName || null);
        }
      } catch (err) {
        console.error(
          '[BreedingMaleDetail] Error resolving owner name:',
          err
        );
        if (!cancelled) setOwnerName(male?.manualownerName || null);
      }
    };

    resolveOwnerName();

    return () => {
      cancelled = true;
    };
  }, [male, male?.ownerId_public]);

  // ------------------------------------------------
  // RESOLVE BREEDER NAME FROM BREEDER PROFILE
  // ------------------------------------------------

  useEffect(() => {
    if (!male?.breederId_public) {
      setBreederName(male?.manualBreederName || male?.breederName || null);
      return;
    }

    let cancelled = false;

    const resolveBreederName = async () => {
      try {
        const breederResponse = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(male.breederId_public)}&limit=1`
        );

        if (cancelled) return;

        const breeders = breederResponse?.data || [];
        const breeder = Array.isArray(breeders) ? breeders[0] : null;

        if (breeder) {
          const showPersonalName = breeder.showPersonalName ?? false;
          const showBreederName = breeder.showBreederName ?? false;

          if (showBreederName && showPersonalName && breeder.personalName && breeder.breederName) {
            setBreederName(`${breeder.personalName} (${breeder.breederName})`);
          } else if (showBreederName && breeder.breederName) {
            setBreederName(breeder.breederName);
          } else if (showPersonalName && breeder.personalName) {
            setBreederName(breeder.personalName);
          } else {
            setBreederName(null);
          }
        } else {
          setBreederName(male?.manualBreederName || male?.breederName || null);
        }
      } catch (err) {
        console.error(
          '[BreedingMaleDetail] Error resolving breeder name:',
          err
        );
        if (!cancelled) setBreederName(male?.manualBreederName || male?.breederName || null);
      }
    };

    resolveBreederName();

    return () => {
      cancelled = true;
    };
  }, [male, male?.breederId_public]);

  // ------------------------------------------------
  // LOADING / NOT FOUND
  // ------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-10 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint
            size={32}
            className="mx-auto text-primary mb-3"
          />

          <p className="text-gray-600 dark:text-dark-text-secondary">
            Loading animal profile...
          </p>
        </div>
      </div>
    );
  }

  if (!male) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-10 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint
            size={32}
            className="mx-auto text-primary mb-3"
          />

          <p className="text-gray-600 dark:text-dark-text-secondary">
            No animal found.
          </p>

          <button
            type="button"
            onClick={() => navigate('/breeding-males')}
            className="mt-4 text-primary hover:underline"
          >
            Back to breeding males
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------
  // ANIMAL DATA
  // ------------------------------------------------

  const displayName = formatAnimalDisplayName(male);
  const variety = getVariety(male);
  const photos = getAnimalImages(male);

  const mainPhoto = activePhoto || photos[0] || null;

  const birthDate = formatDate(male.birthDate);
  const age = calculateAge(male.birthDate);

  const mother = male.parents?.mother;
  const father = male.parents?.father;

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

  const hasTemperamentInformation = hasAnyValue([
    male.temperament,
    male.handlingTolerance,
    male.activityCycle,
    male.boldnessLevel,
  ]);

  const offspringCount = male.offspring?.length || 0;

  const breedingStatus = offspringCount > 0
    ? 'Proven'
    : 'Unproven';

  // breederName is resolved from breederId_public via state (see breeder useEffect above).

  // ------------------------------------------------
  // PROFILE
  // ------------------------------------------------

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">

        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6">

          {/* BACK */}

          <button
            type="button"
            onClick={() => navigate('/breeding-males')}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors mb-7"
          >
            <ArrowLeft size={16} />
            Back to breeding males
          </button>

{/* EDIT BUTTON */}
          <button
            type="button"
            onClick={() => setShowCodeRequestScreen(true)}
            className="flex items-center gap-2 text-sm text-primary hover:text-accent transition-colors mb-7"
          >
            <Pencil size={16} /> Edit Info
          </button>

          {/* CODE REQUEST SCREEN */}
          {showCodeRequestScreen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 flex items-center justify-between rounded-t-xl">
                  <div className="flex items-center gap-3">
                    <CheckCircle size={24} />
                    <h2 className="text-xl font-bold">Password Verified</h2>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <p className="text-gray-700 font-medium mb-2">✓ Password verified successfully</p>
                    <p className="text-sm text-gray-600">Request your verification code to continue accessing the moderation panel.</p>
                  </div>

                  {codeRequestError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-sm text-red-600">{codeRequestError}</p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowCodeRequestScreen(false)}
                      disabled={requestingCode}
                      className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestCode}
                      disabled={requestingCode}
                      className="flex-1 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition disabled:bg-green-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {requestingCode ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Mail size={16} /> Request Code
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
{/* CODE VERIFICATION SCREEN */}
{showCodeVerificationScreen && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
      <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white p-6 flex items-center justify-between rounded-t-xl">
        <div className="flex items-center gap-3">
          <AlertCircle size={24} />
          <h2 className="text-xl font-bold">Verify Code</h2>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <p className="text-gray-700 font-medium mb-2">
            A 6-digit verification code has been sent to your email.
          </p>
          {codeVerificationError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600">{codeVerificationError}</p>
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-600">
            Enter the 6-digit code from the email sent to
            <a href="mailto:crittertrackowner@gmail.com" className="text-primary hover:underline">
              crittertrackowner@gmail.com
            </a>
          </p>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault();
          handleCodeVerify();
        }} className="mt-4">
          <div className="form-group">
            <label htmlFor="code">2FA Code *</label>
            <input
              id="code"
              type="text"
              value={enteredCode}
              onChange={(e) => setEnteredCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              maxLength="6"
              disabled={verifyingCode}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              autoFocus
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={enteredCode.length !== 6 || verifyingCode}
              className="flex-1 px-4 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {verifyingCode ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <ShieldCheck size={16} /> Verify Code
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setShowCodeVerificationScreen(false);
              setShowCodeRequestScreen(true);
              setEnteredCode('');
              setCodeVerificationError('');
            }}
            disabled={verifyingCode}
            className="text-sm text-gray-500 hover:text-primary transition">
            Resend Code
          </button>
        </div>
      </div>
    </div>
  </div>
)}

          {/* ======================================
              MAIN PROFILE
          ====================================== */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-start">

            {/* MAIN PHOTOGRAPH AND GALLERY */}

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
                      aria-label={`View photograph ${index + 1}`}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                        mainPhoto === photo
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

            {/* MAIN DETAILS */}

            <div>
              <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
                {male.isOffspring ? 'Offspring' : 'Breeding male'}
              </p>

              <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-5">
                {displayName}
              </h1>

              {/* DECORATIVE DIVIDER */}

              <div className="flex items-center gap-3 mb-5">
                <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />

                <span className="w-2 h-2 rounded-full bg-primary/80" />

                <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
              </div>

              {/* PROJECTS */}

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

              {/* ANIMAL DETAILS */}

              <div className="space-y-3 text-sm text-gray-700 dark:text-dark-text-secondary">

                {variety && (
                  <div className="flex items-start gap-3">
                    <Palette
                      size={17}
                      className="text-primary shrink-0 mt-0.5"
                    />

                    <div>
                      <span className="font-semibold">
                        Variety
                      </span>

                      <p>{variety}</p>
                    </div>
                  </div>
                )}

                 {male.carrierTraits && (
                    <div className="flex items-start gap-3">
                      <Layers
                        size={17}
                        className="text-primary shrink-0 mt-0.5"
                      />
                      <div>
                        <span className="font-semibold">Proven Carried Genes</span>
                        <p>{male.carrierTraits}</p>
                      </div>
                    </div>
                  )}

                  {(() => {
                      const { possibleCarriers } = getAnimalPhenotypeDisplay(male);
                      // Fall back to raw locus codes if geneticCode is not available
                      const displayValues = possibleCarriers.length > 0
                        ? possibleCarriers
                        : (male.possibleHets || [])
                            .filter(h => h && h.locus && h.percent)
                            .map(h => h.locus);
                      return (
                        <div className="flex items-start gap-3">
                          <Pipette
                            size={17}
                            className="text-primary shrink-0 mt-0.5"
                          />

                          <div>
                            <span className="font-semibold">
                              Possible Carried Genes
                            </span>

                            <p>{displayValues.length > 0 ? displayValues.join(', ') : '�'}</p>
                          </div>
                        </div>
                      );
                    })()}


                    {male.geneticCode && (
                      <div className="flex items-start gap-3">
                        <Dna
                          size={17}
                          className="text-primary shrink-0 mt-0.5"
                        />

                        <div>
                          <span className="font-semibold">
                            Genetic Code
                          </span>

                          <p>{male.geneticCode}</p>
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
                      <span className="font-semibold">
                        Birthdate & Age
                      </span>

                      <p>
                        {birthDate}
                        {!isDeadStatus(male.status) && age && ` ~ ${age}`}
                      </p>
                      {isDeadStatus(male.status) && (
                        <span className="text-primary text-xs ml-1">�</span>
                      )}
                    </div>
                  </div>
                )}

               {breederName && (
                                 <div className="flex items-start gap-3">
                                   <Sprout
                                     size={17}
                                     className="text-primary shrink-0 mt-0.5"
                                   />
               
                                   <div>
                                     <span className="font-semibold">
                                       Bred By
                                     </span>
               
                                     <p>{breederName}</p>
                                   </div>
                                 </div>
                               )}
               


                {ownerName && !isDeadStatus(male.status) && (
                                                 <div className="flex items-start gap-3">
                                                   <House
                                                     size={17}
                                                     className="text-primary shrink-0 mt-0.5"
                                                   />
                               
                                                   <div>
                                                     <span className="font-semibold">
                                                       Owned By
                                                     </span>
                               
                                                     <p>{ownerName}</p>
                                                   </div>
                                                 </div>
                                               )}

                {male.breederAssignedId && (
                  <div className="flex items-start gap-3">
                    <ScanBarcode
                      size={17}
                      className="text-primary shrink-0 mt-0.5"
                    />

                    <div>
                      <span className="font-semibold">
                        Identification
                      </span>

                      <p>{male.breederAssignedId}</p>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* DIVIDER BETWEEN MAIN PROFILE AND INFORMATION */}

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

            {/* FAMILY & PEDIGREE � TOP LEFT */}

            <ProfileSection
              icon={Users}
              title="Parents & Profile"
            >
              {mother || father ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {/* MOTHER */}

                  {mother ? (
                    <button
                      type="button"
                      onClick={() => {
                        const route = getAnimalRoute(mother);
                        if (route) navigate(route);
                      }}
                      disabled={!mother.id_public}
                      className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-primary transition-all disabled:cursor-default disabled:hover:ring-0"
                    >
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                        Mother
                      </p>

                      <div className="flex items-center gap-3">
                        <AnimalImage
                          image={getAnimalImages(mother)[0]}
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

                      <EmptyMessage>
                        No mother recorded.
                      </EmptyMessage>
                    </div>
                  )}

                  {/* FATHER */}

                  {father ? (
                    <button
                      type="button"
                      onClick={() => {
                        const route = getAnimalRoute(father);
                        if (route) navigate(route);
                      }}
                      disabled={!father.id_public}
                      className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-primary transition-all disabled:cursor-default disabled:hover:ring-0"
                    >
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">
                        Father
                      </p>

                      <div className="flex items-center gap-3">
                        <AnimalImage
                          image={getAnimalImages(father)[0]}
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

                      <EmptyMessage>
                        No father recorded.
                      </EmptyMessage>
                    </div>
                  )}

                </div>
              ) : (
                <EmptyMessage>
                  No parent or pedigree information has been recorded yet.
                </EmptyMessage>
              )}

              <button
              type="button"
              onClick={() => window.open(`https://www.crittertrack.net/animal/${male.id_public}`, '_blank')}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-sm font-medium"
            >
              see full profile
            </button>
            </ProfileSection>

            {/* ABOUT  TOP RIGHT */}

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

            {/* BREEDING INFORMATION  BOTTOM LEFT */}

            <ProfileSection
              icon={Baby}
              title="Breeding information"
            >
              {hasBreedingInformation ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <InfoCard
                    label="Breeding status"
                    value={breedingStatus}
                  />

                  <InfoCard
                    label="Amount of litters"
                    value={totalLitters}
                  />

                  <InfoCard
                    label="Amount of offspring"
                    value={offspringCount}
                  />

                  {/* FOURTH: Last successful litter (most recent birthdate) */}
                  <InfoCard
                    label="Last litter born"
                    value={lastLitterDate ? formatDate(lastLitterDate) : null}
                  />
                  
                </div>
              ) : (
                <EmptyMessage>
                  No breeding information has been recorded yet.
                </EmptyMessage>
              )}
            </ProfileSection>

            {/* TEMPERAMENT & BEHAVIOUR  BOTTOM RIGHT */}

            <ProfileSection
              icon={Brain}
              title="Temperament & behaviour"
            >
              {hasTemperamentInformation ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                 <InfoCard
  label="Behavioral Temperament"
  value={male.behavioralTemperament}
/>


                  <InfoCard
                    label="Handling"
                    value={male.handling}
                  />

                  <InfoCard
                    label="Activity Level"
                    value={male.activity}
                  />

                  <InfoCard
                    label="Confidence"
                    value={male.confidence}
                  />




                </div>
              ) : (
                <EmptyMessage>
                  No temperament or behaviour information has been recorded yet.
                </EmptyMessage>
              )}
            </ProfileSection>

          </div>

          {/* ======================================
              DIRECT OFFSPRING
          ====================================== */}

          {male.offspring?.length > 0 && (
            <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7 overflow-x-auto">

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
                    type="button"
                    onClick={() => {
                      if (offspring.id_public) {
                        navigate(`/animal/${offspring.id_public}`);
                      }
                    }}
                    disabled={!offspring.id_public}
                    className="flex-shrink-0 w-32 text-left group disabled:cursor-default"
                  >
                    <AnimalImage
                      image={getAnimalImages(offspring)[0]}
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

// Handle requesting auth code - hardcoded to crittertrackowner@gmail.com
const [showCodeVerificationScreen, setShowCodeVerificationScreen] = useState(false);
const [codeVerificationError, setCodeVerificationError] = useState('');
const [verifyingCode, setVerifyingCode] = useState(false);
const [enteredCode, setEnteredCode] = useState('');

// Handle requesting auth code - hardcoded to crittertrackowner@gmail.com
const handleRequestCode = async () => {
  setCodeRequestError('');
  setRequestingCode(true);

  try {
    // Hardcoded email - only crittertrackowner@gmail.com can authenticate
    const hardcodedEmail = 'crittertrackowner@gmail.com';
    const response = await fetch(`${API_BASE_URL}/admin/send-2fa-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: hardcodedEmail }),
    });

    if (response.ok) {
      // Code sent successfully - hide code request screen and show code verification screen
      setShowCodeRequestScreen(false);
      setRequestingCode(false);
      setCodeRequestError('Verification code sent to crittertrackowner@gmail.com. Please check your email.');
      setEnteredCode('');
      setShowCodeVerificationScreen(true);
    } else {
      const errorData = await response.json();
      setCodeRequestError(`Failed to send verification code: ${errorData.error}`);
      setRequestingCode(false);
    }
  } catch (codeError) {
    console.error('Error sending auth code:', codeError);
    setCodeRequestError('Failed to send verification code. Please try again.');
    setRequestingCode(false);
  }
};

// Handle code verification - verify the 6-digit code entered by user
const handleCodeVerify = async () => {
  if (enteredCode.length !== 6) {
    setCodeVerificationError('Please enter a 6-digit code');
    return;
  }

  setVerifyingCode(true);
  try {
    const response = await fetch(`${API_BASE_URL}/admin/verify-2fa-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code: enteredCode }),
    });

    if (response.ok) {
      // Code verified successfully - navigate to breeding admin form
      setShowCodeVerificationScreen(false);
      setVerifyingCode(false);
      navigate(`/breeding-admin?animalId=${id_public}`);
    } else {
      const errorData = await response.json();
      setCodeVerificationError(`Invalid verification code: ${errorData.error}`);
      setVerifyingCode(false);
    }
  } catch (verifyError) {
    console.error('Error verifying auth code:', verifyError);
    setCodeVerificationError('Failed to verify verification code. Please try again.');
    setVerifyingCode(false);
  }
};
