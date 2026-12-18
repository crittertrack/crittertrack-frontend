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
  Loader2,
  AlertCircle,
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';
import apiClient from '../../../utils/apiClient';
import { API_BASE_URL } from '../../../utils/apiConfig';
import { isDeadStatus } from '../../../utils/constants';
import { getAnimalPhenotypeDisplay } from '../../../utils/animalPhenotypeDisplay';
import { fetchAllLittersPublic } from '../../../utils/littersApi';

const FIXED_CREATOR_ID = 'CTU2';
const ADMIN_EMAIL = 'crittertrackowner@gmail.com';

function getAnimalRoute(animal) {
  if (!animal?.id_public) return null;

  const isOurBreeder =
    animal.creatorId_public === FIXED_CREATOR_ID &&
    animal.isOwned !== false &&
    animal.status === 'Breeder';

  if (isOurBreeder) {
    const gender = animal.gender ?? animal.sex;
    if (gender === 'Male') return `/animal/male/${animal.id_public}`;
    if (gender === 'Female') return `/animal/female/${animal.id_public}`;
  }

  return `/animal/${animal.id_public}`;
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
    return image.url || image.imageUrl || image.photoUrl || image.src || null;
  }
  return null;
}

function getAnimalImages(animal) {
  const images = [
    animal?.imageUrl,
    animal?.photoUrl,
    ...(Array.isArray(animal?.extraImages) ? animal.extraImages : []),
  ].map(getImageUrl).filter(Boolean);

  return [...new Set(images)];
}

function parseBirthDate(value) {
  if (!value) return null;

  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const [, year, month, day] = match;
      const date = new Date(Number(year), Number(month) - 1, Number(day));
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
    const previousMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += previousMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const parts = [];
  if (years > 0) parts.push(`${years} year${years === 1 ? '' : 's'}`);
  if (months > 0) parts.push(`${months} month${months === 1 ? '' : 's'}`);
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
    if (value.length > 0 && typeof value[0] === 'object') {
      return formatArrayOfObjects(value);
    }
    return value.filter(Boolean).join(', ');
  }

  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return null;
  return value;
}

function hasAnyValue(values) {
  return values.some(hasValue);
}

function AnimalImage({ image, name, className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-page-bg dark:bg-dark-surface ${className}`}>
      {image ? (
        <img src={image} alt={name || 'Animal'} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-accent/70">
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
      <Icon size={19} className="text-accent shrink-0" />
      <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-text">{children}</h3>
    </div>
  );
}

function InfoCard({ label, value }) {
  if (!hasValue(value)) return null;
  const displayValue = formatValue(value);
  if (displayValue === null || displayValue === '') return null;

  return (
    <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">{label}</p>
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
    <section className={`rounded-2xl border-2 border-accent dark:border-accent/70 bg-white dark:bg-dark-card-bg shadow-sm p-5 sm:p-6 ${className}`}>
      <SectionHeading icon={icon}>{title}</SectionHeading>
      {children}
    </section>
  );
}

export default function BreedingFemaleDetail({ id_public: propIdPublic }) {
  const params = useParams();
  const id_public = propIdPublic || params.id_public;
  const navigate = useNavigate();

  const [female, setFemale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(null);
  const [breederName, setBreederName] = useState(null);
  const [ownerName, setOwnerName] = useState(null);
  const [lastLitterDate, setLastLitterDate] = useState(null);
  const [totalLitters, setTotalLitters] = useState(0);

  // Authentication state belongs inside the component.
  const [showCodeRequestScreen, setShowCodeRequestScreen] = useState(false);
  const [showCodeVerificationScreen, setShowCodeVerificationScreen] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [codeRequestError, setCodeRequestError] = useState('');
  const [codeVerificationError, setCodeVerificationError] = useState('');
  const [requestingCode, setRequestingCode] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadAnimal = async () => {
      setLoading(true);
      setFemale(null);
      setActivePhoto(null);

      try {
        if (!id_public) throw new Error('No animal ID provided.');

        const [allAnimals, litters] = await Promise.all([
          breedingAnimalsApi.fetchAllAnimalsPublic(),
          fetchAllLittersPublic(),
        ]);

        const detail = allAnimals.find(animal => animal.id_public === id_public);
        if (!detail) {
          if (!cancelled) setFemale(null);
          return;
        }

        const mother = detail.damId_public
          ? allAnimals.find(animal => animal.id_public === detail.damId_public) || null
          : null;
        const father = detail.sireId_public
          ? allAnimals.find(animal => animal.id_public === detail.sireId_public) || null
          : null;

        const directOffspring = allAnimals.filter(candidate =>
          candidate.id_public &&
          candidate.id_public !== detail.id_public &&
          (candidate.sireId_public === detail.id_public ||
            candidate.damId_public === detail.id_public)
        );

        const animalLitters = litters.filter(litter =>
          litter.sireId_public === detail.id_public ||
          litter.damId_public === detail.id_public
        );

        const latestLitter = animalLitters
          .filter(litter => litter.birthDate)
          .sort((a, b) =>
            new Date(a.birthDate).getTime() - new Date(b.birthDate).getTime()
          )
          .slice(-1)[0] || null;

        const profile = {
          ...detail,
          parents: { mother, father },
          offspring: directOffspring,
          totalLitters: animalLitters.length,
        };

        if (!cancelled) {
          setFemale(profile);
          setTotalLitters(animalLitters.length);
          setLastLitterDate(latestLitter?.birthDate || null);
          setActivePhoto(getAnimalImages(profile)[0] || null);
        }
      } catch (err) {
        console.error('[BreedingFemaleDetail] Error loading animal:', err);
        if (!cancelled) setFemale(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAnimal();
    return () => { cancelled = true; };
  }, [id_public]);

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
          `/public/profiles/search?query=${encodeURIComponent(female.breederId_public)}&limit=1`
        );
        if (cancelled) return;

        const breeder = Array.isArray(response?.data) ? response.data[0] : null;
        if (!breeder) {
          setBreederName(female.manualBreederName || null);
          return;
        }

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
      } catch (err) {
        console.error('[BreedingFemaleDetail] Error resolving breeder name:', err);
        if (!cancelled) setBreederName(female.manualBreederName || null);
      }
    };

    resolveBreederName();
    return () => { cancelled = true; };
  }, [female]);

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
          `/public/profiles/search?query=${encodeURIComponent(female.ownerId_public)}&limit=1`
        );
        if (cancelled) return;

        const owner = Array.isArray(response?.data) ? response.data[0] : null;
        if (!owner) {
          setOwnerName(female.manualownerName || null);
          return;
        }

        const showPersonalName = owner.showPersonalName ?? false;
        const showBreederName = owner.showBreederName ?? false;

        if (showPersonalName && showBreederName && owner.personalName && owner.breederName) {
          setOwnerName(`${owner.personalName} (${owner.breederName})`);
        } else if (showBreederName && owner.breederName) {
          setOwnerName(owner.breederName);
        } else if (showPersonalName && owner.personalName) {
          setOwnerName(owner.personalName);
        } else {
          setOwnerName(null);
        }
      } catch (err) {
        console.error('[BreedingFemaleDetail] Error resolving owner name:', err);
        if (!cancelled) setOwnerName(female.manualownerName || null);
      }
    };

    resolveOwnerName();
    return () => { cancelled = true; };
  }, [female]);

  const handleRequestCode = async () => {
    setCodeRequestError('');
    setCodeVerificationError('');
    setRequestingCode(true);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/send-2fa-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: ADMIN_EMAIL }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to send verification code.');
      }

      setEnteredCode('');
      setShowCodeRequestScreen(false);
      setShowCodeVerificationScreen(true);
    } catch (err) {
      console.error('Error sending auth code:', err);
      setCodeRequestError(err.message || 'Failed to send verification code. Please try again.');
    } finally {
      setRequestingCode(false);
    }
  };

  const handleCodeVerify = async (event) => {
    event?.preventDefault();
    if (enteredCode.length !== 6) {
      setCodeVerificationError('Please enter a 6-digit code.');
      return;
    }

    setCodeVerificationError('');
    setVerifyingCode(true);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/verify-2fa-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: enteredCode }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Invalid verification code.');
      }

      setShowCodeVerificationScreen(false);
      navigate(`/breeding-admin?animalId=${encodeURIComponent(id_public)}`);
    } catch (err) {
      console.error('Error verifying auth code:', err);
      setCodeVerificationError(err.message || 'Failed to verify verification code. Please try again.');
    } finally {
      setVerifyingCode(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-10 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint size={32} className="mx-auto text-accent mb-3" />
          <p className="text-gray-600 dark:text-dark-text-secondary">Loading animal profile...</p>
        </div>
      </div>
    );
  }

  if (!female) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint size={32} className="mx-auto text-accent mb-3" />
          <p className="text-gray-600 dark:text-dark-text-secondary">No animal found.</p>
          <button type="button" onClick={() => navigate('/breeding-females')} className="mt-4 text-accent hover:underline">
            Back to breeding females
          </button>
        </div>
      </div>
    );
  }

  const displayName = formatAnimalDisplayName(female);
  const variety = getVariety(female);
  const photos = getAnimalImages(female);
  const mainPhoto = activePhoto || photos[0] || null;
  const birthDate = formatDate(female.birthDate);
  const age = calculateAge(female.birthDate);
  const mother = female.parents?.mother;
  const father = female.parents?.father;

  const offspringCount = female.offspring?.length || 0;
  const breedingStatus = offspringCount > 0 ? 'Proven' : 'Unproven';

  // These are the fields actually rendered by the temperament cards.
  const hasTemperamentInformation = hasAnyValue([
    female.behavioralTemperament,
    female.handling,
    female.activity,
    female.confidence,
  ]);

  const hasBreedingInformation =
    totalLitters > 0 || offspringCount > 0 || hasValue(lastLitterDate);

  const { possibleCarriers = [] } = getAnimalPhenotypeDisplay(female) || {};
  const possibleCarrierValues = possibleCarriers.length > 0
    ? possibleCarriers
    : (female.possibleHets || [])
        .filter(item => item && item.locus && item.percent)
        .map(item => item.locus);

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <button type="button" onClick={() => navigate('/breeding-females')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-accent transition-colors">
              <ArrowLeft size={16} /> Back to breeding females
            </button>
            <button type="button" onClick={() => {
              setCodeRequestError('');
              setShowCodeRequestScreen(true);
            }} className="flex items-center gap-2 text-sm text-primary hover:text-accent transition-colors">
              <Pencil size={16} /> Edit Info
            </button>
          </div>

          {showCodeRequestScreen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 flex items-center gap-3 rounded-t-xl">
                  <CheckCircle size={24} />
                  <h2 className="text-xl font-bold">Request verification code</h2>
                </div>
                <div className="p-6 space-y-5">
                  <p className="text-sm text-gray-600">
                    A verification code will be sent to {ADMIN_EMAIL} to continue to the moderation panel.
                  </p>
                  {codeRequestError && <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">{codeRequestError}</div>}
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setShowCodeRequestScreen(false)} disabled={requestingCode} className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 disabled:opacity-50">
                      Cancel
                    </button>
                    <button type="button" onClick={handleRequestCode} disabled={requestingCode} className="flex-1 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2">
                      {requestingCode ? <><Loader2 size={16} className="animate-spin" /> Sending...</> : <><Mail size={16} /> Request Code</>}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showCodeVerificationScreen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white p-6 flex items-center gap-3 rounded-t-xl">
                  <AlertCircle size={24} />
                  <h2 className="text-xl font-bold">Verify Code</h2>
                </div>
                <div className="p-6 space-y-5">
                  <p className="text-gray-700 font-medium">A 6-digit verification code has been sent to your email.</p>
                  <p className="text-sm text-gray-600">
                    Enter the code sent to{' '}
                    <a href={`mailto:${ADMIN_EMAIL}`} className="text-primary hover:underline">{ADMIN_EMAIL}</a>.
                  </p>
                  {codeVerificationError && <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">{codeVerificationError}</div>}
                  <form onSubmit={handleCodeVerify} className="space-y-4">
                    <div>
                      <label htmlFor="female-auth-code" className="block text-sm font-medium text-gray-700 mb-1">2FA Code *</label>
                      <input
                        id="female-auth-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={enteredCode}
                        onChange={event => setEnteredCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        maxLength={6}
                        disabled={verifyingCode}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>
                    <button type="submit" disabled={enteredCode.length !== 6 || verifyingCode} className="w-full px-4 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-700 disabled:bg-gray-300 flex items-center justify-center gap-2">
                      {verifyingCode ? <><Loader2 size={16} className="animate-spin" /> Verifying...</> : <><ShieldCheck size={16} /> Verify Code</>}
                    </button>
                  </form>
                  <div className="flex items-center justify-between">
                    <button type="button" onClick={() => {
                      setShowCodeVerificationScreen(false);
                      setShowCodeRequestScreen(true);
                      setEnteredCode('');
                      setCodeVerificationError('');
                    }} disabled={verifyingCode} className="text-sm text-gray-500 hover:text-primary">
                      Resend Code
                    </button>
                    <button type="button" onClick={() => {
                      setShowCodeVerificationScreen(false);
                      setEnteredCode('');
                      setCodeVerificationError('');
                    }} disabled={verifyingCode} className="text-sm text-gray-500 hover:text-primary">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-start">
            <div>
              <AnimalImage image={mainPhoto} name={displayName} className="w-full aspect-square rounded-xl" />
              {photos.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                  {photos.map((photo, index) => (
                    <button key={`${photo}-${index}`} type="button" onClick={() => setActivePhoto(photo)} aria-label={`View photograph ${index + 1}`} className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${mainPhoto === photo ? 'border-accent' : 'border-transparent'}`}>
                      <img src={photo} alt={`${displayName} photograph ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">
                {female.isOffspring ? 'Offspring' : 'Breeding female'}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-5">{displayName}</h1>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
                <span className="w-2 h-2 rounded-full bg-accent/80" />
                <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
              </div>

              {female.projects?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {female.projects.map(project => <ProjectBadge key={project} project={project} />)}
                </div>
              )}

              <div className="space-y-3 text-sm text-gray-700 dark:text-dark-text-secondary">
                {variety && <div className="flex items-start gap-3"><Palette size={17} className="text-accent shrink-0 mt-0.5" /><div><span className="font-semibold">Variety</span><p>{variety}</p></div></div>}
                {female.carrierTraits && <div className="flex items-start gap-3"><Layers size={17} className="text-accent shrink-0 mt-0.5" /><div><span className="font-semibold">Proven Carried Genes</span><p>{female.carrierTraits}</p></div></div>}
                {possibleCarrierValues.length > 0 && <div className="flex items-start gap-3"><Pipette size={17} className="text-accent shrink-0 mt-0.5" /><div><span className="font-semibold">Possible Carried Genes</span><p>{possibleCarrierValues.join(', ')}</p></div></div>}
                {female.geneticCode && <div className="flex items-start gap-3"><Dna size={17} className="text-accent shrink-0 mt-0.5" /><div><span className="font-semibold">Genetic Code</span><p>{female.geneticCode}</p></div></div>}
                {birthDate && <div className="flex items-center gap-3"><CalendarDays size={17} className="text-accent shrink-0" /><div><span className="font-semibold">Birthdate & Age</span><p>{birthDate}{!isDeadStatus(female.status) && age && ` ~ ${age}`}</p>{isDeadStatus(female.status) && <span className="text-accent text-xs">Deceased</span>}</div></div>}
                {breederName && <div className="flex items-start gap-3"><Sprout size={17} className="text-accent shrink-0 mt-0.5" /><div><span className="font-semibold">Bred By</span><p>{breederName}</p></div></div>}
                {ownerName && !isDeadStatus(female.status) && <div className="flex items-start gap-3"><House size={17} className="text-accent shrink-0 mt-0.5" /><div><span className="font-semibold">Owned By</span><p>{ownerName}</p></div></div>}
                {female.breederAssignedId && <div className="flex items-start gap-3"><ScanBarcode size={17} className="text-accent shrink-0 mt-0.5" /><div><span className="font-semibold">Identification</span><p>{female.breederAssignedId}</p></div></div>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-10 mb-7">
            <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
            <span className="w-2 h-2 rounded-full bg-accent/80" />
            <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ProfileSection icon={Users} title="Parents & Profile">
              {mother || father ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { animal: mother, label: 'Mother' },
                    { animal: father, label: 'Father' },
                  ].map(({ animal, label }) => animal ? (
                    <button key={label} type="button" onClick={() => {
                      const route = getAnimalRoute(animal);
                      if (route) navigate(route);
                    }} disabled={!animal.id_public} className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-primary transition-all disabled:cursor-default disabled:hover:ring-0">
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">{label}</p>
                      <div className="flex items-center gap-3">
                        <AnimalImage image={getAnimalImages(animal)[0]} name={formatAnimalDisplayName(animal)} className="w-16 h-16 rounded-lg shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-gray-800 dark:text-dark-text">{formatAnimalDisplayName(animal)}</p>
                          {getVariety(animal) && <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">{getVariety(animal)}</p>}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div key={label} className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">{label}</p>
                      <EmptyMessage>No {label.toLowerCase()} recorded.</EmptyMessage>
                    </div>
                  ))}
                </div>
              ) : <EmptyMessage>No parent or pedigree information has been recorded yet.</EmptyMessage>}

              <button type="button" onClick={() => window.open(`https://www.crittertrack.net/animal/${female.id_public}`, '_blank', 'noopener,noreferrer')} className="mt-4 px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 dark:text-dark-text-secondary hover:bg-gray-50 dark:hover:bg-dark-surface-hover text-sm font-medium">
                See full profile
              </button>
            </ProfileSection>

            <ProfileSection icon={Heart} title={`About ${displayName}`}>
              {female.about ? <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed whitespace-pre-line">{female.about}</p> : <EmptyMessage>No introduction has been added for this animal yet.</EmptyMessage>}
            </ProfileSection>

            <ProfileSection icon={Baby} title="Breeding information">
              {hasBreedingInformation ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InfoCard label="Breeding status" value={breedingStatus} />
                  <InfoCard label="Amount of litters" value={totalLitters} />
                  <InfoCard label="Amount of offspring" value={offspringCount} />
                  <InfoCard label="Last litter born" value={lastLitterDate ? formatDate(lastLitterDate) : null} />
                </div>
              ) : <EmptyMessage>No breeding information has been recorded yet.</EmptyMessage>}
            </ProfileSection>

            <ProfileSection icon={Brain} title="Temperament & behaviour">
              {hasTemperamentInformation ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InfoCard label="Behavioral Temperament" value={female.behavioralTemperament} />
                  <InfoCard label="Handling" value={female.handling} />
                  <InfoCard label="Activity Level" value={female.activity} />
                  <InfoCard label="Confidence" value={female.confidence} />
                </div>
              ) : <EmptyMessage>No temperament or behaviour information has been recorded yet.</EmptyMessage>}
            </ProfileSection>
          </div>

          {female.offspring?.length > 0 && (
            <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7 overflow-x-auto">
              <div className="flex items-center justify-between mb-5">
                <SectionHeading icon={PawPrint}>{displayName}'s offspring</SectionHeading>
                <span className="text-xs text-gray-500 dark:text-dark-text-secondary">{female.offspring.length} animals</span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-3">
                {female.offspring.map(offspring => (
                  <button key={offspring.id_public || offspring._id} type="button" onClick={() => {
                    if (offspring.id_public) navigate(`/animal/${offspring.id_public}`);
                  }} disabled={!offspring.id_public} className="flex-shrink-0 w-32 text-left group disabled:cursor-default">
                    <AnimalImage image={getAnimalImages(offspring)[0]} name={formatAnimalDisplayName(offspring)} className="w-full aspect-square rounded-lg group-hover:opacity-80 transition-opacity" />
                    <p className="font-semibold text-sm text-gray-800 dark:text-dark-text mt-2 group-hover:text-accent transition-colors">{formatAnimalDisplayName(offspring)}</p>
                    {getVariety(offspring) && <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-1">{getVariety(offspring)}</p>}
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
