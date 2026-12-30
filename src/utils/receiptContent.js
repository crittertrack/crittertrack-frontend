import { getDateLocale } from './dateLocale';
import i18n from '../i18n';
// Pure builder for the content of a Budget receipt (no PDF or network code, so it can be
// unit-tested). receiptPdf.js draws the result.

const TYPE_KEYS = ['sale', 'purchase', 'expense', 'income', 'gift'];
const typeLabel = (type) => (TYPE_KEYS.includes(type) ? i18n.t(`receipts.types.${type}`) : '');

const CATEGORY_KEYS = ['food', 'housing', 'medical', 'equipment', 'other'];
const categoryLabel = (category) => (CATEGORY_KEYS.includes(category) ? i18n.t(`receipts.categories.${category}`) : '');

export const formatReceiptAmount = (value, symbol = '$') => {
    const n = Number(value);
    return `${symbol}${(Number.isFinite(n) ? n : 0).toFixed(2)}`;
};

const formatReceiptDate = (value) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(getDateLocale(), { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
};

// Who the money went from and to, from the point of view of the user issuing the receipt.
export const getReceiptParties = (transaction, issuerName) => {
    const me = issuerName || i18n.t('receipts.seller');
    switch (transaction.type) {
        case 'sale':
            return { fromLabel: i18n.t('receipts.receivedFrom'), from: transaction.buyer || '', toLabel: i18n.t('receipts.issuedBy'), to: me };
        case 'purchase':
            return { fromLabel: i18n.t('receipts.paidTo'), from: transaction.seller || '', toLabel: i18n.t('receipts.paidBy'), to: me };
        case 'income':
            return { fromLabel: i18n.t('receipts.receivedBy'), from: me, toLabel: '', to: '' };
        default:
            return { fromLabel: i18n.t('receipts.paidBy'), from: me, toLabel: '', to: '' };
    }
};

export const buildReceiptContent = ({ transaction, issuerName = '', currencySymbol = '$' }) => {
    const isAnimal = transaction.type === 'sale' || transaction.type === 'purchase';
    const description = isAnimal
        ? [transaction.animalName, transaction.animalId ? `(${transaction.animalId})` : ''].filter(Boolean).join(' ') || i18n.t('receipts.animal')
        : (transaction.description || typeLabel(transaction.type) || i18n.t('receipts.item'));

    const details = [];
    if (!isAnimal && transaction.category) details.push([i18n.t('receipts.category'), categoryLabel(transaction.category) || transaction.category]);
    if (transaction.litterId) details.push([i18n.t('receipts.litter'), transaction.litterId]);
    if (transaction.notes) details.push([i18n.t('receipts.notes'), transaction.notes]);

    return {
        title: transaction.type === 'sale' || transaction.type === 'income' ? i18n.t('receipts.receipt') : i18n.t('receipts.paymentRecord'),
        number: transaction.receiptNumber || '',
        date: formatReceiptDate(transaction.date),
        typeLabel: typeLabel(transaction.type) || i18n.t('receipts.transaction'),
        description,
        parties: getReceiptParties(transaction, issuerName),
        details,
        total: formatReceiptAmount(transaction.price, currencySymbol),
        filename: `${transaction.receiptNumber || 'receipt'}.pdf`,
    };
};
