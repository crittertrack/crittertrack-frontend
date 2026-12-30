import { ownershipEvents } from './ownershipEvents';

const anna = { name: 'Anna', id_public: 'CTU2' };
const tom = { name: 'Tom', id_public: 'CTU3' };
const move = { _id: 'm1', type: 'sale', date: '2026-05-01T10:00:00Z', from: anna, to: tom, price: 25 };
const sale = { seller: anna, date: '2026-05-01T00:00:00Z', price: 25, currency: 'EUR', buyer: 'Tom', contact: '06-1' };
const events = (over) => ownershipEvents({ history: [move], sales: [sale], litters: [], ...over });

test('a sale that belongs to a transfer is one line, with the buyer details', () => {
    const list = events();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe('transfer-m1');
    expect(list[0].description).toContain('06-1');
});

test('another price, another seller or an unknown seller stays a line of its own', () => {
    expect(events({ sales: [{ ...sale, price: 30 }] })).toHaveLength(2);
    expect(events({ sales: [{ ...sale, seller: tom }] })).toHaveLength(2);
    expect(events({ sales: [{ ...sale, seller: null }], history: [{ ...move, from: null }] })).toHaveLength(2);
});

test('two equal sales on one day are not swallowed by one transfer', () => {
    expect(events({ sales: [sale, sale] })).toHaveLength(2);
});
