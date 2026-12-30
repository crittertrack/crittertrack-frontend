import { formatDate } from './dateFormatter';
import { getDateLocale } from './dateLocale';
import i18n from '../i18n';

const LEFT = 15;
const RIGHT = 195;
const BOTTOM = 280;
const DATE_WIDTH = 48;

// The built-in PDF font only knows Western European letters; others lose their accent or become "?".
const WINDOWS_1252 = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
export const printable = (value) => [...String(value ?? '').normalize('NFC')].map((char) => {
    if (char === '\n' || (char >= ' ' && char <= 'ÿ') || WINDOWS_1252.includes(char)) return char;
    if (char === 'ł') return 'l';
    if (char === 'Ł') return 'L';
    if (char === '≥') return '>=';
    if (char === '≤') return '<=';
    const plain = char.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    return plain && [...plain].every((c) => c >= ' ' && c <= 'ÿ') ? plain : '?';
}).join('');

/** Draws the overview on A4 and returns { blob, filename }. */
export const generateVetReportPdf = async (report) => {
    const { default: JsPdf } = await import('jspdf');
    const doc = new JsPdf({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    let y = 20;

    const font = (size, style = 'normal', color = 30) => {
        doc.setFont('helvetica', style);
        doc.setFontSize(size);
        doc.setTextColor(color);
    };
    const room = (height) => {
        if (y + height <= BOTTOM) return;
        doc.addPage();
        y = 18;
    };
    // Long text is written line by line, so it can continue on the next page.
    const write = (value, x, width, lineHeight = 4.8) => {
        doc.splitTextToSize(printable(value), width).forEach((line) => {
            room(lineHeight);
            doc.text(line, x, y);
            y += lineHeight;
        });
    };
    const heading = (title) => {
        room(20);
        y += 4;
        font(12, 'bold');
        doc.text(printable(title), LEFT, y);
        y += 1.8;
        doc.setDrawColor(180);
        doc.setLineWidth(0.2);
        doc.line(LEFT, y, RIGHT, y);
        y += 5;
    };
    const pair = (label, value) => {
        const lines = doc.splitTextToSize(printable(label), DATE_WIDTH - 3);
        room(lines.length * 4.8);
        font(10, 'bold');
        doc.text(lines, LEFT, y);
        const start = y;
        const page = doc.getNumberOfPages();
        font(10);
        write(value, LEFT + DATE_WIDTH, RIGHT - LEFT - DATE_WIDTH);
        if (doc.getNumberOfPages() === page) y = Math.max(y, start + lines.length * 4.8);
    };

    font(18, 'bold');
    doc.text(printable(report.title), LEFT, y);
    y += 8;
    font(13, 'bold');
    write(report.name, LEFT, RIGHT - LEFT, 6);
    font(9, 'normal', 100);
    write(report.made, LEFT, RIGHT - LEFT);
    y += 3;
    report.basics.forEach(({ label, value }) => pair(label, value));

    if (report.question) {
        heading(i18n.t('vetReport.question'));
        font(10);
        write(report.question, LEFT, RIGHT - LEFT);
    }

    const chart = ({ points, unit }) => {
        const height = 38;
        room(height + 14);
        const x0 = LEFT + 16;
        const top = y;
        const values = points.map((p) => p.value);
        const times = points.map((p) => new Date(p.date).getTime());
        const [low, high] = [Math.min(...values), Math.max(...values)];
        const margin = (high - low) * 0.1 || Math.max(high * 0.1, 1);
        const min = Math.max(0, low - margin);
        const max = high + margin;
        const px = (time) => x0 + ((time - times[0]) / (times[times.length - 1] - times[0])) * (RIGHT - x0 - 2);
        const py = (value) => top + height - ((value - min) / (max - min)) * height;
        const number = (value) => value.toLocaleString(getDateLocale(), { maximumFractionDigits: max - min < 5 ? 2 : 0 });
        doc.setLineWidth(0.1);
        doc.setDrawColor(215);
        font(8, 'normal', 100);
        [min, (min + max) / 2, max].forEach((value) => {
            doc.line(x0, py(value), RIGHT, py(value));
            doc.text(printable(`${number(value)} ${unit}`), x0 - 2, py(value) + 1, { align: 'right' });
        });
        doc.setDrawColor(42, 120, 214);
        doc.setFillColor(42, 120, 214);
        doc.setLineWidth(0.6);
        points.slice(1).forEach((point, i) => doc.line(px(times[i]), py(points[i].value), px(times[i + 1]), py(point.value)));
        if (points.length <= 40) points.forEach((point, i) => doc.circle(px(times[i]), py(point.value), 0.9, 'F'));
        doc.text(printable(formatDate(points[0].date)), x0, top + height + 5);
        doc.text(printable(formatDate(points[points.length - 1].date)), RIGHT, top + height + 5, { align: 'right' });
        y = top + height + 12;
    };

    report.sections.forEach((section) => {
        heading(section.title);
        if (section.points && new Set(section.points.map((p) => p.date)).size > 1) chart(section);
        if (section.note) {
            font(9, 'normal', 100);
            write(section.note, LEFT, RIGHT - LEFT);
            y += 1;
        }
        (section.facts || []).forEach(({ label, value }) => pair(label, value));
        (section.rows || []).forEach(({ date, title, details }) => {
            room(5);
            font(10);
            if (date) doc.text(printable(date), LEFT, y);
            font(10, 'bold');
            write(title, LEFT + DATE_WIDTH, RIGHT - LEFT - DATE_WIDTH);
            if (details) {
                font(10);
                write(details, LEFT + DATE_WIDTH, RIGHT - LEFT - DATE_WIDTH);
            }
            y += 1;
        });
    });

    if (report.empty.length) {
        room(16);
        y += 4;
        font(10);
        write(i18n.t('vetReport.nothingRecorded', { list: report.empty.join(', ') }), LEFT, RIGHT - LEFT);
    }

    const pages = doc.getNumberOfPages();
    for (let page = 1; page <= pages; page += 1) {
        doc.setPage(page);
        font(8, 'normal', 120);
        doc.text(printable(report.footer), LEFT, 289);
        doc.text(`${page} / ${pages}`, RIGHT, 289, { align: 'right' });
    }
    return { blob: doc.output('blob'), filename: report.filename };
};
