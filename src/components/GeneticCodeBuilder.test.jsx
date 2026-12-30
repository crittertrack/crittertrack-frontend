import { fireEvent, render, screen } from '@testing-library/react';
import i18n from '../i18n';
import GeneticCodeBuilder from './GeneticCodeBuilder';

jest.mock('react-router-dom', () => ({ useNavigate: () => () => {} }), { virtual: true });

beforeAll(() => i18n.changeLanguage('en'));

const setup = (props) => {
  const onChange = jest.fn();
  const onSeedAppearance = jest.fn();
  render(<GeneticCodeBuilder value="" onChange={onChange} onSeedAppearance={onSeedAppearance} onPossibleHetsChange={() => {}} {...props} />);
  return { onChange, onSeedAppearance };
};
const text = (key) => i18n.t(`animalForm.appearance.genetics.${key}`);

test('picks gerbil genes and shows the colour before saving', () => {
  const { onChange } = setup({ species: 'Gerbil' });
  fireEvent.click(screen.getByText(text('add')));
  fireEvent.change(screen.getByLabelText(/\(a\)$/), { target: { value: 'a/a' } });
  fireEvent.change(screen.getByLabelText(/\(c\)$/), { target: { value: 'chm/chh' } });
  expect(screen.getByText('Siamese')).toBeTruthy();
  fireEvent.click(screen.getByText(text('saveGenetics')));
  expect(onChange).toHaveBeenCalledWith('a/a chm/chh');
});

test.each(['Mastomys', 'Natal Rats'])('typing a code by hand works for %s', (species) => {
  const { onChange } = setup({ species });
  fireEvent.click(screen.getByText(text('add')));
  fireEvent.click(screen.getByText(text('switchToManual')));
  const box = screen.getByLabelText(text('manualEntry'));
  fireEvent.change(box, { target: { value: 'b' } });
  expect(box.value).toBe('b');
  fireEvent.change(box, { target: { value: 'b/b w/W' } });
  expect(screen.getByText('Cinnamon Headspot')).toBeTruthy();
  fireEvent.click(screen.getByText(text('saveGenetics')));
  expect(onChange).toHaveBeenCalledWith('b/b W/w');
});

test('shows the saved colour, copies it to the appearance fields and forgets cancelled changes', () => {
  const { onChange, onSeedAppearance } = setup({ species: 'Gerbil', value: 'a/a Sp/ns' });
  expect(screen.getByText('Black Spotted')).toBeTruthy();
  fireEvent.click(screen.getByText(text('seedAppearance')));
  expect(onSeedAppearance).toHaveBeenCalledWith(expect.objectContaining({ color: 'Black', markings: 'Spotted' }));
  fireEvent.click(screen.getByText(text('editGenes')));
  fireEvent.change(screen.getByLabelText(/\(a\)$/), { target: { value: '' } });
  fireEvent.click(screen.getByText(i18n.t('animalForm.cancel')));
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText(text('editGenes')));
  expect(screen.getByLabelText(/\(a\)$/).value).toBe('a/a');
});
