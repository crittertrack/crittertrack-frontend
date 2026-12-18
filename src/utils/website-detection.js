// Detect which website this request targets based on hostname.
// - www.crittertrack.net            → CritterTrack (the registry / database app)
// - mouserymorningstar.crittertrack.net → Mousery Morningstar (independent public site)
//
export const IS_CRITTERTRACK_HOSTNAME = 'www.crittertrack.net';
export const IS_MORNINGSTAR_HOSTNAME = 'mouserymorningstar.crittertrack.net';

/**
 * Returns true if the current location is the Morningstar subdomain.
 */
export function isMorningstar() {
  return window.location.hostname === IS_MORNINGSTAR_HOSTNAME;
}

/**
 * Returns true if the current location is the CritterTrack main domain.
 */
export function isCrittertrack() {
  return window.location.hostname === IS_CRITTERTRACK_HOSTNAME;
}