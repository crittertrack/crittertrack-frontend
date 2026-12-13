import apiClient from './apiClient';
import i18n from '../i18n';

/**
 * Walks the user through resolving a 409 duplicate-litter response from POST /litters.
 * - Own record: offer to create a separate entry anyway, or cancel.
 * - Someone else's record for the same pairing: offer to adopt it into this user's own
 *   Litter Management (no duplicate created), fall back to creating a separate entry anyway,
 *   or cancel entirely.
 *
 * Returns { action: 'adopted' | 'create-anyway' | 'cancel', litter? }.
 */
export const resolveDuplicateLitter = async ({ duplicate, authToken, API_BASE_URL }) => {
    const ctl = duplicate.litter_id_public ? `CTL-${duplicate.litter_id_public}`.replace('CTL-CTL-', 'CTL-') : i18n.t('litterDuplicate.thisPairing');

    if (duplicate.isOwnRecord) {
        const createAnyway = window.confirm(
            i18n.t('litterDuplicate.ownExists', { ctl })
        );
        return { action: createAnyway ? 'create-anyway' : 'cancel' };
    }

    const ownerLabel = duplicate.creatorName || i18n.t('litterDuplicate.anotherUser');
    const adopt = window.confirm(
        i18n.t('litterDuplicate.adoptPrompt', { ctl, owner: ownerLabel })
    );
    if (adopt) {
        const resp = await apiClient.post(`/litters/${duplicate.litterId_backend}/adopt`, {});
        return { action: 'adopted', litter: resp.data.litter };
    }

    const createAnyway = window.confirm(i18n.t('litterDuplicate.createInstead'));
    return { action: createAnyway ? 'create-anyway' : 'cancel' };
};
