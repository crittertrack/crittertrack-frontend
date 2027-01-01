import { mergeLitters } from './mergeLitters';

const litter = (id, creatorId, ids, rest) => ({ litter_id_public: id, creatorId, sireId_public: 'S', damId_public: 'D', birthDate: '2026-05-03T00:00:00Z', offspringIds_public: ids, ...rest });

test('one litter kept by three members becomes one record, led by my own', () => {
    const [one, ...rest] = mergeLitters([
        litter('CTL1', 'x', ['a', 'b'], { maleCount: 2, femaleCount: 0 }),
        litter('CTL2', 'me', ['c'], { maleCount: 0, femaleCount: 1, breedingPairCodeName: 'F16' }),
        litter('CTL3', 'y', ['d', 'e', 'f'], { maleCount: 1, femaleCount: 2 }),
    ], 'me');
    expect(rest).toEqual([]);
    expect(one).toMatchObject({ litter_id_public: 'CTL2', breedingPairCodeName: 'F16', recordIds: ['CTL2', 'CTL3', 'CTL1'], maleCount: 3, femaleCount: 3, litterSizeBorn: 6 });
    expect(one.offspringIds_public).toHaveLength(6);
});

test('a member who counted the whole litter is not added up with the others', () => {
    const [one] = mergeLitters([litter('CTL1', 'x', ['a'], { maleCount: 4, femaleCount: 5, litterSizeBorn: 10 }), litter('CTL2', 'y', ['b', 'c'], { maleCount: 2 })]);
    expect(one).toMatchObject({ maleCount: 4, femaleCount: 5, litterSizeBorn: 10 });
});

test('other dates, other partners, unknown parents and two records of one member stay apart', () => {
    const list = [litter('1', 'x', []), litter('2', 'y', [], { birthDate: '2026-05-04' }), litter('3', 'y', [], { damId_public: 'E' }), litter('4', 'y', [], { damId_public: null }), litter('5', 'z', [], { birthDate: null }), litter('6', 'x', [])];
    expect(mergeLitters(list)).toHaveLength(6);
});

test('the number born follows from the males and females when it was not filled in', () => {
    expect(mergeLitters([litter('1', 'x', ['a'], { maleCount: 2, femaleCount: 4 })])[0].litterSizeBorn).toBe(6);
    expect(mergeLitters([litter('1', 'x', [])])[0].litterSizeBorn).toBeUndefined();
});
