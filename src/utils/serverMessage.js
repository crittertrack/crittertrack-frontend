import i18n from '../i18n';
import { SERVER_MESSAGES, SERVER_MESSAGE_PATTERNS, SERVER_FAULT } from '../i18n/serverMessages';

const LANGUAGES = ['nl', 'fr'];
const FAULT = /^(Failed to|Error |Internal server|Could not|An error|Server error|Something )/i;

// Shows a backend sentence in the app language. Unknown sentences are returned unchanged.
export const serverMessage = (message, status) => {
    const index = LANGUAGES.indexOf((i18n.language || '').slice(0, 2));
    if (index < 0 || typeof message !== 'string') return message;
    const text = message.trim().replace(/\.$/, '');
    if (Object.prototype.hasOwnProperty.call(SERVER_MESSAGES, text)) return SERVER_MESSAGES[text][index];
    for (const [pattern, ...translations] of SERVER_MESSAGE_PATTERNS) {
        const match = text.match(pattern);
        if (match) return translations[index].replace(/\{(\d)\}/g, (_, n) => match[n]);
    }
    return status >= 500 && FAULT.test(text) ? SERVER_FAULT[index] : message;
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
