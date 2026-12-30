import { guessColumns, guessValue, loadChoices, saveChoices } from './tableImport';

beforeEach(() => localStorage.clear());
const names = [{ name: 'Fancy Mouse', label: 'Kleurmuis' }, { name: 'Fancy Rat', label: 'Tamme rat' }];

test('recognises columns in Dutch, English and French, and uses a field once', () => {
    expect(guessColumns(['Naam', 'Geb.datum', 'M/V', 'Vader', 'Kooi'])).toEqual(['name', 'birthDate', 'gender', 'sire', '']);
    expect(guessColumns(['Nom', 'Date de naissance', 'Mère'])).toEqual(['name', 'birthDate', 'dam']);
    expect(guessColumns(['Name', 'Animal name'])).toEqual(['name', '']);
});

test('recognises values and leaves the rest open', () => {
    expect(['v', 'M', '♀', 'Mannetje', 'xyz'].map((v) => guessValue('gender', v))).toEqual(['Female', 'Male', 'Female', 'Male', '']);
    expect([guessValue('status', 'Verkocht'), guessValue('status', 'Fokdier')]).toEqual(['Rehomed', 'Breeder']);
    expect([guessValue('species', 'kleurmuis', names), guessValue('species', 'rat', names), guessValue('species', 'olifant', names)]).toEqual(['Fancy Mouse', '', '']);
});

test('an earlier choice wins from a guess, also the choice to leave a column out', () => {
    saveChoices({ headers: ['Naam', 'Roep', 'Kooi'], columns: ['', 'name', 'remarks'], values: { gender: { x: 'Female' } }, species: 'Fancy Rat' });
    const saved = loadChoices();
    expect(guessColumns(['Naam', 'Roep', 'Kooi'], saved.columns)).toEqual(['', 'name', 'remarks']);
    expect(saved).toMatchObject({ values: { gender: { x: 'Female' } }, species: 'Fancy Rat' });
});
