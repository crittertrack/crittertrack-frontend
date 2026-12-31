import { isAgeUnknown } from './constants';

test('only a dead animal without a date of death has no age', () => {
    expect(isAgeUnknown({ status: 'Deceased', deceasedDate: null })).toBe(true);
    expect(isAgeUnknown({ status: 'Culled' })).toBe(true);
    expect(isAgeUnknown({ status: 'Culled', deceasedDate: '2026-10-31' })).toBe(false);
    expect(isAgeUnknown({ status: 'Pet' })).toBe(false);
    expect(isAgeUnknown(null)).toBe(false);
});
