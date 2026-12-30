import i18n from '../i18n';
import { contractFacts } from './contractPdf';

test('a contract shows the full variety, and the colour of the first contracts', () => {
    const t = i18n.getFixedT('en');
    const varietyIn = (animal) => contractFacts({ animal: { name: 'Pip', ...animal } }, t, 'en').find(([label]) => label === 'Variety')?.[1];
    expect(varietyIn({ variety: 'Black Broken Satin' })).toBe('Black Broken Satin');
    expect(varietyIn({ color: 'Black' })).toBe('Black');
    expect(varietyIn({})).toBeUndefined();
});
