import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, PawPrint, Loader2, Save } from 'lucide-react';

import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi, {
  FIXED_CREATOR_ID,
} from '../../../utils/breedingAnimalsApi';
import apiClient from '../../../utils/apiClient';

const GENDER_OPTIONS = ['All', 'Male', 'Female'];
const PROJECT_OPTIONS = ['Merle', 'Red & Rosette'];

const HANDLING_OPTIONS = [
  '',
  'Easy to handle',
  'Requires patience',
  'Needs gloves',
  'Not for beginners',
  'Very interactive',
];

const ACTIVITY_OPTIONS = [
  '',
  'High activity',
  'Moderate activity',
  'Low activity',
  'Very playful',
  'Calm and relaxed',
];

const CONFIDENCE_OPTIONS = [
  '',
  'Very confident',
  'Somewhat confident',
  'Average',
  'Somewhat timid',
  'Very timid',
];

const EMPTY_FORM = {
  about: '',
  behavioralTemperament: '',
  handling: '',
  activity: '',
  confidence: '',
  projects: [],
};

function AnimalImage({ animal }) {
  const imageUrl = animal?.imageUrl || animal?.photoUrl;

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={formatAnimalDisplayName(animal)}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center bg-page-bg text-primary">
      <PawPrint size={32} />
    </div>
  );
}

function FormSelect({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1">{label}</span>

      <select
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option || 'Not specified'}
          </option>
        ))}
      </select>
    </label>
  );
}

// Get the unique CritterTrack user ID from the authenticated profile.
function getProfileUserId(profile) {
  const possibleIds = [
    profile?.id_public,
    profile?.userId,
    profile?.id,
    profile?.creatorId,
  ];

  for (const value of possibleIds) {
    if (value !== null && value !== undefined) {
      const normalized = String(value).trim().toUpperCase();

      if (normalized.startsWith('CTU')) {
        return normalized;
      }
    }
  }

  return '';
}

export default function MorningstarBreedingAdmin({
  authToken,
  userProfile,
}) {
  const { animalId } = useParams();
  const navigate = useNavigate();

  const [animals, setAnimals] = useState([]);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [selectedGender, setSelectedGender] = useState('All');

  const [formData, setFormData] = useState(EMPTY_FORM);

  const [loadingAnimals, setLoadingAnimals] = useState(true);
  const [loadingAnimal, setLoadingAnimal] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // USER VALIDATION
  // The profile is loaded asynchronously by useAppAuth.
  const profileUserId = getProfileUserId(userProfile);

  const expectedUserId = String(
    FIXED_CREATOR_ID || 'CTU2'
  ).trim().toUpperCase();

  const isCTU2Breeder =
    Boolean(profileUserId) &&
    profileUserId === expectedUserId;

  const isCheckingUser = Boolean(authToken) && !userProfile;

  // Load public breeding animals only after access has been validated.
  // Only Fancy Mouse animals with Breeder status are included.
  useEffect(() => {
    let cancelled = false;

    const loadAnimals = async () => {
      setLoadingAnimals(true);
      setError('');

      try {
        const result =
          await breedingAnimalsApi.fetchPublicBreedingAnimals(
            FIXED_CREATOR_ID
          );

        if (!cancelled) {
          const filteredAnimals = (
            Array.isArray(result) ? result : []
          ).filter((animal) => {
            const species = String(animal.species || '')
              .trim()
              .toLowerCase();

            const status = String(animal.status || '')
              .trim()
              .toLowerCase();

            return (
              species === 'fancy mouse' &&
              status === 'breeder'
            );
          });

          setAnimals(filteredAnimals);
        }
      } catch (err) {
        console.error('Error loading Morningstar animals:', err);

        if (!cancelled) {
          setError('Could not load the breeding animals.');
        }
      } finally {
        if (!cancelled) {
          setLoadingAnimals(false);
        }
      }
    };

    if (authToken && userProfile && isCTU2Breeder) {
      loadAnimals();
    } else {
      setLoadingAnimals(false);
    }

    return () => {
      cancelled = true;
    };
  }, [authToken, userProfile, isCTU2Breeder]);

  // Load an individual animal when an animal ID is present in the URL.
  useEffect(() => {
    if (
      !animalId ||
      !authToken ||
      !userProfile ||
      !isCTU2Breeder
    ) {
      setSelectedAnimal(null);
      setLoadingAnimal(false);
      return;
    }

    let cancelled = false;

    const loadAnimal = async () => {
      setLoadingAnimal(true);
      setError('');

      try {
        const animal =
          await breedingAnimalsApi.fetchPublicAnimalById(animalId);

        if (!cancelled) {
          if (animal) {
            setSelectedAnimal(animal);
          } else {
            setError('Animal could not be found.');
            setSelectedAnimal(null);
          }
        }
      } catch (err) {
        console.error('Error loading animal:', err);

        if (!cancelled) {
          setError('Could not load this animal.');
          setSelectedAnimal(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingAnimal(false);
        }
      }
    };

    loadAnimal();

    return () => {
      cancelled = true;
    };
  }, [animalId, authToken, userProfile, isCTU2Breeder]);

  // Populate the form directly from the original animal record.
  useEffect(() => {
    if (!selectedAnimal) {
      setFormData({ ...EMPTY_FORM });
      return;
    }

    setFormData({
      about: selectedAnimal.about || '',
      behavioralTemperament:
        selectedAnimal.behavioralTemperament || '',
      handling: selectedAnimal.handling || '',
      activity: selectedAnimal.activity || '',
      confidence: selectedAnimal.confidence || '',
      projects: Array.isArray(selectedAnimal.projects)
        ? selectedAnimal.projects
        : [],
    });

    setNotice('');
  }, [selectedAnimal]);

  // Filter animals by gender.
  const filteredAnimals = useMemo(() => {
    return animals.filter((animal) => {
      const gender = String(
        animal.gender ?? animal.sex ?? ''
      ).trim().toLowerCase();

      return (
        selectedGender === 'All' ||
        gender === selectedGender.toLowerCase()
      );
    });
  }, [animals, selectedGender]);

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setNotice('');
  };

  const toggleProject = (project) => {
    setFormData((previous) => {
      const projects = previous.projects.includes(project)
        ? previous.projects.filter((item) => item !== project)
        : [...previous.projects, project];

      return {
        ...previous,
        projects,
      };
    });

    setNotice('');
  };

  const handleSave = async () => {
    if (!selectedAnimal?.id_public) return;

    setIsSaving(true);

    try {
      await apiClient.put(
        `/animals/${selectedAnimal.id_public}`,
        formData
      );

      setNotice(
        'Changes saved successfully! The animal information has been updated in the database.'
      );

      navigate('/');
    } catch (saveError) {
      console.error('Error saving animal:', saveError);

      setNotice(
        'Error saving changes: ' +
          (
            saveError.response?.data?.message ||
            'Failed to save animal information'
          )
      );
    } finally {
      setIsSaving(false);
    }
  };

  const hasCompleteProfile = Boolean(
    formData.about &&
    formData.behavioralTemperament &&
    formData.handling &&
    formData.activity &&
    formData.confidence
  );

  // All hooks are above this point.
  // This prevents conditional hook execution when authentication changes.

  if (!authToken) {
    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="rounded-xl bg-white border border-red-200 p-8 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">
            Access Denied
          </h2>

          <p className="text-gray-700 mb-2">
            This login only applies for Mousery Morningstar.
          </p>

          <p className="text-gray-500 text-sm">
            You must be logged in as the CTU2 breeder to access this form.
          </p>
        </div>
      </div>
    );
  }

  if (isCheckingUser) {
    return (
      <div className="flex items-center justify-center min-h-[300px] gap-3">
        <Loader2 className="animate-spin text-primary" size={24} />
        <span>Checking account access...</span>
      </div>
    );
  }

  if (!isCTU2Breeder) {
    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="rounded-xl bg-white border border-red-200 p-8 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">
            Access Denied
          </h2>

          <p className="text-gray-700 mb-2">
            This login only applies for Mousery Morningstar.
          </p>

          <p className="text-gray-500 text-sm">
            This breeding admin form is only for the CTU2 breeder.
          </p>
        </div>
      </div>
    );
  }

  if (loadingAnimals || loadingAnimal) {
    return (
      <div className="flex items-center justify-center min-h-[300px] gap-3">
        <Loader2 className="animate-spin text-primary" size={24} />
        <span>Loading animals...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>

        <NavLink
          to="/"
          className="inline-flex items-center gap-2 mt-4 text-sm text-primary hover:underline"
        >
          <ArrowLeft size={16} />
          Back to home
        </NavLink>
      </div>
    );
  }

  // ANIMAL SELECTION
  if (!animalId && !selectedAnimal) {
    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="mb-6">
          <NavLink
            to="/"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline mb-4"
          >
            <ArrowLeft size={16} />
            Back to home
          </NavLink>

          <h1 className="text-2xl font-bold">
            Morningstar breeding animals
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Select an animal to edit its Morningstar information.
          </p>
        </div>

        {/* Gender filters only */}
        <div className="flex flex-wrap gap-2 mb-5">
          {GENDER_OPTIONS.map((gender) => (
            <button
              key={gender}
              type="button"
              onClick={() => setSelectedGender(gender)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                selectedGender === gender
                  ? 'bg-primary text-white'
                  : 'bg-white border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {gender}
            </button>
          ))}
        </div>

        {filteredAnimals.length === 0 ? (
          <div className="rounded-xl bg-white border border-gray-200 p-8 text-center">
            <PawPrint
              className="mx-auto mb-3 text-gray-400"
              size={32}
            />

            <p className="text-gray-500">
              No animals found in this selection.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredAnimals.map((animal) => (
              <button
                key={animal.id_public}
                type="button"
                onClick={() => setSelectedAnimal(animal)}
                className="text-left bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition"
              >
                <div className="aspect-square bg-gray-50">
                  <AnimalImage animal={animal} />
                </div>

                <div className="p-3">
                  <p className="font-semibold text-sm">
                    {formatAnimalDisplayName(animal)}
                  </p>

                  {animal.projects?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {animal.projects.map((project) => (
                        <span
                          key={project}
                          className="text-xs bg-page-bg rounded-full px-2 py-1"
                        >
                          {project}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // INDIVIDUAL ANIMAL FORM
  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <button
        type="button"
        onClick={() => {
          setSelectedAnimal(null);
          setNotice('');

          if (animalId) {
            navigate('/');
          }
        }}
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline mb-5"
      >
        <ArrowLeft size={16} />
        Back to animals
      </button>

      <div className="flex flex-col sm:flex-row gap-5 items-start mb-8">
        <div className="w-28 h-28 rounded-xl overflow-hidden bg-gray-50 shrink-0">
          <AnimalImage animal={selectedAnimal} />
        </div>

        <div>
          <h1 className="text-2xl font-bold">
            {formatAnimalDisplayName(selectedAnimal)}
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Morningstar animal information
          </p>

          {selectedAnimal.id_public && (
            <p className="text-xs text-gray-400 mt-1">
              ID: {selectedAnimal.id_public}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold mb-4">
            About
          </h2>

          <textarea
            value={formData.about || ''}
            onChange={(event) =>
              updateField('about', event.target.value)
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-y min-h-24"
            rows={3}
            placeholder="Enter about this animal..."
          />
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold mb-4">
            Behaviour and personality
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect
              label="Behavioral Temperament"
              value={formData.behavioralTemperament}
              options={[
                '',
                'Friendly',
                'Shy',
                'Curious',
                'Bold',
                'Gentle',
                'Assertive',
                'Timid',
                'Dominant',
                'Submissive',
                'Playful',
                'Calm',
              ]}
              onChange={(value) =>
                updateField('behavioralTemperament', value)
              }
            />

            <FormSelect
              label="Handling"
              value={formData.handling}
              options={HANDLING_OPTIONS}
              onChange={(value) =>
                updateField('handling', value)
              }
            />

            <FormSelect
              label="Activity level"
              value={formData.activity}
              options={ACTIVITY_OPTIONS}
              onChange={(value) =>
                updateField('activity', value)
              }
            />

            <FormSelect
              label="Confidence"
              value={formData.confidence}
              options={CONFIDENCE_OPTIONS}
              onChange={(value) =>
                updateField('confidence', value)
              }
            />
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold mb-2">
            Projects
          </h2>

          <p className="text-sm text-gray-500 mb-4">
            Assign this animal to one or more breeding projects.
          </p>

          <div className="flex flex-wrap gap-3">
            {PROJECT_OPTIONS.map((project) => (
              <label
                key={project}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-3 cursor-pointer hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={formData.projects.includes(project)}
                  onChange={() => toggleProject(project)}
                  className="accent-primary"
                />

                <span className="text-sm font-medium">
                  {project}
                </span>
              </label>
            ))}
          </div>
        </section>

        {notice && (
          <p className="text-sm text-gray-600" role="status">
            {notice}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={!hasCompleteProfile || isSaving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-white font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <Save size={18} />
            )}

            {isSaving ? 'Saving' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}