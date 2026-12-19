// Detect which website this request targets based on hostname.
// - www.crittertrack.net            → CritterTrack (the registry / database app)
// - mouserymorningstar.crittertrack.net → Mousery Morningstar (independent public site)
//
export const IS_CRITTERTRACK_HOSTNAME = 'www.crittertrack.net';
export const IS_MORNINGSTAR_HOSTNAME = 'mouserymorningstar.crittertrack.net';

/**
 * Returns true if the current location is the Morningstar subdomain.
 * Handles hostname variations (with/without www., different protocols).
 */
export function isMorningstar() {
  const hostname = window.location.hostname;
  // Check exact match first
  if (hostname === IS_MORNINGSTAR_HOSTNAME) return true;
  // Handle www.mouserymorningstar.crittertrack.net
  if (hostname === 'www.' + IS_MORNINGSTAR_HOSTNAME) return true;
  // Handle case where hostname might have different case
  if (hostname.toLowerCase() === IS_MORNINGSTAR_HOSTNAME.toLowerCase()) return true;
  if (hostname.toLowerCase() === ('www.' + IS_MORNINGSTAR_HOSTNAME).toLowerCase()) return true;
  return false;
}

/**
 * Returns true if the current location is the CritterTrack main domain.
 * Handles hostname variations (with/without www., different protocols).
 */
export function isCrittertrack() {
  const hostname = window.location.hostname;
  // Check exact match first
  if (hostname === IS_CRITTERTRACK_HOSTNAME) return true;
  // Handle www.crittertrack.net
  if (hostname === 'www.' + IS_CRITTERTRACK_HOSTNAME) return true;
  // Handle case where hostname might have different case
  if (hostname.toLowerCase() === IS_CRITTERTRACK_HOSTNAME.toLowerCase()) return true;
  if (hostname.toLowerCase() === ('www.' + IS_CRITTERTRACK_HOSTNAME).toLowerCase()) return true;
  return false;
}