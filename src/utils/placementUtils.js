import i18n from '../i18n';

// Canonical sale placement type values.
// These mirror the backend `salePlacementType` enum in crittertrack-pedigree/database/models.js.
// Changing a value here requires a matching update to that backend enum and all places that render it.
export const SALE_PLACEMENT_TYPES = ['pet', 'breeder', 'petBreeder'];

// Map each stored value to its i18n key for a human-readable display label.
const SALE_PLACEMENT_TYPE_KEYS = {
    pet: 'marketplace.pet',
    breeder: 'marketplace.breeder',
    petBreeder: 'marketplace.petBreeder',
};

/** Human-readable label for a stored salePlacementType value (e.g. 'pet' -> 'Pet only'). */
export const getSalePlacementTypeLabel = (value) => {
    if (!value) return null;
    return i18n.t(SALE_PLACEMENT_TYPE_KEYS[value] || 'marketplace.allPlacementTypes', { defaultValue: String(value) });
};
