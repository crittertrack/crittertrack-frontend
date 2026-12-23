import apiClient from './apiClient';

// Matches CritterTrack user IDs such as CTU36, CTU41, CTU-1, etc.
const CTUID_PATTERN = /^CTU/i;

// Cache: CTUID -> resolved display name. Avoids re-fetching the same profile when
// the same supporter appears in both the ticker banner and the supporters page.
const ctuidNameCache = new Map();

/**
 * Returns true when the given value looks like a CritterTrack user ID (CTUID).
 */
export const isCTUID = (name) => CTUID_PATTERN.test(String(name || ''));

/**
 * Look up the public profile for a CTUID and return the name to display.
 *
 * Prefers the public breeder name (respecting the showBreederName privacy flag),
 * falls back to the personal name (respecting showPersonalName), then to the CTUID
 * itself. Results are cached so repeated lookups of the same CTUID are free.
 */
export const resolveCtuidDisplayName = async (ctuid) => {
  if (!ctuid) return ctuid;
  if (ctuidNameCache.has(ctuid)) return ctuidNameCache.get(ctuid);

  let resolved = ctuid;
  try {
    const response = await apiClient.get(`/public/profile/${ctuid}`);
    const profile = response.data || {};
    if (profile.showBreederName && profile.breederName) {
      resolved = profile.breederName;
    } else if (profile.showPersonalName && profile.personalName) {
      resolved = profile.personalName;
    } else {
      resolved = ctuid;
    }
  } catch (err) {
    console.warn(`[supporterUtils] Could not resolve breeder name for CTUID "${ctuid}":`, err);
  }

  ctuidNameCache.set(ctuid, resolved);
  return resolved;
};

/**
 * Resolve the display name for a single Ko-fi supporter.
 *
 * - Non-CTUID names are shown as-is (preferring breederName when present).
 * - CTUID names that already carry a breederName use it.
 * - CTUID names without a breederName are resolved via the public profile.
 */
export const resolveSupporterDisplayName = async (supporter) => {
  const name = supporter.name || '';
  if (!isCTUID(name)) {
    return supporter.breederName || name;
  }
  if (supporter.breederName) {
    return supporter.breederName;
  }
  return resolveCtuidDisplayName(name);
};

/**
 * Resolve display names for an entire supporters list in parallel.
 * Returns an array aligned with the input order. Individual lookup failures fall
 * back to the supporter's breederName/name so one bad profile never breaks the list.
 */
export const resolveSupporterNames = async (supporters) => {
  const results = await Promise.allSettled(
    supporters.map((s) => resolveSupporterDisplayName(s))
  );
  return results.map((result, index) => {
    if (result.status === 'fulfilled') return result.value;
    const s = supporters[index] || {};
    return s.breederName || s.name || '';
  });
};
