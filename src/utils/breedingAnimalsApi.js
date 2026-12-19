
// Breeding Animals Public API
// Provides animal data from the database directly, without auth guard.

import apiClient from './apiClient';
import axios from 'axios';
import { API_BASE_URL } from './apiConfig';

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

// Fetch one animal by public ID (public endpoint - returns public fields only).
export const fetchPublicAnimalById = async (idPublic) => {
  if (!idPublic) return null;

  const res = await apiClient.get(
    `/public/global/animals?id_public=${encodeURIComponent(idPublic)}`
  );

  const animals = unwrapList(res.data);

  return animals[0] || null;
};

// Fetch one animal by public ID with all fields available from the main animal endpoint.
// This uses the standard /animals/${idPublic} endpoint which the server may return
// additional fields compared to the public/global endpoint. Requests without an auth
// token will be served as anonymous access; the server determines which fields are visible.
export const fetchAnimalAllFields = async (idPublic) => {
  if (!idPublic) return null;

  const res = await apiClient.get(`/animals/${encodeURIComponent(idPublic)}`);

  const animals = unwrapList(res.data);

  return animals[0] || null;
};

// **NEW**: Fetch public breeding animals (paginated).
// This endpoint is specifically for breeding galleries (breeding males, breeding females,
// offspring, and litters) that need to display data publicly without requiring user login.
// Uses raw axios (NOT apiClient) to avoid adding auth headers.
// The backend route is at /api/public/animals/public-all (mounted under /api/public in index.js)
// Supports pagination via ?page=N&limit=M (default limit=500, max 500).
export const fetchAllAnimalsPublic = async ({ page = 1, limit = 500 } = {}) => {
  const res = await axios.get(
    `${API_BASE_URL}/public/animals/public-all?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`
  );
  return unwrapList(res.data);
}
export default {
  FIXED_CREATOR_ID,
  fetchPublicBreedingAnimals,
  fetchPublicAnimalById,
  fetchAnimalAllFields,
  fetchAllAnimalsPublic,
};
