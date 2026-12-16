// Breeding Animals Public API
// Provides animal data from the database directly, without auth guard.
// Used by BreedingMales and BreedingFemales pages to display Mousery Morningstar's animals
// regardless of whether a user is logged in or not.

import { apiClient } from './apiClient';

// Fixed breeder identity — these galleries always show Mousery Morningstar's (CTU2) animals,
// independent of whoever is logged in.
export const FIXED_CREATOR_ID = 'CTU2';

/**
 * Fetches all animals from the public database endpoint for the fixed creator ID.
 * Works without authentication — suitable for public visitors and breeding galleries.
 *
 * @param creatorId The creator ID to fetch animals for (default: 'CTU2' for Mousery Morningstar)
 * @returns Promise resolving to array of animal objects
 */
export const fetchPublicBreedingAnimals = async (creatorId = FIXED_CREATOR_ID) => {
  const res = await apiClient.get(`/public/animals/${creatorId}`);

  if (!res.data) return [];

  return Array.isArray(res.data) ? res.data : [res.data];
};

/**
 * Fetches full animal details from the public global database by ID.
 * Works without authentication — suitable for public visitors viewing animal profiles.
 *
 * @param idPublic The public ID of the animal to fetch
 * @returns Promise resolving to animal object data
 */
export const fetchPublicAnimalById = async (idPublic) => {
  const res = await apiClient.get(`/public/global/animals?id_public=${idPublic}`);

  if (!res.data || !res.data[0]) return null;

  return res.data[0];
};

export default {
  FIXED_CREATOR_ID,
  fetchPublicBreedingAnimals,
  fetchPublicAnimalById,
};