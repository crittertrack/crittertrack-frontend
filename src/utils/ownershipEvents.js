import i18n from '../i18n';
import { getCurrencySymbol } from './locationUtils';

const nameOf = (person) => (person ? person.name : i18n.t('ownership.gone'));
export const amount = (price, currency) => (price == null ? '' : `${currency ? getCurrencySymbol(currency) : ''}${Number(price).toFixed(2)}`);

/** One line per change of owner, sale and litter, in the shape the animal timeline uses. */
export const ownershipEvents = (ownership) => {
    if (!ownership) return [];
    const t = i18n.t.bind(i18n);
    // A sale through a transfer is known twice; show it once, on the line of the transfer.
    const day = (date) => String(date || '').slice(0, 10);
    const sales = [...ownership.sales];
    const saleOf = (h) => {
        const at = sales.findIndex((s) => h.type === 'sale' && s.seller?.id_public && s.seller.id_public === h.from?.id_public && s.price === h.price && day(s.date) === day(h.date));
        return at < 0 ? null : sales.splice(at, 1)[0];
    };
    const saleText = (s) => [s.price != null && t('ownership.price', { price: amount(s.price, s.currency) }), s.buyer && t('ownership.buyer', { name: s.buyer }), s.contact];
    const moves = ownership.history.map((h) => ({ ...h, sale: saleOf(h) }));
    return [
        ...moves.map((h) => ({
            id: `transfer-${h._id}`, type: 'ownership', date: h.date,
            title: t(h.type === 'share' ? 'shared.gotShare' : ['return', 'recall'].includes(h.type) ? 'ownership.wentBack' : 'ownership.moved', { from: nameOf(h.from), to: nameOf(h.to), percent: h.percent }),
            description: [...(h.sale ? saleText(h.sale) : [h.price != null && t('ownership.price', { price: amount(h.price) })]), h.notes].filter(Boolean).join(' · ') || undefined,
        })),
        ...sales.map((s, i) => ({
            id: `sale-by-${s.date}-${i}`, type: 'ownership', date: s.date,
            title: t('ownership.soldBy', { name: nameOf(s.seller) }),
            description: saleText(s).filter(Boolean).join(' · ') || undefined,
        })),
        ...ownership.litters.map((l) => ({
            id: `litter-${l.litter_id_public}`, type: 'breeding', date: l.date,
            title: l.born ? t('ownership.litterOf', { born: l.born }) : t('ownership.litter'),
            description: [l.litter_id_public, l.mateId_public && t('ownership.mate', { id: l.mateId_public })].filter(Boolean).join(' · ') || undefined,
        })),
    ];
};
