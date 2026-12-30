import { TextDecoder, TextEncoder } from 'util';
import i18n from '../i18n';
import { buildVetReport, vetReportSections } from './vetReportContent';
import { generateVetReportPdf } from './vetReportPdf';

Object.assign(global, { TextDecoder, TextEncoder }); // jsPDF needs these; jsdom has none

const animal = {
    id_public: 'CTC1', prefix: 'MM', name: 'Mies', species: 'Fancy Mouse', gender: 'Female', birthDate: '2026-01-05', deceasedDate: '2026-03-07', healthStatus: 'Concern',
    growthRecords: JSON.stringify([{ date: '2026-02-01', weight: '30' }, { date: '2026-01-20', weight: '21,5' }, { date: '2026-02-02', weight: '' }]),
    medications: [{ name: 'Baytril', dose: '0.1 ml', intervalValue: 12, intervalUnit: 'hours', startDate: '2026-02-01' }, { name: 'Oud', startDate: '2025-01-01', stopDate: '2025-02-01' }],
    parasiteControl: [{ treatment: 'Ivermectin', date: '2026-01-10' }], dewormingRecords: [{ medication: 'Panacur', date: '2026-02-10' }],
    vetVisits: [{ reason: 'Sneezing', date: '2026-02-01', notes: 'Check in a week' }],
};
const all = vetReportSections(animal).map(({ key }) => key);

beforeAll(() => i18n.changeLanguage('en'));

test('only shows what was chosen and says what has no records', () => {
    const report = buildVetReport({ animal, chosen: ['medications', 'allergies'], question: ' Eats less ' });
    expect(report.sections.map(({ key }) => key)).toEqual(['medications']);
    expect(report.empty).toEqual(['Allergies']);
    expect(report.question).toBe('Eats less');
    expect(report.sections[0].rows).toEqual([expect.objectContaining({ title: 'Baytril', details: '0.1 ml – every 12 hours' })]);
});

test('weights are in order of date and entries without a weight are skipped', () => {
    const weight = vetReportSections(animal).find(({ key }) => key === 'weight');
    expect(weight.points.map(({ value }) => value)).toEqual([21.5, 30]);
    expect(weight.rows[0].title).toBe('30 g');
    const { basics } = buildVetReport({ animal, chosen: [] });
    expect(basics.find(({ label }) => label === 'Weight').value).toMatch(/^30 g/);
    expect(basics.find(({ label }) => label === 'Birth Date').value).toMatch(/\(2m 2d\)$/); // the age it reached
});

test('the name of a parasite treatment and the reason of a visit are kept', () => {
    const sections = vetReportSections(animal);
    expect(sections.find(({ key }) => key === 'parasites').rows.map(({ title }) => title)).toEqual(['Panacur', 'Ivermectin']);
    expect(sections.find(({ key }) => key === 'vetVisits').rows[0]).toEqual(expect.objectContaining({ title: 'Sneezing', details: 'Check in a week' }));
});

test('an animal without any records gives a valid PDF', async () => {
    const { blob, filename } = await generateVetReportPdf(buildVetReport({ animal: { name: 'Zoë / 1', species: 'Fancy Rat' }, chosen: all }));
    expect(filename).toBe('Zoe-1-health.pdf');
    expect(blob.size).toBeGreaterThan(1000);
});

test('a long list of weighings is shortened, but remarks stay', () => {
    const growthRecords = [...Array(30)].map((_, i) => ({ date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), weight: '20', notes: i === 2 ? 'Ill' : '' }));
    const weight = vetReportSections({ growthRecords }).find(({ key }) => key === 'weight');
    expect(weight.points).toHaveLength(30);
    expect(weight.rows).toHaveLength(13);
    expect(weight.rows[12].details).toBe('Ill');
    expect(weight.note).toContain('30');
});
