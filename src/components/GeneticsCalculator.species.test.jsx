import React from 'react';
import { render, fireEvent, act } from '@testing-library/react';
import '../i18n';
import GeneticsCalculator from './GeneticsCalculator';

jest.mock('react-router-dom', () => ({ useNavigate: () => () => {} }), { virtual: true });

beforeEach(() => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) }));
});

const change = (element, value) => act(async () => { fireEvent.change(element, { target: { value } }); });

// Each parent has a different gene filled in, so the other gene must count as normal.
const crossOffspring = async (species, sire, dam) => {
  const { container } = render(<GeneticsCalculator API_BASE_URL="http://localhost" authToken="t" myAnimals={[]} />);
  const selects = () => [...container.querySelectorAll('select')];
  await change(selects().find(s => [...s.options].some(o => o.value === species)), species);
  const geneSelect = (locus, parent) => selects().filter(s => s.options[0]?.textContent.startsWith(`${locus} - `))[parent];
  for (const [parent, genes] of [sire, dam].entries()) {
    for (const [locus, genotype] of Object.entries(genes)) await change(geneSelect(locus, parent), genotype);
  }
  await act(async () => { fireEvent.click([...container.querySelectorAll('button')].find(b => /calculate offspring/i.test(b.textContent))); });
  return container.textContent.split(/calculate offspring/i).pop();
};

it.each([
  ['Mastomys', { W: 'W/w' }, { b: 'b/b' }, ['Agouti (Wild) Headspot', 'Agouti (Wild)', '50.00%'], ['Pied']],
  ['Gerbil', { a: 'a/a' }, { sp: 'Sp/ns' }, ['Golden Agouti Spotted', 'Golden Agouti', '50.00%'], ['LETHAL']],
  ['Ball Python', { pas: 'Pas/pas' }, { cl: 'Cl/cl' }, ['Pastel', '25.00%'], ['Super Pastel']],
])('%s: calculates a cross with one gene per parent', async (species, sire, dam, expected, unexpected) => {
  const text = await crossOffspring(species, sire, dam);
  expected.forEach(part => expect(text).toContain(part));
  unexpected.forEach(part => expect(text).not.toContain(part));
});

it('shows the other names of a colour with the offspring', async () => {
  const marten = { A: 'a/a', C: 'cm/cm' };
  const text = await crossOffspring('Fancy Rat', marten, marten);
  expect(text).toContain('Marten');
  expect(text).toContain('Devil');
});

it('shows the note of a rat that does not visually express Burmese', async () => {
  const text = await crossOffspring('Fancy Rat', { A: 'a/a', Bu: 'Bu/Bu' }, { A: 'a/a', C: 'C/C' });
  expect(text).toContain('Burmese present but does not visually express');
});
