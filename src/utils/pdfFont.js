import regularFont from '../assets/fonts/OpenSans_400Regular.ttf';
import boldFont from '../assets/fonts/OpenSans_700Bold.ttf';

// The font inside jsPDF only knows Western European letters; others lose their accent or become "?".
const WINDOWS_1252 = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const isWestern = (char) => char === '\n' || (char >= ' ' && char <= 'ÿ') || WINDOWS_1252.includes(char);

export const printable = (value) => [...String(value ?? '').normalize('NFC')].map((char) => {
    if (isWestern(char)) return char;
    if (char === 'ł') return 'l';
    if (char === 'Ł') return 'L';
    if (char === '≥') return '>=';
    if (char === '≤') return '<=';
    const plain = char.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    return plain && [...plain].every((c) => c >= ' ' && c <= 'ÿ') ? plain : '?';
}).join('');

const inOpenSans = (char) => isWestern(char) || (char >= '\u0100' && char <= '\u017f') || (char >= '\u0400' && char <= '\u045f') || (char >= '\u0386' && char <= '\u03ce');
const printableOpenSans = (value) => [...String(value ?? '').normalize('NFC')].map((char) => (inOpenSans(char) ? char : printable(char))).join('');

const readFont = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Font not loaded: ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
};

/**
 * The font for a PDF: { family, clean }. Open Sans is only downloaded when the language or the content
 * has letters the built-in font does not know (Polish, Czech, Greek, Cyrillic).
 */
export const pdfFont = async (doc, content, language) => {
    const text = JSON.stringify(content) || '';
    if (language === 'pl' || [...text].some((char) => !isWestern(char) && inOpenSans(char))) {
        try {
            const files = await Promise.all([readFont(regularFont), readFont(boldFont)]);
            ['normal', 'bold'].forEach((style, i) => {
                doc.addFileToVFS(`OpenSans-${style}.ttf`, files[i]);
                doc.addFont(`OpenSans-${style}.ttf`, 'OpenSans', style);
            });
            return { family: 'OpenSans', clean: printableOpenSans };
        } catch (error) {
            console.error('PDF font not available, using the built-in one:', error); // e.g. offline
        }
    }
    return { family: 'helvetica', clean: printable };
};
