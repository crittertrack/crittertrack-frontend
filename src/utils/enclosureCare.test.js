import { byDue, foodOf, needsFeeding, occupantsOf } from './enclosureCare';
import { appLinkPath } from './publicUrl';

const now = new Date('2026-12-30T18:00:00');

test('only living animals that are really here', () => {
    const at = (id, rest) => ({ id_public: id, enclosureId: 'e1', status: 'Pet', ...rest });
    const list = [at('A'), at('B', { status: 'Deceased' }), at('C', { archived: true }), at('D', { enclosureId: 'e2' }), at('E', { isViewOnly: true }), at('F', { status: 'Rehomed' }), at('G', { enclosureId: null })];
    expect(occupantsOf(list, 'e1').map((a) => a.id_public)).toEqual(['A']);
});

test('a schedule decides when feeding is due, otherwise once a day', () => {
    expect(needsFeeding({}, now)).toBe(true);
    expect(needsFeeding({ lastFedDate: '2026-12-30T07:00:00' }, now)).toBe(false);
    expect(needsFeeding({ lastFedDate: '2026-12-29T23:00:00' }, now)).toBe(true);
    expect(needsFeeding({ lastFedDate: '2026-12-30T07:00:00', feedingIntervalHours: 8 }, now)).toBe(true);
    expect(needsFeeding({ lastFedDate: '2026-12-29T07:00:00', feedingIntervalHours: 48 }, now)).toBe(false);
});

test('food from the stock, with an amount only when it can be converted', () => {
    const supplies = [{ _id: 's0', name: 'Straw', category: 'Bedding', unit: 'kg' }, { _id: 's1', name: 'Mix', category: 'Food', unit: 'kg' }];
    const eats = (diet) => foodOf({ dietSupplies: [diet] }, supplies);
    expect(eats({ id: 's1', quantity: '5', unit: 'g' })).toEqual({ supplyId: 's1', quantity: 5, quantityUnit: 'g' });
    expect(eats({ name: 'mix', quantity: 5, unit: 'ml' })).toEqual({ supplyId: 's1' });
    expect(eats({ name: 'mix' })).toEqual({ supplyId: 's1' });
    expect(eats({ name: 'straw', quantity: 1 })).toBeNull();
    expect(foodOf({}, supplies)).toBeNull();
});

test('due tasks first, without a schedule last', () => {
    const day = (days) => new Date(Date.now() - days * 86400000).toISOString();
    const tasks = [{ taskName: 'free' }, { taskName: 'later', frequency: 7, lastDoneDate: day(1) }, { taskName: 'late', frequency: 1, lastDoneDate: day(5) }];
    expect(byDue(tasks).map((task) => task.taskName)).toEqual(['late', 'later', 'free']);
});

test('the app only follows the QR code of an enclosure', () => {
    expect(appLinkPath('https://www.crittertrack.net/enclosures?open=abc')).toBe('/enclosures?open=abc');
    ['https://evil.example/enclosures?open=abc', 'https://www.crittertrack.net/enclosures', 'https://www.crittertrack.net/settings?open=abc', 'http://www.crittertrack.net/enclosures?open=abc', 'x', undefined]
        .forEach((address) => expect(appLinkPath(address)).toBeNull());
});
