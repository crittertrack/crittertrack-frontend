import i18n from '../i18n';
import { changeLogLabel, enclosureChangeLabel } from './changeLogLabel';

beforeEach(() => i18n.changeLanguage('nl'));
afterAll(() => i18n.changeLanguage('en'));

test.each([
    [{ field: 'birthDate', label: 'Birth Date' }, 'Geboortedatum'],
    [{ field: 'quarantineDetails.status', label: 'Quarantine Status' }, 'Quarantainestatus'],
    [{ field: 'allergies', label: 'Allergies Updated' }, 'Allergieën bijgewerkt'],
    [{ field: 'brushingSchedule', label: 'Brushing Schedule: Frequency' }, 'Borstelschema: frequentie (dagen)'],
    [{ field: 'brushingSchedule', label: 'Brushing Schedule: Skipped' }, 'Borstelschema: overgeslagen'],
    [{ field: 'Animal Care Task', label: 'Animal Care Task Added' }, 'Verzorgingstaak toegevoegd'],
    [{ field: 'Animal Care Task', label: 'Animal Care Task Removed' }, 'Verzorgingstaak verwijderd'],
])('translates %j', (change, expected) => {
    expect(changeLogLabel(change)).toBe(expected);
});

test('keeps the name of a task the user made up', () => {
    expect(changeLogLabel({ field: 'Animal Care Task', label: "Oma's bak & kooi" })).toBe("Oma's bak & kooi");
    expect(changeLogLabel({ field: 'Animal Care Task', label: "Oma's bak & kooi: Frequency" })).toBe("Oma's bak & kooi: frequentie (dagen)");
});

test('an unknown field keeps its stored label', () => {
    expect(changeLogLabel({ field: 'somethingNew', label: 'Something New' })).toBe('Something New');
    expect(enclosureChangeLabel({ field: 'somethingNew', label: 'Something New' })).toBe('Something New');
});

test('the same field code can mean something else for an enclosure', () => {
    expect(changeLogLabel({ field: 'notes', label: 'Notes' })).toBe('Notities');
    expect(enclosureChangeLabel({ field: 'notes', label: 'Description' })).toBe('Omschrijving');
});
