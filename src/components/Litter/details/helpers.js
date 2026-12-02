
 // Pure calculations for the litter details page. No React, no network.

const isNum = (v) =>
    v !== null && v !== undefined && v !== '' && !isNaN(Number(v));

const numOrNull = (v) => (isNum(v) ? Number(v) : null);

// Convert three sex-specific values into a normalized array.
const pick = (a, b, c) => [a, b, c].map(numOrNull);

/** Local-midnight Date for a stored date / ISO string, or null. */
export const dayOf = (d) => {
    if (!d) return null;

    const t = new Date(`${String(d).substring(0, 10)}T00:00:00`);

    return isNaN(t.getTime()) ? null : t;
};

const startOfDay = (now) => {
    const t = new Date(now);
    t.setHours(0, 0, 0, 0);
    return t;
};

const diffDays = (date, now) =>
    Math.round((dayOf(date) - startOfDay(now)) / 86400000);

export const relativeDaysLabel = (days) => {
    if (days === 0) return 'Today';

    return days > 0 ? `in ${days}d` : `${Math.abs(days)}d overdue`;
};

/**
 * Litter statistics without double counting.
 *
 * - lossesCount and cullsCount are separate entered counts (culls are NOT a subset of losses).
 * - Stillborn are separate and never included in lossesCount.
 * - Postnatal losses shown separately = losses (culls are tracked independently).
 * - Stillborn are separate and never included in lossesCount.
 * - Extract toggles do not modify the original recorded counts.
 * - null means not recorded; 0 means a recorded zero.
 */
export const computeLitterStats = (litter, status) => {
    const male = numOrNull(litter.maleCount);
    const female = numOrNull(litter.femaleCount);
    const unknown = numOrNull(litter.unknownCount);

    const sexRecorded = [male, female, unknown].some(v => v !== null);

    const sexSum =
        (male || 0) +
        (female || 0) +
        (unknown || 0);

    const storedBorn =
        numOrNull(litter.litterSizeBorn ?? litter.numberBorn) ??
        (sexRecorded ? sexSum : null);

    const stillborn = numOrNull(
        litter.stillbornCount ?? litter.stillborn
    );

    const losses = numOrNull(
        litter.lossesCount ?? litter.losses
    );

    const cullMale = numOrNull(litter.cullMaleCount);
    const cullFemale = numOrNull(litter.cullFemaleCount);
    const cullUnknown = numOrNull(litter.cullUnknownCount);

    const cullBySex = [
        cullMale,
        cullFemale,
        cullUnknown
    ];

    const cullSexRecorded = cullBySex.some(v => v !== null);
    const cullSexSum =
        (cullMale || 0) +
        (cullFemale || 0) +
        (cullUnknown || 0);

    const culls = numOrNull(litter.cullsCount);

    // Cull breakdown by sex.

    // Original born count (from recorded values).
    // Apply extraction toggles to compute the "effective" total born shown on overview/card.
    const totalBorn =
        litter.extractStillbornFromTotal && litter.extractLossesFromTotal
            ? storedBorn - (Number(stillborn) || 0) - (Number(losses) || 0) - (culls || 0)
            : litter.extractStillbornFromTotal
                ? storedBorn - (Number(stillborn) || 0)
                : litter.extractLossesFromTotal
                    ? storedBorn - (Number(losses) || 0) - (culls || 0)
                    : storedBorn;

    // Live born = total born minus stillborn.
    // Use Number() to ensure stillborn is a valid number, default to 0 if null/undefined
    const liveBorn = storedBorn === null
        ? null
        : Math.max(0, storedBorn - (Number(stillborn) || 0));

    // Surviving = live born minus postnatal losses.
// losses and culls are separate buckets (culls are NOT a subset of losses).
// Use Number() to ensure losses is a valid number, default to 0 if null/undefined
// Culls are subtracted later in effectiveSurviving, not in surviving.
// When extractLossesFromTotal is true, losses are subtracted from totalBorn,
// but surviving still only subtracts losses (culls tracked separately).
const surviving = liveBorn === null
    ? null
    : Math.max(0, liveBorn - (Number(losses) || 0) - (litter.extractLossesFromTotal ? (culls || 0) : 0));
// When extractLossesFromTotal is false, losses are still tracked but not subtracted
// from the "surviving" count that reflects the effective total.
// Culls are handled separately via effectiveSurviving, but when extractLossesFromTotal
// is true, culls are also subtracted from surviving to be consistent with totalBorn.

    // Surviving by sex: live born by sex minus stillborn by sex minus losses by sex minus culls by sex.
    // Calculate each sex separately, then normalize with pick().
    // Litter fields: maleLossesCount/femaleLossesCount/unknownLossesCount AND cullMaleCount/cullFemaleCount/cullUnknownCount
    // Note: null means not recorded; 0 means a recorded zero. Stillborn default to 0 when null.
    const maleSurviving = litter.maleCount != null
        ? litter.maleCount - (litter.maleStillbornCount != null ? Number(litter.maleStillbornCount) : 0) - (litter.maleLossesCount != null ? Number(litter.maleLossesCount) : 0) - (litter.cullMaleCount != null ? Number(litter.cullMaleCount) : 0)
        : null;
    const femaleSurviving = litter.femaleCount != null
        ? litter.femaleCount - (litter.femaleStillbornCount != null ? Number(litter.femaleStillbornCount) : 0) - (litter.femaleLossesCount != null ? Number(litter.femaleLossesCount) : 0) - (litter.cullFemaleCount != null ? Number(litter.cullFemaleCount) : 0)
        : null;
    const unknownSurviving = litter.unknownCount != null
        ? litter.unknownCount - (litter.unknownStillbornCount != null ? Number(litter.unknownStillbornCount) : 0) - (litter.unknownLossesCount != null ? Number(litter.unknownLossesCount) : 0) - (litter.cullUnknownCount != null ? Number(litter.cullUnknownCount) : 0)
        : null;

    const survivingBySex = pick(maleSurviving, femaleSurviving, unknownSurviving);

    // Calculate effective surviving.
    // When extractLossesFromTotal is true, culls are already subtracted from surviving,
    // so effectiveSurviving just preserves surviving (prevents double-counting).
    // When extractLossesFromTotal is false, culls are subtracted from surviving here
    // if extractCullsFromTotal is true (original design behavior).
    const effectiveSurviving =
        litter.extractCullsFromTotal && !litter.extractLossesFromTotal && cullSexRecorded
            ? Math.max(0, surviving - cullSexSum)
            : surviving;

    // Postnatal losses = total losses (culls are tracked separately as a distinct bucket).
    const postnatal = losses === null
        ? null
        : losses;

    // Calculate effective postnatal losses by sex.
    // Use the total postnatal value distributed by sex, or compute from sex-specific fields.
    // If sex-specific losses/culls are recorded, use those; otherwise distribute based on sex ratios.
    const lossesBySex = pick(
        litter.maleLossesCount,
        litter.femaleLossesCount,
        litter.unknownLossesCount
    );
    const postnatalBySex = lossesBySex.map((lossCount, index) => {
        const cullCount = cullsBySex[index];
        const lossVal = lossCount != null ? Number(lossCount) : 0;
        const cullVal = cullCount != null ? Number(cullCount) : 0;

        // If we have sex-specific data, use it; otherwise, if total postnatal is available,
        // distribute proportionally based on recorded losses by sex.
        if (lossVal > 0 || cullVal > 0) {
            return Math.max(0, lossVal - cullVal);
        }

        // No sex-specific data - return null to indicate not calculated from sex breakdown
        return null;
    });

    // Weaning: calculate total from recorded sex-specific counts.
    const weanedBySex = pick(
        litter.maleWeaned,
        litter.femaleWeaned,
        litter.unknownWeaned
    );

    const weanedRecorded = weanedBySex.some(v => v !== null);

    const weaned = weanedRecorded
        ? weanedBySex.reduce((sum, v) => sum + (v || 0), 0)
        : null;

    // Cap weaned at surviving without turning missing data into zero.
    const cappedWeaned = weaned === null
        ? null
        : surviving !== null
            ? Math.min(weaned, surviving)
            : weaned;

    // Weaning state.
    const isBorn = status === 'born';
    const maxNursingDays = 90;

    const daysSinceBirth = litter.birthDate
        ? Math.floor(
            (new Date() - new Date(litter.birthDate)) /
            (1000 * 60 * 60 * 24)
        )
        : null;

    const weanedState =
        isBorn && daysSinceBirth <= maxNursingDays && !litter.weaningDate
            ? (cappedWeaned !== null ? 'value' : 'pending')
            : (isBorn && !litter.weaningConfirmed ? 'pending' : 'missing');

    // Survival percentage is based on live-born offspring.
    const survivalPct =
        cappedWeaned !== null &&
        liveBorn !== null &&
        liveBorn > 0 &&
        (litter.weaningConfirmed || cappedWeaned > 0)
            ? Math.min(100, Math.round((cappedWeaned / liveBorn) * 100))
            : null;

    return {
        male,
        female,
        unknown,
        sexRecorded,
        sexSum,

        sexExcludesLosses: !!(
            litter.extractStillbornFromTotal ||
            litter.extractLossesFromTotal
        ),

        totalBorn,
        liveBorn,
        surviving,
        effectiveSurviving,

        stillborn,
        losses,
        culls,
        postnatal,

        weaned: cappedWeaned,
        cappedWeaned,
        weanedBySex,
        weanedState,
        survivalPct,

        // stillbornBySex: default null/undefined to 0 so the breakdown shows
// partial data when some sex-specific stillborn counts are recorded but not others.
        stillbornBySex: [
            litter.maleStillbornCount != null ? Number(litter.maleStillbornCount) : 0,
            litter.femaleStillbornCount != null ? Number(litter.femaleStillbornCount) : 0,
            litter.unknownStillbornCount != null ? Number(litter.unknownStillbornCount) : 0
        ],

        lossesBySex: pick(
            litter.maleLossesCount,
            litter.femaleLossesCount,
            litter.unknownLossesCount
        ),

        cullsBySex: cullBySex,

        survivingBySex,

        anyLossRecorded:
            stillborn !== null ||
            losses !== null ||
            culls !== null,

        cullSexRecorded,
        cullSexSum
    };
};

/** Ordered reproductive timeline. `done` = the step has happened; `missing` = nothing recorded. */
export const buildTimeline = (litter, status) => {
    const born = status === 'born';
    const lost = !!litter.pregnancyLost;

    const steps = [
        {
            key: 'mating',
            label: status === 'planned' ? 'Planned mating' : 'Mated',
            date: litter.matingDate || litter.pairingDate || null,
            done: status !== 'planned' &&
                !!(litter.matingDate || litter.pairingDate)
        },
        {
            key: 'pregnancy',
            label: 'Pregnancy confirmed',
            date: litter.pregnancyDate || null,
            done: !!litter.pregnancyDate
        },
        {
            key: 'pregnancyLost',
            label: 'Pregnancy lost',
            date: null,
            note: litter.pregnancyLostReason || 'Pregnancy lost',
            done: lost
        },
        {
            key: 'due',
            label: 'Expected due',
            date: litter.expectedDueDate || null,
            done: born
        },
        {
            key: 'birth',
            label: 'Born',
            date: litter.birthDate || null,
            note: litter.birthDateUnknown && !litter.birthDate
                ? 'Date unknown'
                : null,
            done: born
        },
        {
            key: 'weaning',
            label: litter.weaningConfirmed
                ? 'Weaned'
                : 'Expected weaning',
            date: litter.weaningDate || null,
            done: litter.weaningConfirmed &&
                (!litter.weaningDate ||
                    new Date(litter.weaningDate) <= new Date())
        }
    ];

    // A lost pregnancy ends the reproductive cycle at "Pregnancy lost": there will be no
    // due date, birth or weaning, so those steps are omitted. A normal litter omits the
    // loss step instead.
    const visible = steps.filter(s =>
        lost
            ? s.key !== 'due' && s.key !== 'birth' && s.key !== 'weaning'
            : s.key !== 'pregnancyLost'
    );

    return visible.map(s => ({
        ...s,
        missing: !s.date && !s.note
    }));
};

/** The next thing coming up for this litter, or null when there is nothing left to do. */
export const nextMilestone = (
    litter,
    status,
    now = new Date()
) => {
    if (litter.pregnancyLost) return null;

    let label = null;
    let date = null;

    if (status === 'born') {
        // If weaning is confirmed and the weaning date has passed, show "Weaned [date]" on the reproductive timeline.
        if (litter.weaningConfirmed && litter.weaningDate) {
            const weaningDate = new Date(litter.weaningDate);
            if (isNaN(weaningDate.getTime())) {
                // Invalid date: treat as complete, no milestone label
                label = null;
            } else if (weaningDate <= now) {
                // Weaning date is confirmed and in the past (or today) → show "Weaned [date]"
                label = 'Weaned';
                date = litter.weaningDate;
            }
            // If weaning date is in the future, fall through to the unconfirmed logic below
        }

        // If weaning is not yet confirmed, handle past/future dates differently:
        // - Past weaning date: auto-confirm weaning (treat as complete, cycle ends)
        // - Future weaning date: show "Weaning" milestone but do NOT auto-confirm
        //   (requires explicit "Wean Today" confirmation action)
        if (!litter.weaningConfirmed && litter.weaningDate) {
            const weaningDate = new Date(litter.weaningDate);

            if (
                !isNaN(weaningDate.getTime()) &&
                weaningDate > now
            ) {
                // Future date: show milestone but do NOT auto-confirm
                label = 'Weaning';
                date = litter.weaningDate;
            } else {
                // Past date or today: auto-confirm weaning and treat cycle as complete
                label = 'Weaned';
                date = litter.weaningDate;
            }
        }
    } else if (
        status === 'planned' &&
        (litter.matingDate || litter.pairingDate) &&
        dayOf(litter.matingDate || litter.pairingDate) >= startOfDay(now)
    ) {
        label = 'Mated';
        date = litter.matingDate || litter.pairingDate;
    } else if (status === 'mated' && !litter.pregnancyDate) {
        label = 'Pregnant';
        date = litter.matingDate;
    } else if (litter.expectedDueDate) {
        label = 'Birth';
        date = litter.expectedDueDate;
    }

    if (!label || !dayOf(date)) return null;

    return {
        label,
        date,
        days: diffDays(date, now)
    };
};

/** Variety text for a parent, built the same way as the animal modal's "Variety" field. */
export const varietyOf = (a) => (
    a
        ? [
            a.color,
            a.markings,
            a.earset,
            a.coat,
            a.eyeColor,
            a.body
        ].filter(Boolean).join(' ')
        : ''
);
