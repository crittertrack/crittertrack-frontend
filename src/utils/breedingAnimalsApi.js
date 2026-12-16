
// Breeding Animals Public API
// Provides animal data from the database directly, without auth guard.

import apiClient from './apiClient';

// Fixed breeder identity
export const FIXED_CREATOR_ID = 'CTU2';

// Normalize API responses into an array.
const unwrapList = (payload) => {
  if (Array.isArray(payload)) return payload;

  if (!payload || typeof payload !== 'object') return [];

  if (Array.isArray(payload.animals)) return payload.animals;
  if (Array.isArray(payload.results)) return payload.results;
  if (Array.isArray(payload.data)) return payload.data;

  if (payload.animal && typeof payload.animal === 'object') {
    return unwrapList(payload.animal);
  }

  if (payload.data && typeof payload.data === 'object') {
    return unwrapList(payload.data);
  }

  if (payload.result && typeof payload.result === 'object') {
    return unwrapList(payload.result);
  }

  return [payload];
};

// Fetch all public breeding animals.
export const fetchPublicBreedingAnimals = async (
  creatorId = FIXED_CREATOR_ID
) => {
  const res = await apiClient.get(
    `/public/animals/${encodeURIComponent(creatorId)}`
  );

  return unwrapList(res.data);
};

// Fetch one animal by public ID.
export const fetchPublicAnimalById = async (idPublic) => {
  if (!idPublic) return null;

  const res = await apiClient.get(
    `/public/global/animals?id_public=${encodeURIComponent(idPublic)}`
  );

  const animals = unwrapList(res.data);

  return animals[0] || null;
};

export default {
  FIXED_CREATOR_ID,
  fetchPublicBreedingAnimals,
  fetchPublicAnimalById,
};
