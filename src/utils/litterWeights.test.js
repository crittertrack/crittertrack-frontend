import { fallingBehind, readingsOf, readWeight, withWeight } from './litterWeights';

const pup = (id, weights, rest) => ({ id_public: id, gender: 'Male', growthRecords: Object.entries(weights).map(([date, weight]) => ({ id: date, date, weight: String(weight) })), ...rest });
const [D1, D2] = ['2026-05-08', '2026-05-10'];

test('reads a weight with a comma and refuses anything else', () => {
    expect(['12,5', ' 8 ', '0', '-3', '1e3', '12a', ''].map(readWeight)).toEqual([12.5, 8, null, null, null, null, null]);
});

test('adds a weight in the unit of the animal and replaces one of the same day', () => {
    const animal = pup('A', { [D1]: 1 }, { measurementUnits: { weight: 'oz', length: 'cm' } });
    const { growthRecords, measurementUnits } = withWeight(animal, { date: D2, weight: 56.7, unit: 'g' });
    expect(growthRecords.map((record) => record.weight)).toEqual(['1', '2']);
    expect(measurementUnits).toBeUndefined();
    const again = withWeight({ ...animal, growthRecords: [{ id: 'x', date: D1, weight: '1', length: '9' }] }, { date: D1, weight: 3, unit: 'oz' });
    expect(again.growthRecords).toEqual([{ id: 'x', date: D1, weight: '3', length: '9' }]);
    expect(withWeight({ id_public: 'B' }, { date: D1, weight: 2, unit: 'kg' }).measurementUnits.weight).toBe('kg');
});

test('keeps other measurements that have no weight', () => {
    expect(readingsOf({ growthRecords: JSON.stringify([{ date: D1, length: '4' }, { date: D2, weight: '8' }]) })).toEqual([{ date: D2, grams: 8 }]);
});

test('warns for the one that does not grow or is much lighter', () => {
    const litter = [pup('A', { [D1]: 5, [D2]: 7 }), pup('B', { [D1]: 5, [D2]: 7.2 }), pup('C', { [D1]: 5, [D2]: 5 }), pup('D', { [D1]: 3, [D2]: 4 })];
    expect(fallingBehind(litter, '2026-05-01')).toEqual({ C: { kind: 'stalled' }, D: { kind: 'light', percent: 43 } });
});

test('does not warn when nobody grows, when one was skipped, or for one that grew up smaller because of its sex', () => {
    expect(fallingBehind([pup('A', { [D1]: 40, [D2]: 40 }), pup('B', { [D1]: 41, [D2]: 41 }), pup('C', { [D1]: 42, [D2]: 41 })], '2026-01-01')).toEqual({});
    expect(fallingBehind([pup('A', { [D1]: 5, [D2]: 7 }), pup('B', { [D1]: 5, [D2]: 7 }), pup('C', { [D1]: 3 })], '2026-05-01')).toEqual({});
    const grown = [pup('A', { [D2]: 500 }), pup('B', { [D2]: 510 }), pup('C', { [D2]: 300 }, { gender: 'Female' })];
    expect(fallingBehind(grown, '2026-01-01')).toEqual({});
    expect(fallingBehind(grown, '2026-04-20')).toEqual({ C: { kind: 'light', percent: 41 } });
});
