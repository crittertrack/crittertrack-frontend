import i18n from '../i18n';
import { parseLocalDate } from './dateFormatter';
import { pdfFont } from './pdfFont';

const LEFT = 20;
const RIGHT = 190;
const BOTTOM = 275;
const LABEL_WIDTH = 45;

const dayIn = (date, lang) => parseLocalDate(date).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' });

export const contractPrice = (contract, lang = i18n.language) => {
    if (!(contract.price > 0)) return '';
    return contract.currency ? Number(contract.price).toLocaleString(lang, { style: 'currency', currency: contract.currency }) : Number(contract.price).toFixed(2);
};

/** Name, species, sex, birth date, variety and chip of the animal, in the language of `t`. */
export const contractFacts = (contract, t, lang) => {
    const { animal } = contract;
    const species = i18n.getResource(lang, 'translation', 'speciesNames')?.[animal.species] || animal.species;
    return [
        [t('contracts.animal'), [animal.name, contract.animalId_public && `(${contract.animalId_public})`].filter(Boolean).join(' ')],
        [t('contracts.species'), species],
        [t('contracts.gender'), animal.gender && t(`animalList.${animal.gender.toLowerCase()}`, { defaultValue: animal.gender })],
        [t('contracts.born'), animal.birthDate && dayIn(animal.birthDate, lang)],
        [t('contracts.variety'), animal.variety || animal.color],
        [t('contracts.chip'), animal.microchipNumber],
        [t('contracts.price'), contractPrice(contract, lang)],
    ].filter(([, value]) => value);
};

/** The whole contract in its own language, on A4. On paper (`contract.paper`) there is room to sign. */
export const generateContractPdf = async (contract) => {
    const { default: JsPdf } = await import('jspdf');
    const doc = new JsPdf({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const lang = contract.language;
    await i18n.loadLanguages(lang); // it can be another language than the app is in
    const t = i18n.getFixedT(lang);
    const { family, clean } = await pdfFont(doc, contract, lang);
    let y = 25;
    const font = (size, style = 'normal', color = 30) => { doc.setFont(family, style); doc.setFontSize(size); doc.setTextColor(color); };
    const room = (height) => { if (y + height > BOTTOM) { doc.addPage(); y = 22; } };
    const write = (value, x, width, height = 5.4) => doc.splitTextToSize(clean(value), width).forEach((line) => { room(height); doc.text(line, x, y); y += height; });
    const heading = (title) => { room(20); y += 5; font(12, 'bold'); doc.text(clean(title), LEFT, y); y += 7; };
    const pair = (label, value) => { room(6); font(10.5, 'bold'); doc.text(clean(label), LEFT, y); font(10.5); write(value, LEFT + LABEL_WIDTH, RIGHT - LEFT - LABEL_WIDTH); };
    const person = ({ name, id_public: id }) => (id && id !== name ? `${name} (${id})` : name);

    font(18, 'bold');
    write(t('contracts.pdfTitle'), LEFT, RIGHT - LEFT, 9);
    y += 2;
    pair(t('contracts.previousOwner'), person(contract.from));
    pair(t('contracts.newOwner'), person(contract.to));
    if (contract.createdAt) pair(t('contracts.madeOn'), dayIn(contract.createdAt, lang));
    heading(t('contracts.aboutAnimal'));
    contractFacts(contract, t, lang).forEach(([label, value]) => pair(label, value));
    heading(t('contracts.agreements'));
    font(10.5);
    contract.clauses.forEach(({ text }, i) => {
        room(5.4);
        doc.text(`${i + 1}.`, LEFT, y);
        write(text, LEFT + 8, RIGHT - LEFT - 8);
        y += 1.5;
    });
    if (contract.extra) {
        if (contract.clauses.length) y += 2;
        write(contract.extra, LEFT, RIGHT - LEFT);
    }

    if (contract.paper) {
        room(62);
        y += 12;
        font(10.5, 'bold');
        doc.text(clean(t('contracts.previousOwner')), LEFT, y);
        doc.text(clean(t('contracts.newOwner')), 110, y);
        font(10.5);
        doc.setDrawColor(120);
        doc.setLineWidth(0.2);
        ['signName', 'signAddress', 'signDate', 'signature'].forEach((key) => {
            y += key === 'signature' ? 17 : 11;
            [LEFT, 110].forEach((x) => { font(9, 'normal', 90); doc.text(clean(t(`contracts.${key}`)), x, y - 0.8); doc.line(x + 26, y, x + 78, y); });
        });
    } else {
        y += 6;
        font(10.5, 'bold');
        const people = { from: contract.from.name, to: contract.to.name };
        if (contract.agreedAt) write(t('contracts.pdfAgreed', { ...people, sent: dayIn(contract.createdAt, lang), date: new Date(contract.agreedAt).toLocaleString(lang, { dateStyle: 'long', timeStyle: 'short' }) }), LEFT, RIGHT - LEFT);
        else write(t(contract.status === 'void' ? 'contracts.pdfVoid' : 'contracts.pdfOpen', people), LEFT, RIGHT - LEFT);
        if (contract.status === 'ended') write(t('contracts.pdfEnded', { date: dayIn(contract.endedAt, lang) }), LEFT, RIGHT - LEFT);
    }

    const pages = doc.getNumberOfPages();
    for (let page = 1; page <= pages; page += 1) {
        doc.setPage(page);
        font(8, 'normal', 120);
        doc.text(clean(t('contracts.pdfFooter')), LEFT, 288);
        doc.text(`${page} / ${pages}`, RIGHT, 288, { align: 'right' });
    }
    const file = `${t('contracts.fileName')}-${contract.animal.name || contract.animalId_public}`.replace(/[\\/:*?"<>|\s]+/g, '-');
    return { blob: doc.output('blob'), filename: `${file}.pdf` };
};
