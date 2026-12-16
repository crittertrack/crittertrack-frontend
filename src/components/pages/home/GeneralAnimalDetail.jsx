import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';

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
    return image.url || image.imageUrl || image.photoUrl || image.src || null;
  }
  return null;
}

function calculateAge(birthDate) {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (isNaN(birth.getTime())) return null;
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
  if (days > 0 || parts.length === 0) parts.push(`${days} day${days === 1 ? '' : 's'}`);
  return parts.join(', ');
}

export default function GeneralAnimalDetail() {
  const { id_public } = useParams();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadAnimal = async () => {
      setLoading(true);
      try {
        const result = await breedingAnimalsApi.fetchAnimalAllFields(id_public);
        if (!cancelled) setAnimal(result || null);
      } catch (err) {
        console.error('[GeneralAnimalDetail] Error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAnimal();

    return () => { cancelled = true; };
  }, [id_public]);

  if (loading) return <div>Loading...</div>;
  if (!animal) return <div>Animal not found</div>;

  const displayName = formatAnimalDisplayName(animal);
  const variety = getVariety(animal);
  const birthDate = animal.birthDate || animal.dateOfBirth;
  const age = calculateAge(birthDate);
  const gender = animal.gender ?? animal.sex;

  const animalImages = [
    animal.imageUrl,
    animal.photoUrl,
    ...(Array.isArray(animal.extraImages) ? animal.extraImages : []),
  ]
    .map(getImageUrl)
    .filter(Boolean);

  return (
    <div className="p-4">
      <button onClick={() => window.history.back()} className="mb-2">
        <ArrowLeft size={16} /> Back
      </button>
      <h1>{displayName}</h1>
      <p>Gender: {gender}</p>
      <p>Variety: {variety || 'N/A'}</p>
      <p>Birthdate: {birthDate || 'Not recorded'}</p>
      <p>Age: {age || 'Calculating...'}</p>
      <p>ID: {id_public}</p>
    </div>
  );
}