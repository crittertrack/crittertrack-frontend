import { moreText } from '../i18n';
import { SERVER_PATTERNS } from '../i18n/serverPatterns';

const FAULT = /^(Failed to|Error |Internal server|Could not|An error|Server error|Something )/i;

// Shows a backend sentence in the app language. Unknown sentences are returned unchanged.
// The texts are in i18n/more/<language>.js, by the English sentence without the final full stop.
// Not listed there on purpose: "Token expired", "Account suspended" and "Account banned". The app
// recognises an expired session and a suspension by that English text (useAppAuth.ts, AuthView.jsx).
export const serverMessage = (message, status) => {
    const { server, serverPatterns, serverFault } = moreText();
    if (!server || typeof message !== 'string') return message;
    const text = message.trim().replace(/\.$/, '');
    if (Object.prototype.hasOwnProperty.call(server, text)) return server[text];
    for (let i = 0; i < SERVER_PATTERNS.length; i += 1) {
        const match = serverPatterns[i] && text.match(SERVER_PATTERNS[i]);
        if (match) return serverPatterns[i].replace(/\{(\d)\}/g, (_, n) => match[n]);
    }
    return status >= 500 && FAULT.test(text) ? serverFault : message;
};

// Used by apiClient, so every screen that shows an error gets the translated text.
export const translateApiError = (error) => {
    const { data, status } = error?.response || {};
    if (data && typeof data === 'object') {
        if (typeof data.message === 'string') data.message = serverMessage(data.message, status);
        if (typeof data.error === 'string') data.error = serverMessage(data.error, status);
    }
    if (typeof error?.message === 'string') error.message = serverMessage(error.message, status);
    return error;
};
