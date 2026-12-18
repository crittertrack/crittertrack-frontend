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
  Lock,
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
        <img src={image} alt={name || 'Animal'} className="w-full h-full object-cover max-w-full" />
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

export default function BreedingMaleDetail({ id_public: propIdPublic }) {
  const params = useParams();
  const id_public = propIdPublic || params.id_public;
  const navigate = useNavigate();

  const [male, setMale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(null);
  const [breederName, setBreederName] = useState(null);
  const [ownerName, setOwnerName] = useState(null);
  const [lastLitterDate, setLastLitterDate] = useState(null);
  const [totalLitters, setTotalLitters] = useState(0);

  // Login modal state
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadAnimal = async () => {
      setLoading(true);
      setMale(null);
      setActivePhoto(null);

      try {
        if (!id_public) throw new Error('No animal ID provided.');

        const [allAnimals, litters] = await Promise.all([
          breedingAnimalsApi.fetchAllAnimalsPublic(),
          fetchAllLittersPublic(),
        ]);

        const detail = allAnimals.find(animal => animal.id_public === id_public);
        if (!detail) {
          if (!cancelled) setMale(null);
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
          setMale(profile);
          setTotalLitters(animalLitters.length);
          setLastLitterDate(latestLitter?.birthDate || null);
          setActivePhoto(getAnimalImages(profile)[0] || null);
        }
      } catch (err) {
        console.error('[BreedingMaleDetail] Error loading animal:', err);
        if (!cancelled) setMale(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAnimal();
    return () => { cancelled = true; };
  }, [id_public]);

  useEffect(() => {
    if (!male) {
      setBreederName(null);
      return undefined;
    }

    if (!male.breederId_public) {
      setBreederName(male.manualBreederName || null);
      return undefined;
    }

    let cancelled = false;
    const resolveBreederName = async () => {
      try {
        const response = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(male.breederId_public)}&limit=1`
        );
        if (cancelled) return;

        const breeder = Array.isArray(response?.data) ? response.data[0] : null;
        if (!breeder) {
          setBreederName(male.manualBreederName || null);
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
        console.error('[BreedingMaleDetail] Error resolving breeder name:', err);
        if (!cancelled) setBreederName(male.manualBreederName || null);
      }
    };

    resolveBreederName();
    return () => { cancelled = true; };
  }, [male]);

  useEffect(() => {
    if (!male) {
      setOwnerName(null);
      return undefined;
    }

    if (!male.ownerId_public) {
      setOwnerName(male.manualownerName || null);
      return undefined;
    }

    let cancelled = false;
    const resolveOwnerName = async () => {
      try {
        const response = await apiClient.get(
          `/public/profiles/search?query=${encodeURIComponent(male.ownerId_public)}&limit=1`
        );
        if (cancelled) return;

        const owner = Array.isArray(response?.data) ? response.data[0] : null;
        if (!owner) {
          setOwnerName(male.manualownerName || null);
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
        console.error('[BreedingMaleDetail] Error resolving owner name:', err);
        if (!cancelled) setOwnerName(male.manualownerName || null);
      }
    };

    resolveOwnerName();
    return () => { cancelled = true; };
  }, [male]);

  // Login handler — calls the standard crittertrack login endpoint and, on success,
  // opens the breeding admin form for this animal.
  const handleLogin = async (event) => {
    event?.preventDefault();
    setLoginError('');

    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Please enter your email and password.');
      return;
    }

    setLoggingIn(true);

    try {
      const response = await apiClient.post('/auth/login', {
        email: loginEmail.trim(),
        password: loginPassword,
      });

      const token = response.data?.token;
      if (!token) throw new Error('Login succeeded but no token was returned.');

      // Simple hardcoded credential validation for CTU2 admin access
      // Replace these with your actual CTU2 credentials
      const CTU2_EMAIL = 'Mouserymorningstar@gmail.com';
      const CTU2_PASSWORD = '#s%5S&vZa*hP6n';

      if (loginEmail.trim() !== CTU2_EMAIL || loginPassword !== CTU2_PASSWORD) {
        throw new Error('Invalid credentials. This login is restricted to Mousery Morningstar.');
      }

      // Store the auth token so authenticated requests (including breeding admin)
      // work throughout the rest of the app.
      localStorage.setItem('authToken', token);

      setShowLoginModal(false);
      setLoginEmail('');
      setLoginPassword('');
      navigate(`/breeding-admin?animalId=${encodeURIComponent(id_public)}`);
    } catch (err) {
      console.error('Error logging in:', err);
      setLoginError(
        err.response?.data?.message ||
        err.message ||
        'Failed to log in. Please try again.'
      );
    } finally {
      setLoggingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-10 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint size={32} className="mx-auto text-primary mb-3" />
          <p className="text-gray-600 dark:text-dark-text-secondary">Loading animal profile...</p>
        </div>
      </div>
    );
  }

  if (!male) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint size={32} className="mx-auto text-primary mb-3" />
          <p className="text-gray-600 dark:text-dark-text-secondary">No animal found.</p>
          <button type="button" onClick={() => navigate('/breeding-males')} className="mt-4 text-primary hover:underline">
            Back to breeding males
          </button>
        </div>
      </div>
    );
  }

  const displayName = formatAnimalDisplayName(male);
  const variety = getVariety(male);
  const photos = getAnimalImages(male);
  const mainPhoto = activePhoto || photos[0] || null;
  const birthDate = formatDate(male.birthDate);
  const age = calculateAge(male.birthDate);
  const mother = male.parents?.mother;
  const father = male.parents?.father;

  const offspringCount = male.offspring?.length || 0;
  const breedingStatus = offspringCount > 0 ? 'Proven' : 'Unproven';

  // These are the fields actually rendered by the temperament cards.
  const hasTemperamentInformation = hasAnyValue([
    male.behavioralTemperament,
    male.handling,
    male.activity,
    male.confidence,
  ]);

  const hasBreedingInformation =
    totalLitters > 0 || offspringCount > 0 || hasValue(lastLitterDate);

  const { possibleCarriers = [] } = getAnimalPhenotypeDisplay(male) || {};
  const possibleCarrierValues = possibleCarriers.length > 0
    ? possibleCarriers
    : (male.possibleHets || [])
        .filter(item => item && item.locus && item.percent)
        .map(item => item.locus);

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <button type="button" onClick={() => navigate('/breeding-males')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors">
              <ArrowLeft size={16} /> Back to breeding males
            </button>
            <button type="button" onClick={() => { setLoginError(''); setShowLoginModal(true); }} className="flex items-center gap-2 text-sm text-primary hover:text-primary transition-colors">
              <Pencil size={16} /> Edit Info
            </button>
          </div>

          {/* Login modal — replaces the old 2FA code request/verification flow */}
          {showLoginModal && (
            <div className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center p-4">
              <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-2xl max-w-md w-full">
                <div className="bg-gradient-to-r from-primary to-primary-dark text-white p-6 flex items-center gap-3 rounded-t-xl">
                  <Lock size={24} />
                  <h2 className="text-xl font-bold">Log in to edit</h2>
                </div>
                <div className="p-6 space-y-5">
                  <p className="text-sm text-gray-600 dark:text-dark-text-secondary">
                    Log in with your crittertrack account to continue to the breeding admin form.
                  </p>
                  {loginError && <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">{loginError}</div>}
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label htmlFor="male-login-email" className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">Email *</label>
                      <input
                        id="male-login-email"
                        type="email"
                        autoComplete="email"
                        value={loginEmail}
                        onChange={event => setLoginEmail(event.target.value)}
                        disabled={loggingIn}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="male-login-password" className="block text-sm font-medium text-gray-700 dark:text-dark-text mb-1">Password *</label>
                      <input
                        id="male-login-password"
                        type="password"
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={event => setLoginPassword(event.target.value)}
                        disabled={loggingIn}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>
                    <button type="submit" disabled={loggingIn} className="w-full px-4 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-700 disabled:bg-gray-300 flex items-center justify-center gap-2">
                      {loggingIn ? <><Loader2 size={16} className="animate-spin" /> Signing in…</> : <><Lock size={16} /> Sign in</>}
                    </button>
                  </form>
                  <div className="flex items-center justify-end">
                    <button type="button" onClick={() => { setShowLoginModal(false); setLoginError(''); }} disabled={loggingIn} className="text-sm text-gray-500 hover:text-primary">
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
              <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">
                {male.isOffspring ? 'Offspring' : 'Breeding male'}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-5">{displayName}</h1>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
                <span className="w-2 h-2 rounded-full bg-primary/80" />
                <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
              </div>

              {male.projects?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {male.projects.map(project => <ProjectBadge key={project} project={project} />)}
                </div>
              )}

              <div className="space-y-3 text-sm text-gray-700 dark:text-dark-text-secondary">
                {variety && <div className="flex items-start gap-3"><Palette size={17} className="text-primary shrink-0 mt-0.5" /><div><span className="font-semibold">Variety</span><p>{variety}</p></div></div>}
                {male.carrierTraits && <div className="flex items-start gap-3"><Layers size={17} className="text-primary shrink-0 mt-0.5" /><div><span className="font-semibold">Proven Carried Genes</span><p>{male.carrierTraits}</p></div></div>}
                {possibleCarrierValues.length > 0 && <div className="flex items-start gap-3"><Pipette size={17} className="text-primary shrink-0 mt-0.5" /><div><span className="font-semibold">Possible Carried Genes</span><p>{possibleCarrierValues.join(', ')}</p></div></div>}
                {male.geneticCode && <div className="flex items-start gap-3"><Dna size={17} className="text-primary shrink-0 mt-0.5" /><div><span className="font-semibold">Genetic Code</span><p>{male.geneticCode}</p></div></div>}
                {birthDate && <div className="flex items-center gap-3"><CalendarDays size={17} className="text-primary shrink-0" /><div><span className="font-semibold">Birthdate & Age</span><p>{birthDate}{!isDeadStatus(male.status) && age && ` ~ ${age}`}</p>{isDeadStatus(male.status) && <span className="text-primary text-xs">Deceased</span>}</div></div>}
                {breederName && <div className="flex items-start gap-3"><Sprout size={17} className="text-primary shrink-0 mt-0.5" /><div><span className="font-semibold">Bred By</span><p>{breederName}</p></div></div>}
                {ownerName && !isDeadStatus(male.status) && <div className="flex items-start gap-3"><House size={17} className="text-primary shrink-0 mt-0.5" /><div><span className="font-semibold">Owned By</span><p>{ownerName}</p></div></div>}
                {male.breederAssignedId && <div className="flex items-start gap-3"><ScanBarcode size={17} className="text-primary shrink-0 mt-0.5" /><div><span className="font-semibold">Identification</span><p>{male.breederAssignedId}</p></div></div>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-10 mb-7">
            <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
            <span className="w-2 h-2 rounded-full bg-primary/80" />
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

              <button
  type="button"
  onClick={() => window.open(`https://www.crittertrack.net/animal/${male.id_public}`, '_blank', 'noopener,noreferrer')}
  className="mt-4 px-3 py-1.5 rounded-md bg-accent text-black hover:bg-primary/90 text-sm font-medium transition-colors"
>
  See full profile
</button>
            </ProfileSection>

            <ProfileSection icon={Heart} title={`About ${displayName}`}>
              {male.about ? <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed whitespace-pre-line">{male.about}</p> : <EmptyMessage>No introduction has been added for this animal yet.</EmptyMessage>}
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
                  <InfoCard label="Behavioral Temperament" value={male.behavioralTemperament} />
                  <InfoCard label="Handling" value={male.handling} />
                  <InfoCard label="Activity Level" value={male.activity} />
                  <InfoCard label="Confidence" value={male.confidence} />
                </div>
              ) : <EmptyMessage>No temperament or behaviour information has been recorded yet.</EmptyMessage>}
            </ProfileSection>
          </div>

          {male.offspring?.length > 0 && (
            <div className="mt-10 border-t border-gray-200 dark:border-dark-border pt-7 overflow-x-auto">
              <div className="flex items-center justify-between mb-5">
                <SectionHeading icon={PawPrint}>{displayName}'s offspring</SectionHeading>
                <span className="text-xs text-gray-500 dark:text-dark-text-secondary">{male.offspring.length} animals</span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-3">
                {male.offspring.map(offspring => (
                  <button key={offspring.id_public || offspring._id} type="button" onClick={() => {
                    if (offspring.id_public) navigate(`/animal/${offspring.id_public}`);
                  }} disabled={!offspring.id_public} className="flex-shrink-0 w-32 text-left group disabled:cursor-default">
                    <AnimalImage image={getAnimalImages(offspring)[0]} name={formatAnimalDisplayName(offspring)} className="w-full aspect-square rounded-lg group-hover:opacity-80 transition-opacity" />
                    <p className="font-semibold text-sm text-gray-800 dark:text-dark-text mt-2 group-hover:text-primary transition-colors">{formatAnimalDisplayName(offspring)}</p>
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
