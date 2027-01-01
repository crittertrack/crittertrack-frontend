const day = (date) => (date ? new Date(date).toISOString().slice(0, 10) : null);
const counted = (litter) => (litter.maleCount || 0) + (litter.femaleCount || 0) + (litter.unknownCount || 0);
const born = (litter) => litter.litterSizeBorn || litter.numberBorn || counted(litter);

/**
 * Babies of one litter often live with several members, who each keep their own record of it. For the page
 * of a parent that is still one litter: records of different members with the same parents and birth date
 * become one. The viewer's own record leads, otherwise the one with the most babies.
 * `recordIds` holds the numbers of all records.
 */
export const mergeLitters = (litters, viewerId) => {
    const groups = new Map();
    for (const litter of litters || []) {
        const complete = litter.sireId_public && litter.damId_public && litter.birthDate && litter.creatorId;
        const key = complete ? [litter.sireId_public, litter.damId_public, day(litter.birthDate)].join('|') : litter;
        const group = groups.get(key) || [];
        // Two records of one member are two litters to that member.
        const separate = group.some((other) => String(other.creatorId) === String(litter.creatorId));
        groups.set(separate ? litter : key, separate ? [litter] : [...group, litter]);
    }
    return [...groups.values()].map((group) => {
        const babies = (litter) => (litter.offspringIds_public || []).length;
        const isMine = (litter) => !!viewerId && String(litter.creatorId) === String(viewerId);
        const [main, ...others] = [...group].sort((a, b) => isMine(b) - isMine(a) || babies(b) - babies(a));
        const offspringIds = [...new Set(group.flatMap((litter) => litter.offspringIds_public || []))];
        const merged = { ...main, recordIds: [main, ...others].map((litter) => litter.litter_id_public).filter(Boolean), offspringIds_public: offspringIds };
        if (others.length) {
            // Everybody counted only their own babies: add up. Otherwise somebody counted the whole litter.
            const ownOnly = group.every((litter) => counted(litter) <= babies(litter)) && offspringIds.length === group.reduce((sum, litter) => sum + babies(litter), 0);
            const fullest = group.reduce((best, litter) => (counted(litter) > counted(best) ? litter : best));
            for (const field of ['maleCount', 'femaleCount', 'unknownCount']) {
                merged[field] = ownOnly ? group.reduce((sum, litter) => sum + (litter[field] || 0), 0) : fullest[field];
            }
        }
        const size = Math.max(...group.map(born), others.length ? offspringIds.length : 0, counted(merged));
        if (size) merged.litterSizeBorn = size;
        return merged;
    });
};
