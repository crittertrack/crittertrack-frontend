import i18n from '../i18n';
import { notificationText, notificationStatusLabel } from './notificationText';

beforeEach(() => i18n.changeLanguage('nl'));
afterAll(() => i18n.changeLanguage('en'));

// One example of every sentence the backend can store.
const CASES = [
    ['breeder_request', 'Jo has listed you as the breeder of Red Mimi (CTC12).', 'Jo heeft jou opgegeven als fokker van Red Mimi (CTC12).'],
    ['breeder_request', 'Your breeder request for Mimi was acknowledged.', 'Je verzoek voor Mimi (fokker) is gezien.'],
    ['breeder_request', 'Your parent request for Mimi was not approved.', 'Je verzoek voor Mimi (ouder) is niet goedgekeurd.'],
    ['breeder_request', 'Your breeder request for Mimi was approved.', 'Je verzoek voor Mimi (fokker) is goedgekeurd.'],
    ['owner_request', 'Jo has listed you as the owner of Mimi (CTC12).', 'Jo heeft jou opgegeven als eigenaar van Mimi (CTC12).'],
    ['parent_request', 'Jo has used your animal Baco (CTC1) as the sire (father) of Mimi (CTC12).', 'Jo heeft jouw dier Baco (CTC1) opgegeven als vader van Mimi (CTC12).'],
    ['parent_request', 'Your dam request for Mimi was rejected and the link was removed.', 'Je verzoek voor Mimi (moeder) is geweigerd en de koppeling is verwijderd.'],
    ['transfer_request', 'Jo wants to transfer Mimi (CTC12) to you.', 'Jo wil Mimi (CTC12) aan jou overdragen.'],
    ['transfer_request', 'Jo wants to return Mimi (CTC12) to you.', 'Jo wil Mimi (CTC12) aan jou teruggeven.'],
    ['transfer_request', 'New transfer request for Mimi from unknown', 'Nieuw overdrachtsverzoek voor Mimi van onbekend'],
    ['transfer_accepted', 'Your animal transfer for Mimi (CTC12) has been accepted.', 'Je overdracht van Mimi (CTC12) is geaccepteerd.'],
    ['transfer_declined', 'Your animal transfer for Mimi has been declined.', 'Je overdracht van Mimi is geweigerd.'],
    ['transfer_cancelled', 'Transfer for Mimi was withdrawn by the sender.', 'De overdracht van Mimi is ingetrokken door de afzender.'],
    ['animal_returned', 'Animal Mimi (CTC12) has been returned to you.', 'Mimi (CTC12) is aan jou teruggegeven.'],
    ['animal_recalled', 'Jo has recalled Mimi. The animal has been returned to their collection.', 'Jo heeft Mimi teruggehaald. Het dier staat weer in de collectie van Jo.'],
    ['litter_assignment', 'Your male "Baco" (CTC1) was assigned as a sire in a new litter (CTL5) created by Jo (CTU2).', 'Jouw dier "Baco" (CTC1) is opgegeven als vader van een nieuw nest (CTL5), aangemaakt door Jo (CTU2).'],
    ['litter_assignment', 'Mimi (CTC12) was removed as the dam of litter CTL5 by its owner.', 'Mimi (CTC12) is door de eigenaar verwijderd als moeder van nest CTL5.'],
    ['show_reminder', 'Entries for "Noordshow" close tomorrow.', 'De inschrijving voor "Noordshow" sluit morgen.'],
    ['show_reminder', 'Entries for "Noordshow" close in 7 days.', 'De inschrijving voor "Noordshow" sluit over 7 dagen.'],
    ['admin_notice', 'Do you breed animals? Set your breeding status, so others can find you in the breeder directory.', 'Fok je dieren? Stel je fokstatus in, dan kunnen anderen je vinden in het fokkersregister.'],
    ['show_reminder', '"Noordshow" is tomorrow.', '"Noordshow" is morgen.'],
    ['mating_reminder', "Your planned mating CTL5 between Baco and Mimi is scheduled for today. Don't forget to record the outcome!", 'Je geplande dekking CTL5 tussen Baco en Mimi staat voor vandaag gepland. Vergeet niet het resultaat vast te leggen!'],
    ['mating_reminder', "Your planned mating between Baco and Mimi is scheduled for today. Don't forget to record the outcome!", 'Je geplande dekking tussen Baco en Mimi staat voor vandaag gepland. Vergeet niet het resultaat vast te leggen!'],
    ['new_rating', 'Jo gave you 1 star.', 'Jo gaf je 1 ster.'],
    ['new_rating', 'Jo gave you 5 stars: "Lovely\nmice"', 'Jo gaf je 5 sterren: "Lovely\nmice"'],
    ['bug_report_update', 'Your Feature Request report has been marked as In Progress. Note: Soon!', 'Je melding "Verzoek om functie" heeft nu de status In behandeling. Opmerking: Soon!'],
    ['report_status_update', 'Your Animal report (#A1B2C3) has been marked as Resolved.', 'Je melding "Dier" (#A1B2C3) heeft nu de status Opgelost.'],
    ['report_feedback', 'The moderation team added feedback to your Bug report (#A1B2C3): "Thanks"', 'Het moderatieteam heeft gereageerd op je melding "Fout in de app" (#A1B2C3): "Thanks"'],
    ['account_suspended', 'Your account has been suspended for 7 days. Reason: Spam', 'Je account is 7 dagen geschorst. Reden: Spam'],
    ['account_suspended', 'Your account has been suspended.', 'Je account is geschorst.'],
    ['account_suspended', 'Your account has been automatically suspended after receiving 3 warnings.', 'Je account is automatisch geschorst na 3 waarschuwingen.'],
    ['account_banned', 'Your account has been permanently banned. Reason: Spam', 'Je account is permanent geblokkeerd. Reden: Spam'],
    ['moderator_warning', 'You have received a warning from the moderation team: Spam', 'Je hebt een waarschuwing gekregen van het moderatieteam. Reden: Spam'],
    ['moderator_warning', 'You have received a warning from the moderation team.', 'Je hebt een waarschuwing gekregen van het moderatieteam.'],
    ['moderator_message', 'Your account restriction has been lifted. You may now log in and use CritterTrack normally.', 'De beperking op je account is opgeheven. Je kunt weer inloggen en CritterTrack gewoon gebruiken.'],
    ['moderator_message', 'A warning on your account has been lifted by the moderation team.', 'Het moderatieteam heeft een waarschuwing op je account ingetrokken.'],
    ['content_edited', 'A moderator has edited your profile. Changes: Bio was removed. Reason: Content policy violation', 'Een beheerder heeft je profiel aangepast. Wijzigingen: Bio verwijderd. Reden: Overtreding van de inhoudsregels'],
    ['content_edited', 'An admin has edited your animal "Mimi". Changes: Eye Color was edited, Breeder Id_public was removed. Reason: Typo', 'Een beheerder heeft je dier "Mimi" aangepast. Wijzigingen: Oogkleur aangepast, Fokker verwijderd. Reden: Typo'],
    ['content_edited', 'An admin has updated your animal "Mimi". Reason: Typo', 'Een beheerder heeft je dier "Mimi" bijgewerkt. Reden: Typo'],
    ['content_edited', 'An admin has assigned the animal "Mimi" to your account. Reason: Typo', 'Een beheerder heeft het dier "Mimi" aan je account toegewezen. Reden: Typo'],
    ['content_edited', 'An admin has assigned the animal "Mimi" to your account as a full transfer and made the following changes: Name was edited. Reason: Typo', 'Een beheerder heeft het dier "Mimi" als volledige overdracht aan je account toegewezen. Wijzigingen: Naam aangepast. Reden: Typo'],
    ['content_edited', 'An admin has transferred your animal "Mimi" to another owner. It will now appear in your Sold Animals archive. Reason: Typo', 'Een beheerder heeft je dier "Mimi" aan een andere eigenaar overgedragen. Het staat nu in je archief met verkochte dieren. Reden: Typo'],
    ['content_edited', 'An admin has transferred your animal "Mimi" to another owner. Reason: Typo', 'Een beheerder heeft je dier "Mimi" aan een andere eigenaar overgedragen. Reden: Typo'],
    ['content_edited', 'An admin has transferred your animal "Mimi" to Dr. Anna (CTU2). It will now appear in your Sold Animals archive.', 'Een beheerder heeft je dier "Mimi" overgedragen aan Dr. Anna (CTU2). Het staat nu in je archief met verkochte dieren.'],
];

test.each(CASES)('%s: %s', (type, message, expected) => {
    expect(notificationText({ type, message })).toBe(expected);
});

test('every sentence has a complete version in every other language', async () => {
    for (const lang of ['fr', 'de', 'it', 'es', 'pl', 'en']) {
        await i18n.changeLanguage(lang);
        CASES.forEach(([type, message]) => {
            expect(notificationText({ type, message })).not.toMatch(/notifications\.text|\{\{|undefined/);
        });
    }
});

test('text written by people is left alone', () => {
    const text = 'Please rename your animal. Reason: see our rules.';
    expect(notificationText({ type: 'moderator_message', message: text })).toBe(text);
    expect(notificationText({ type: 'broadcast', message: 'Your account has been suspended.' })).toBe('Your account has been suspended.');
    expect(notificationText({ type: 'transfer_request', message: 'Something new' })).toBe('Something new');
});

test('names with special characters are kept as typed', () => {
    expect(notificationText({ type: 'transfer_request', message: 'A & "B" $& {{x}} wants to transfer D\'Or (CTC1) to you.' }))
        .toBe('A & "B" $& {{x}} wil D\'Or (CTC1) aan jou overdragen.');
});

test('translates the status word', () => {
    expect(notificationStatusLabel('approved')).toBe('goedgekeurd');
    expect(notificationStatusLabel(undefined)).toBe(undefined);
});
