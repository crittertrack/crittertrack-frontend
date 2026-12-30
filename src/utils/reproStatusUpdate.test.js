import { animalPatchFor, litterPatchFor } from './reproStatusUpdate';

const dam = (status) => ({ gender: 'Female', birthDate: '2025-01-01', ...status });

test('"Born today" goes to the litter and never to the date of birth of the mother', () => {
    const patch = { isPregnant: false, isNursing: true, birthDate: '2026-12-30' };
    expect(animalPatchFor(patch)).toEqual({ isPregnant: false, isNursing: true });
    expect(litterPatchFor(dam({ isPregnant: true }), patch)).toEqual({ birthDate: '2026-12-30' });
});

test('"Mark weaned" confirms the weaning on the litter', () => {
    const patch = { isNursing: false, weaningDate: '2026-12-30', weaningConfirmed: true };
    expect(litterPatchFor(dam({ isNursing: true }), patch)).toEqual({ weaningDate: '2026-12-30', weaningConfirmed: true });
    expect(litterPatchFor(dam({ isNursing: true }), { isNursing: false })).toBeNull();
});

test('mating and pregnancy move the litter along, but not from the male side', () => {
    const mated = { isPlannedMating: false, isInMating: true, matingDate: '2026-12-30' };
    expect(litterPatchFor(dam({ isPlannedMating: true }), mated)).toEqual({ isPlanned: false, matingDate: '2026-12-30' });
    expect(litterPatchFor(dam({ isPlannedMating: true }), { isPlannedMating: false, isInMating: false })).toEqual({ isPlanned: false });
    expect(litterPatchFor(dam({ isInMating: true }), { isPregnant: true, pregnancyDate: '2026-12-30' })).toEqual({ pregnancyDate: '2026-12-30' });
    expect(litterPatchFor({ gender: 'Male', isPlannedMating: true }, mated)).toBeNull();
});
