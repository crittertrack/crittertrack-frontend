import apiClient from '../../../utils/apiClient';
import { EMPTY_LITTER_FORM, formFromLitter, linkOffspring, unlinkOffspring } from './litterFormModel';
import { createLitter, updateLitter } from './litterSave';

jest.mock('../../../utils/apiClient', () => ({ __esModule: true, default: { post: jest.fn(), put: jest.fn(), get: jest.fn() } }));

// A stored litter with a value in every field the editor saves.
const STORED = {
    _id: 'l1', breedingPairCodeName: 'Pair A', sireId_public: 'S', damId_public: 'D',
    sire: { species: 'Fancy Mouse' }, dam: { species: 'Fancy Mouse' },
    birthDate: '2026-05-01T00:00:00.000Z', birthDateUnknown: false, matingDate: '2026-04-10T00:00:00.000Z',
    expectedDueDate: '2026-05-01T00:00:00.000Z', weaningDate: '2026-06-02T00:00:00.000Z', weaningConfirmed: true,
    breedingMethod: 'AI', breedingConditionAtTime: 'Good', outcome: 'Successful', birthMethod: 'Natural',
    maleCount: 2, femaleCount: 1, unknownCount: 1, litterSizeBorn: 4, numberBorn: 4,
    stillbornCount: 1, maleStillbornCount: 1, femaleStillbornCount: 0, unknownStillbornCount: 0,
    lossesCount: 1, maleLossesCount: 0, femaleLossesCount: 1, unknownLossesCount: 0,
    cullsCount: 1, cullMaleCount: 0, cullFemaleCount: 0, cullUnknownCount: 1,
    litterSizeWeaned: 1, maleWeaned: 1, femaleWeaned: 0, unknownWeaned: 0,
    extractStillbornFromTotal: true, extractLossesFromTotal: true,
    offspringIds_public: ['A', 'B'], notes: 'n', pairingNotes: 'pn', tags: ['x'],
    breedingObjectives: ['Better type'], expectedOutcomes: 'eo', geneticNotes: 'gn', keepersGrowouts: 'k',
    placementPlans: 'p', objectivesNotes: 'on', objectivesEvaluation: 'oe',
    birthComplications: 'bc', birthOutcome: 'Healthy litter', assistanceRequired: true, birthNotes: 'bn',
    weaningOutcome: 'All weaned', weaningNotes: 'wn',
};
const ANIMALS = [{ id_public: 'A', gender: 'Male' }, { id_public: 'B', gender: 'Female' }, { id_public: 'C', gender: 'Male' }];
const NONE = { males: 0, females: 0, unknown: 0 };

const save = async (form, createCounts = NONE) => {
    await updateLitter(form, {
        litterId: 'l1', original: STORED, myAnimals: ANIMALS, createCounts,
        sire: STORED.sire, dam: STORED.dam, userProfile: { id_public: 'U' },
    });
    return apiClient.put.mock.calls.find(([url]) => url === '/litters/l1')[1];
};

beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    apiClient.put.mockResolvedValue({ data: {} });
    apiClient.get.mockResolvedValue({ data: {} });
    apiClient.post.mockResolvedValue({ data: { id_public: 'NEW', litterId_backend: 'l2', litter_id_public: 'CTL2' } });
});

it('saving an unchanged litter keeps every stored field', async () => {
    const payload = await save(formFromLitter(STORED));
    const { _id, sire, dam, ...expected } = STORED;
    ['birthDate', 'matingDate', 'expectedDueDate', 'weaningDate'].forEach(key => { expected[key] = expected[key].slice(0, 10); });
    expect(payload).toMatchObject(expected);
    // Nothing is sent that this test does not compare, so a new field cannot be wiped unnoticed.
    expect(Object.keys(payload).filter(key => !(key in expected)).sort()).toEqual(['pregnancyLost', 'pregnancyLostNotes', 'pregnancyLostReason']);
});

it('saves linked, unlinked and newly created offspring', async () => {
    const form = formFromLitter(STORED);
    expect((await save(linkOffspring(form, ANIMALS[2]).form)).offspringIds_public).toEqual(['A', 'B', 'C']);
    apiClient.put.mockClear();
    expect((await save(unlinkOffspring(form, 'A'))).offspringIds_public).toEqual(['B']);
    apiClient.put.mockClear();
    expect((await save(form, { ...NONE, males: 1 })).offspringIds_public).toEqual(['NEW', 'A', 'B']);
});

it.each([['yes', true], ['no', false], ['', '']])('saves assistance required "%s"', async (choice, stored) => {
    expect((await save({ ...formFromLitter(STORED), assistanceRequired: choice })).assistanceRequired).toBe(stored);
});

it('keeps the entered number born when offspring are linked to a new litter', async () => {
    await createLitter(
        { ...EMPTY_LITTER_FORM, sireId_public: 'S', damId_public: 'D', litterSizeBorn: 6, linkedOffspringIds: ['A'] },
        { myAnimals: ANIMALS, pendingImages: [], createCounts: NONE, sire: null, dam: null, userProfile: {}, authToken: '', API_BASE_URL: '' },
    );
    expect(apiClient.post.mock.calls[0][1].offspringIds_public).toEqual(['A']);
    expect(apiClient.put).toHaveBeenCalledWith('/litters/l2', { offspringIds_public: ['A'], numberBorn: 6 });
});
