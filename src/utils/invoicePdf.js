import i18n from '../i18n';
import { pdfFont } from './pdfFont';
import { buildInvoiceContent } from './invoiceContent';

export const generateInvoicePdf = async ({ transaction, issuerName, currencySymbol }) => {
    const { default: JsPdf } = await import('jspdf');
    const content = buildInvoiceContent({ transaction, issuerName, currencySymbol });

    const doc = new JsPdf({ orientation: 'portrait', unit: 'mm', format: 'a5' });
    const { family, clean } = await pdfFont(doc, content, i18n.language);
    const text = (value, ...place) => doc.text(clean(value), ...place);
    const split = (value, width) => doc.splitTextToSize(clean(value), width);
    const left = 15, right = 133;
    let y = 22;
    doc.setFont(family, 'bold'); doc.setFontSize(20);
    text(content.title, left, y);
    doc.setFontSize(10); doc.setFont(family, 'normal');
    if (content.number) text(i18n.t('receipts.number', { number: content.number }), right, y, { align: 'right' });
    y += 7;
    if (content.date) text(content.date, left, y);
    text(content.typeLabel, right, y, { align: 'right' });
    y += 4;
    doc.setDrawColor(180); doc.line(left, y, right, y); y += 9;

    const { parties } = content;
    const partyLine = (label, value) => { if (!label) return; doc.setFont(family,'bold'); text(`${label}:`, left, y); doc.setFont(family,'normal'); text(value || '-', left+32, y); y += 6; };
    partyLine(parties.fromLabel, parties.from);
    partyLine(parties.toLabel, parties.to);
    y += 4;
    doc.setFont(family,'bold'); text(i18n.t('receipts.description'), left, y); text(i18n.t('receipts.amount'), right, y, { align: 'right' }); y += 2;
    doc.line(left, y, right, y); y += 6;
    doc.setFont(family,'normal');
    doc.text(split(content.description, 88), left, y);
    text(content.total, right, y, { align: 'right' });
    y += Math.max(1, split(content.description, 88).length) * 5 + 3;
    doc.setFont(family,'bold'); text(i18n.t('receipts.total'), left, y); text(content.total, right, y, { align: 'right' }); y += 6;
    text(i18n.t('receipts.paid'), left, y); text(content.totalPaid, right, y, { align: 'right' }); y += 6;
    text(i18n.t('receipts.balanceDue'), left, y); text(content.balanceDue, right, y, { align: 'right' }); y += 6;
    text(i18n.t('receipts.statusLabel'), left, y); text(content.statusLabel, right, y, { align: 'right' });

    return { blob: doc.output('blob'), filename: content.filename };
};
