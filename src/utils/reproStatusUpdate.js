// The quick actions on the Reproduction page ("Born today", "Mark weaned", ...) change both the
// animal's status and the litter it belongs to. These helpers decide which part goes where.

// What the action changes on the animal itself. `birthDate` in the patch is the litter's: saving it
// on the animal would replace the mother's own date of birth.
export const animalPatchFor = ({ birthDate, ...animalPatch }) => animalPatch;

// What the action changes on the linked litter, or null when the litter stays as it is. Only the dam
// moves a litter along, because a sire can have several running at once.
export const litterPatchFor = (animal, patch) => {
    if (animal.gender === 'Male') return null;
    if (animal.isPlannedMating && patch.isInMating) return { isPlanned: false, matingDate: patch.matingDate };
    if (animal.isPlannedMating && patch.isPlannedMating === false) return { isPlanned: false };
    if (animal.isInMating && patch.isPregnant) return { pregnancyDate: patch.pregnancyDate };
    if (animal.isPregnant && patch.isNursing) return { birthDate: patch.birthDate };
    // A weaning date alone does not end nursing, so the confirmation has to go along with it.
    if (animal.isNursing && patch.weaningConfirmed) return { weaningDate: patch.weaningDate, weaningConfirmed: true };
    return null;
};
