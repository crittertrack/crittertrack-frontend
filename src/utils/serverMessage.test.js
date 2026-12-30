import i18n from '../i18n';
import { serverMessage, translateApiError } from './serverMessage';
import { SERVER_MESSAGES } from '../i18n/serverMessages';

beforeEach(() => i18n.changeLanguage('nl'));
afterAll(() => i18n.changeLanguage('en'));

test('translates a known sentence, with or without the final full stop', () => {
    expect(serverMessage('Animal not found')).toBe('Dier niet gevonden.');
    expect(serverMessage('Animal not found.')).toBe('Dier niet gevonden.');
});

test('keeps names and numbers in sentences with a variable part', () => {
    expect(serverMessage('Merged "$1 & Co" into "Mimi".')).toBe('"$1 & Co" is samengevoegd met "Mimi".');
    expect(serverMessage('This dose has already been snoozed 3 times.')).toBe('Deze dosis is al 3 keer uitgesteld.');
});

test('hides technical server faults, but only for 5xx answers', () => {
    expect(serverMessage('Failed to fetch litters', 500)).toMatch(/^Er ging iets mis op de server/);
    expect(serverMessage('Failed to do something new', 400)).toBe('Failed to do something new');
});

test('unknown text and English are left alone', () => {
    expect(serverMessage('Brand new sentence.', 400)).toBe('Brand new sentence.');
    expect(serverMessage(undefined)).toBe(undefined);
    i18n.changeLanguage('en');
    expect(serverMessage('Failed to fetch litters', 500)).toBe('Failed to fetch litters');
});

test('texts the app recognises itself are never translated', () => {
    ['Token expired.', 'Account suspended: Spam Expires in 3 hours ExpiryTimestamp: 1', 'Account banned: Spam (IP Ban)', 'Account banned.']
        .forEach((text) => expect(serverMessage(text, 403)).toBe(text));
});

test('every sentence has a Dutch and a French version', () => {
    Object.entries(SERVER_MESSAGES).forEach(([key, value]) => {
        expect(key.endsWith('.')).toBe(false);
        expect(value.filter(Boolean)).toHaveLength(2);
    });
});

test('translates an axios error in place and keeps its other data', () => {
    const error = { message: 'Request failed with status code 404', response: { status: 404, data: { message: 'Litter not found', code: 7 } } };
    expect(translateApiError(error)).toBe(error);
    expect(error.response.data).toEqual({ message: 'Nest niet gevonden.', code: 7 });
    expect(error.message).toBe('De aanvraag is mislukt (code 404).');
});
