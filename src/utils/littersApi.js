// Litter Public API
// Provides litter data from the database directly, without auth guard.
// Mirrors the pattern of breedingAnimalsApi.js for consistency.

import apiClient from './apiClient';
import axios from 'axios';
import { API_BASE_URL } from './apiConfig';

// Fixed breeder identity (CTU2)
export const FIXED_CREATOR_ID = 'CTU2';

// Normalize API responses into an array.
const unwrapList = (payload) => {
  if (Array.isArray(payload)) return payload;

  if (!payload || typeof payload !== 'object') return [];

  if (Array.isArray(payload.litters)) return payload.litters;
  if (Array.isArray(payload.results)) return payload.results;
  if (Array.isArray(payload.data)) return payload.data;

  if (payload.litter && typeof payload.litter === 'object') {
    return unwrapList(payload.litter);
  }

  if (payload.data && typeof payload.data === 'object') {
    return unwrapList(payload.data);
  }

  return [payload];
};

// **NEW**: Fetch public litters from the database without authentication (paginated).
// Uses raw axios (NOT apiClient) to avoid adding auth headers.
// The backend route is at /api/public/litters/public-all (mounted under /api/public in index.js)
// Supports pagination via ?page=N&limit=M (default limit=500, max 500).
export const fetchAllLittersPublic = async ({ page = 1, limit = 500 } = {}) => {
  const res = await axios.get(
    `${API_BASE_URL}/public/litters/public-all?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`
  );
  return unwrapList(res.data);
};

// Fetch all public litters filtered by creator ID (defaults to CTU2).
// This endpoint calls /public/litters/${creatorId} and returns only litters
// where the creatorId_public matches the given ID.
export const fetchPublicLitters = async (creatorId = FIXED_CREATOR_ID) => {
  const res = await apiClient.get(
    `/public/litters/${encodeURIComponent(creatorId)}`
  );

  return unwrapList(res.data);
};

export default {
  FIXED_CREATOR_ID,
  fetchAllLittersPublic,
  fetchPublicLitters,
};