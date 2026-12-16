import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';


// Helper functions
function getVariety(animal) {
  return [animal?.color, animal?.markings, animal?.coat].filter(Boolean).join(' ');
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
      return new Date(Number(year), Number(month) - 1, Number(day));
    }
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseBirthDate(value);
  if (!date) return null;
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

function calculateAge(birthDate) {
  const birth = parseBirthDate(birthDate);
  if (!birth || birth > new Date()) return null;
  
  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();
  
  if (days < 0) {
    months--;
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  
  const parts = [];
  if (years > 0) parts.push(`${years} year${years === 1 ? '' : 's'}`);
  if (months > 0) parts.push(`${months} month${months === 1 ? '' : 's'}`);
  if (days > 0 || parts.length === 0) parts.push(`${days} day${days === 1 ? '' : 's'}`);
  
  return parts.join(', ');
}

function hasValue(value) {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  return true;


// UI Components
function AnimalImage({ image, name, className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-page-bg dark:bg-dark-surface ${className}`}>
      {image ? (
        <img src={image} alt={name || 'Animal'} className="w-full h-full object-cover" />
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
  return (
    <div className="rounded-lg bg-gray-50 dark:bg-dark-surface p-4">
      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-1">{label}</p>
      <p className="text-sm font-medium text-gray-800 dark:text-dark-text whitespace-pre-line">{value}</p>
    </div>
  );
}

function EmptyMessage({ children = 'No information has been added yet.' }) {
  return <p className="text-sm text-gray-500 dark:text-dark-text-secondary italic py-2">{children}</p>;
}

function ProfileSection({ icon, title, children, className = '' }) {
  return (
    <section className={`rounded-2xl border-2 border-primary dark:border-primary/70 bg-white dark:bg-dark-card-bg shadow-sm p-5 sm:p-6 ${className}`}>
      <SectionHeading icon={icon}>{title}</SectionHeading>
      {children}


// Main Component
export default function BreedingFemaleDetail({ id_public: propIdPublic }) {
  const params = useParams();
  const id_public = propIdPublic || params.id_public;
  const navigate = useNavigate();
  
  const [male, setMale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(null);

  useEffect(() => {
    const loadAnimal = async () => {
      setLoading(true);
      try {
        const detail = await breedingAnimalsApi.fetchAnimalAllFields(id_public);
        if (!detail) {
          setMale(null);
          setLoading(false);
          return;
        }

        const [mother, father] = await Promise.all([
          detail.damId_public ? breedingAnimalsApi.fetchAnimalAllFields(detail.damId_public).catch(() => null) : null,
          detail.sireId_public ? breedingAnimalsApi.fetchAnimalAllFields(detail.sireId_public).catch(() => null) : null,
        ]);

        const profile = { ...detail, parents: { mother, father } };
        setMale(profile);
        
        const photos = getAnimalImages(profile);
        setActivePhoto(photos[0] || null);
      } catch (err) {
        console.error('[BreedingFemaleDetail] Error:', err);
        setMale(null);
      } finally {
        setLoading(false);
      }
    };

    if (id_public) {
      loadAnimal();
    }
  }, [id_public]);

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-10 pb-8">
        <div className="max-w-4xl mx-auto text-center py-16">
          <PawPrint size={32} className="mx-auto text-primary mb-3" />
          <p className="text-gray-600 dark:text-dark-text-secondary">Loading animal profile...</p>
        </div>
      </div>
    );
  }

  if (!male) {
    return (
      <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-10 pb-8">
        <div className="max-w-4xl mx-auto text-center py-16">
          <p className="text-gray-600 dark:text-dark-text-secondary">Animal not found</p>
          <button onClick={() => navigate('/morningstar/breeding-females')} className="mt-4 text-primary hover:underline">
            Back to Breeding females
          </button>
        </div>
      </div>
    );
  }

  const displayName = formatAnimalDisplayName(male);
  const variety = getVariety(male);
  const photos = getAnimalImages(male);
  const birthDate = formatDate(male.birthDate);
  const age = calculateAge(male.birthDate);
  const mother = male.parents?.mother;
  const father = male.parents?.father;

  const hasHealthInformation = hasAnyValue([
    male.healthStatus,
    male.healthClearances,
    male.geneticTestResults,
    male.cardiacClearance,
    male.chronicConditions,
    male.healthMonitoringNotes,


  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-4 sm:px-6 pt-1 pb-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">

          <button
            onClick={() => navigate('/morningstar/breeding-females')}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors mb-7"
          >
            <ArrowLeft size={16} />
            Back to Breeding females
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-start">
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
                        activePhoto === photo ? 'border-primary' : 'border-transparent'
                      }`}
                    >
                      <img src={photo} alt={`${displayName} ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">Breeding female</p>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-5">{displayName}</h1>

              <div className="flex items-center gap-3 mb-5">
                <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
                <span className="w-2 h-2 rounded-full bg-primary/80" />
                <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
              </div>

              {male.projects?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {male.projects.map((project) => (
                    <ProjectBadge key={project} project={project} />
                  ))}
                </div>
              )}

              <div className="space-y-3 text-sm text-gray-700 dark:text-dark-text-secondary">
                {variety && (
                  <div className="flex items-start gap-3">
                    <PawPrint size={17} className="text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Variety</span>
                      <p>{variety}</p>
                    </div>
                  </div>
                )}

                {male.carrierTraits && (
                  <div className="flex items-start gap-3">
                    <Dna size={17} className="text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Carried genes</span>
                      <p>{male.carrierTraits}</p>
                    </div>
                  </div>
                )}

                {birthDate && (
                  <div className="flex items-center gap-3">
                    <CalendarDays size={17} className="text-primary shrink-0" />
                    <div>
                      <span className="font-semibold">Birthdate & Age</span>
                      <p>{birthDate} {age && ` ~ ${age}`}</p>
                    </div>
                  </div>
                )}

                {male.geneticCode && (
                  <div className="flex items-start gap-3">
                    <Dna size={17} className="text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Genetic Code</span>
                      <p>{male.geneticCode}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-10 mb-7">
            <div className="h-1 flex-1 rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
            <span className="w-2 h-2 rounded-full bg-primary/80" />
            <div className="h-1 flex-1 rounded-full bg-gradient-to-l from-primary/90 via-primary/60 to-transparent" />
          </div>



          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ProfileSection icon={Users} title="Family & pedigree">
              {mother || father ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {mother && (
                    <button
                      type="button"
                      onClick={() => navigate(`/morningstar/animal/female/${mother.id_public}`)}
                      className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-primary transition-all"
                    >
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">Mother</p>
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
                  )}

                  {father && (
                    <button
                      type="button"
                      onClick={() => navigate(`/morningstar/animal/male/${father.id_public}`)}
                      className="text-left rounded-lg bg-gray-50 dark:bg-dark-surface p-4 hover:ring-1 hover:ring-primary transition-all"
                    >
                      <p className="text-xs text-gray-500 dark:text-dark-text-secondary mb-2">Father</p>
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
                  )}
                </div>
              ) : (
                <EmptyMessage>No parent or pedigree information has been recorded yet.</EmptyMessage>
              )}
              <p className="text-xs text-gray-500 dark:text-dark-text-secondary mt-4">
                Parent information is retrieved from the recorded CritterTrack parent relationships.
              </p>
            </ProfileSection>

            <ProfileSection icon={Heart} title={`About ${displayName}`}>
              {male.about ? (
                <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed whitespace-pre-line">
                  {male.about}
                </p>
              ) : (
                <EmptyMessage>No introduction has been added for this animal yet.</EmptyMessage>
              )}
            </ProfileSection>

            <ProfileSection icon={Baby} title="Breeding information">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoCard
                  label="Breeding status"
                  value={Number(male.offspringCount || 0) > 0 ? "Proven" : "Not yet proven"}
                />
                <InfoCard label="Amount of litters" value={male.litterCount ?? 0} />
                <InfoCard label="Amount of offspring" value={male.offspringCount ?? 0} />
              </div>
            </ProfileSection>

            <ProfileSection icon={ShieldCheck} title="Health information">
              {hasHealthInformation ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InfoCard label="Health status" value={male.healthStatus} />
                  <InfoCard label="Health clearances" value={male.healthClearances} />
                  <InfoCard label="Genetic test results" value={male.geneticTestResults} />
                  <InfoCard label="Cardiac clearance" value={male.cardiacClearance} />
                  <InfoCard label="Chronic conditions" value={male.chronicConditions} />
                  {hasValue(male.healthMonitoringNotes) && (
                    <div className="sm:col-span-2">
                      <InfoCard label="Health monitoring notes" value={male.healthMonitoringNotes} />
                    </div>
                  )}
                </div>
              ) : (
                <EmptyMessage>No health information has been recorded yet.</EmptyMessage>
              )}
            </ProfileSection>
          </div>

        </div>
      </div>
    </div>
  );
}

  ]);

    </section>
  );
}

}

function hasAnyValue(values) {
  return values.some(hasValue);
}


