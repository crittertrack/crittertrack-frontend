import { computeLitterStats, buildTimeline, nextMilestone, varietyOf } from './helpers';

describe('computeLitterStats', () => {
    it('treats null as not recorded, never as zero', () => {
        const s = computeLitterStats({}, 'planned');
        expect(s.totalBorn).toBeNull();
        expect(s.male).toBeNull();
        expect(s.stillborn).toBeNull();
        expect(s.anyLossRecorded).toBe(false);
    });

    it('keeps a recorded zero distinct from missing', () => {
        const s = computeLitterStats({ litterSizeBorn: 4, maleCount: 2, femaleCount: 2, unknownCount: 0, stillbornCount: 0 }, 'born');
        expect(s.unknown).toBe(0);
        expect(s.stillborn).toBe(0);
        expect(s.anyLossRecorded).toBe(true);
    });

    it('does not double count culls inside losses', () => {
        const s = computeLitterStats({ litterSizeBorn: 10, lossesCount: 3, cullsCount: 2, stillbornCount: 1 }, 'born');
        // surviving = totalBorn - stillborn - losses - culls = 10 - 1 - 3 - 2 = 4
        // postnatal = losses = 3 (culls tracked separately)
        expect(s.postnatal).toBe(3);
        expect(s.culls).toBe(2);
        expect(s.liveBorn).toBe(9); // 10 - 1 stillborn
        expect(s.surviving).toBe(4); // 10 - 1 stillborn - 3 losses - 2 culls
    });

    it('totalBorn remains the original entered value regardless of extraction flags', () => {
        const s = computeLitterStats({ litterSizeBorn: 7, maleCount: 4, femaleCount: 3, lossesCount: 2, extractLossesFromTotal: true }, 'born');
        expect(s.totalBorn).toBe(7);
        expect(s.sexExcludesLosses).toBe(true);
    });

    it('reports weaning as pending until confirmed, and computes survival once weaned', () => {
        expect(computeLitterStats({ litterSizeBorn: 8 }, 'born').weanedState).toBe('pending');
        // Weaned counts are read from the per-sex fields (3 + 2 + 1 = 6), as the litter editor saves them.
        const s = computeLitterStats({
            litterSizeBorn: 8, stillbornCount: 0, litterSizeWeaned: 6,
            maleWeaned: 3, femaleWeaned: 2, unknownWeaned: 1, weaningConfirmed: true,
        }, 'born');
        expect(s.weaned).toBe(6);
        expect(s.weanedState).toBe('value');
        expect(s.survivalPct).toBe(75);
    });

    it('includes cull breakdown by sex', () => {
        const s = computeLitterStats({
            litterSizeBorn: 10,
            cullsCount: 3,
            cullMaleCount: 1,
            cullFemaleCount: 1,
            cullUnknownCount: 1,
        }, 'born');
        expect(s.cullsBySex).toEqual([1, 1, 1]);
        expect(s.cullSexRecorded).toBe(true);
        expect(s.cullSexSum).toBe(3);
        expect(s.culls).toBe(3);
    });

    it('computes effectiveSurviving when extractCullsFromTotal is true', () => {
        const s = computeLitterStats({
            litterSizeBorn: 10,
            hasCulls: true,
            cullsCount: 3,
            cullMaleCount: 1,
            cullFemaleCount: 1,
            cullUnknownCount: 1,
            extractCullsFromTotal: true,
        }, 'born');
        // With new surviving calc: surviving = totalBorn - stillborn - losses - culls = 10 - 0 - 0 - 3 = 7
        // effectiveSurviving: extractCullsFrom=true, !extractLossesFromTotal (default false), cullSexRecorded=true
        // condition met: effectiveSurviving = Math.max(0, surviving - cullSexSum) = Math.max(0, 7 - 3) = 4
        expect(s.surviving).toBe(7); // 10 - 0 stillborn - 0 losses - 3 culls = 7
        expect(s.effectiveSurviving).toBe(4); // Math.max(0, 7 - 3) = 4
    });
});

describe('buildTimeline', () => {
    it('marks unrecorded steps as missing and labels weaning by confirmation', () => {
        const steps = buildTimeline({ matingDate: '2026-01-01' }, 'mated');
        expect(steps.map(s => s.key)).toEqual(['mating', 'pregnancy', 'due', 'birth', 'weaning']);
        expect(steps[0].done).toBe(true);
        expect(steps[1].missing).toBe(true);
        expect(steps[4].label).toBe('Expected weaning');
        expect(buildTimeline({ weaningDate: '2026-03-01', weaningConfirmed: true }, 'born')[4].label).toBe('Weaned');
    });

    it('ends the cycle at a recorded pregnancy loss', () => {
        const steps = buildTimeline({
            matingDate: '2026-01-01',
            pregnancyDate: '2026-01-10',
            pregnancyLost: true,
            pregnancyLostReason: 'Reabsorbed',
        }, 'pregnant');
        expect(steps.map(s => s.key)).toEqual(['mating', 'pregnancy', 'pregnancyLost']);
        expect(steps[2].done).toBe(true);
        expect(steps[2].missing).toBe(false);
        expect(steps[2].note).toBe('Reabsorbed');
    });
});

describe('nextMilestone', () => {
    const now = new Date('2026-05-10T12:00:00');
    it('points at the due date once the pregnancy is confirmed', () => {
        const m = nextMilestone({ matingDate: '2026-05-01', pregnancyDate: '2026-05-08', expectedDueDate: '2026-05-22' }, 'mated', now);
        expect(m).toMatchObject({ label: 'Birth', days: 12 });
    });
    it('asks for the pregnancy first while a mated litter has no pregnancy date', () => {
        const m = nextMilestone({ matingDate: '2026-05-01', expectedDueDate: '2026-05-22' }, 'mated', now);
        expect(m).toMatchObject({ label: 'Pregnant', date: '2026-05-01' });
    });
    it('points at weaning for a born litter and ends once weaned', () => {
        expect(nextMilestone({ birthDate: '2026-04-20', weaningDate: '2026-05-15' }, 'born', now)).toMatchObject({ label: 'Weaning', days: 5 });
        expect(nextMilestone({ birthDate: '2026-04-20', weaningDate: '2026-05-15', weaningConfirmed: true }, 'born', now)).toBeNull();
    });
});

describe('varietyOf', () => {
    it('joins the available trait fields', () => {
        expect(varietyOf({ color: 'Black', markings: 'Tan', coat: 'Shorthair' })).toBe('Black Tan Shorthair');
        expect(varietyOf(null)).toBe('');
    });
});
