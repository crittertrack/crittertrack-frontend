// Texts that are looked up by their exact English sentence. Loaded together with the locale file.
export default {
    // Messages from the backend, without the final full stop (see utils/serverMessage.js)
    server: {
        "Choose at least one part of the calendar": "Wähle mindestens einen Bereich des Kalenders.",
        "Choose at least one filter first": "Wähle zuerst mindestens einen Filter.",
        "You have already saved this search": "Du hast diese Suche schon gespeichert.",
        "You can save at most 10 searches": "Du kannst höchstens 10 Suchen speichern.",
        "This search no longer exists": "Diese Suche gibt es nicht mehr.",
        "Fill in the name of the sitter": "Trag den Namen des Tiersitters ein.",
        "Choose a first and a last day": "Wähle einen ersten und einen letzten Tag.",
        "The last day is in the past": "Der letzte Tag ist schon vorbei.",
        "A link can be used for at most 90 days": "Ein Link kann höchstens 90 Tage gelten.",
        "Choose at least one enclosure": "Wähle mindestens ein Gehege.",
        "This link no longer exists": "Diesen Link gibt es nicht mehr.",
        "You can have at most 10 active links": "Du kannst höchstens 10 aktive Links haben.",
        "This link has been stopped": "Dieser Link wurde beendet.",
        "This link no longer works. Ask the owner of the animals for a new one": "Dieser Link funktioniert nicht mehr. Bitte den Besitzer der Tiere um einen neuen.",
        "You can only tick things off on the day itself": "Abhaken kannst du nur am Tag selbst.",
        "This task has been changed. Look at the list again": "Diese Aufgabe wurde geändert. Sieh dir die Liste noch einmal an.",
        "It is too early for this dose": "Für diese Gabe ist es noch zu früh.",
        "Write a message first": "Schreib zuerst eine Nachricht.",
        "You have sent a lot of messages today. Call the owner if it is urgent": "Du hast heute schon viele Nachrichten geschickt. Ruf den Besitzer an, wenn es dringend ist.",
        "Choose a CSV or Excel file":
            "CSV- oder Excel-Datei auswählen.",
        "No rows were found in this file. The first row must have the names of the columns":
            "In dieser Datei wurden keine Zeilen gefunden. Die erste Zeile muss die Namen der Spalten enthalten.",
        "This file is too large. The maximum is 5 MB":
            "Diese Datei ist zu groß. Höchstens 5 MB sind erlaubt.",
        "The file could not be read":
            "Die Datei konnte nicht gelesen werden.",
        "The import could not be checked. Try again":
            "Der Import konnte nicht geprüft werden. Versuche es noch einmal.",
        "The import stopped halfway. You can start it again: animals that were already added are skipped":
            "Der Import wurde mittendrin abgebrochen. Du kannst ihn noch einmal starten: Tiere, die schon hinzugefügt wurden, werden übersprungen.",
        "Login failed. Please check your email and password, and try again. If the user counter does not show a count, server might be down for maintenance":
            "Die Anmeldung ist fehlgeschlagen. Bitte prüfe E-Mail-Adresse und Passwort und versuche es noch einmal. Wenn der Nutzerzähler keine Zahl zeigt, wird der Server vielleicht gerade gewartet.",
        "System is under maintenance. Please check back later":
            "Das System wird gerade gewartet. Bitte schau später noch einmal vorbei.",
        "Login blocked: This IP address has been banned from accessing your account":
            "Anmeldung blockiert: Diese IP-Adresse ist für dein Konto gesperrt.",
        "This IP address has been banned from creating accounts":
            "Diese IP-Adresse darf keine Konten erstellen.",
        "Invalid credentials: User not found":
            "Falsche Anmeldedaten: Konto nicht gefunden.",
        "Invalid credentials: Password reset required":
            "Falsche Anmeldedaten: Das Passwort muss zurückgesetzt werden.",
        "Invalid credentials: Password mismatch":
            "Falsche Anmeldedaten: Das Passwort stimmt nicht.",
        "Invalid email format":
            "Die E-Mail-Adresse ist ungültig.",
        "User not found":
            "Nutzer nicht gefunden.",
        "User profile not found":
            "Nutzerprofil nicht gefunden.",
        "Email, password, and personal name are required":
            "E-Mail-Adresse, Passwort und Name sind Pflichtangaben.",
        "Email, password, and personal name are required for registration":
            "Für die Registrierung sind E-Mail-Adresse, Passwort und Name nötig.",
        "Email and verification code are required":
            "E-Mail-Adresse und Bestätigungscode sind Pflichtangaben.",
        "Email is required":
            "Die E-Mail-Adresse ist eine Pflichtangabe.",
        "Email and password are required for login":
            "Zum Anmelden brauchst du E-Mail-Adresse und Passwort.",
        "Email, token, and new password are required":
            "E-Mail-Adresse, Code und neues Passwort sind Pflichtangaben.",
        "No pending verification found for this email":
            "Für diese E-Mail-Adresse gibt es keine offene Bestätigung.",
        "Email already in use":
            "Die E-Mail-Adresse wird schon verwendet.",
        "Email address is already in use":
            "Diese E-Mail-Adresse wird schon verwendet.",
        "Email address is already in use by another account":
            "Diese E-Mail-Adresse wird schon von einem anderen Konto verwendet.",
        "Email already registered and verified":
            "Die E-Mail-Adresse ist schon registriert und bestätigt.",
        "Email already verified":
            "Die E-Mail-Adresse ist schon bestätigt.",
        "Enter the 6-digit verification code":
            "Gib den 6-stelligen Bestätigungscode ein.",
        "Failed to change password":
            "Das Passwort konnte nicht geändert werden.",
        "Password must be at least 6 characters long":
            "Das Passwort muss mindestens 6 Zeichen lang sein.",
        "Password is required":
            "Das Passwort ist eine Pflichtangabe.",
        "Password required":
            "Passwort erforderlich.",
        "Invalid password":
            "Falsches Passwort.",
        "2FA not enabled for this account":
            "2FA ist für dieses Konto nicht eingeschaltet.",
        "2FA code is required":
            "Der 2FA-Code ist eine Pflichtangabe.",
        "No valid 2FA code found. Please request a new code":
            "Kein gültiger 2FA-Code gefunden. Bitte fordere einen neuen Code an.",
        "Invalid 2FA code":
            "Falscher 2FA-Code.",
        "New email address is required":
            "Die neue E-Mail-Adresse ist eine Pflichtangabe.",
        "New email must be different from current email":
            "Die neue E-Mail-Adresse muss sich von der aktuellen unterscheiden.",
        "If the email exists, a reset link has been sent":
            "Wenn es diese E-Mail-Adresse gibt, wurde ein Link zum Zurücksetzen gesendet.",
        "Invalid or expired reset token":
            "Der Code zum Zurücksetzen ist ungültig oder abgelaufen.",
        "Invalid reset token":
            "Der Code zum Zurücksetzen ist ungültig.",
        "Enter a valid recovery email address":
            "Gib eine gültige E-Mail-Adresse zur Wiederherstellung ein.",
        "Recovery email must be different from your sign-in email":
            "Die E-Mail-Adresse zur Wiederherstellung muss sich von der zum Anmelden unterscheiden.",
        "Current password is required":
            "Das aktuelle Passwort ist eine Pflichtangabe.",
        "Current password is incorrect":
            "Das aktuelle Passwort ist falsch.",
        "Request a recovery email verification code first":
            "Fordere zuerst einen Bestätigungscode für die E-Mail-Adresse zur Wiederherstellung an.",
        "Recovery email verification code has expired. Request a new code":
            "Der Bestätigungscode für die E-Mail-Adresse zur Wiederherstellung ist abgelaufen. Fordere einen neuen an.",
        "Too many incorrect codes. Request a new verification code":
            "Zu viele falsche Codes. Fordere einen neuen Bestätigungscode an.",
        "Invalid recovery email verification code":
            "Der Bestätigungscode für die E-Mail-Adresse zur Wiederherstellung ist falsch.",
        "A verification code has been sent to the recovery email address":
            "Ein Bestätigungscode wurde an die E-Mail-Adresse zur Wiederherstellung gesendet.",
        "Verification code has expired":
            "Der Bestätigungscode ist abgelaufen.",
        "Invalid verification code":
            "Falscher Bestätigungscode.",
        "Invalid code format. Must be 6 digits":
            "Falsches Format. Der Code muss 6 Ziffern haben.",
        "No valid verification code found. Please request a new one":
            "Kein gültiger Bestätigungscode gefunden. Bitte fordere einen neuen an.",
        "Too many failed attempts. Please request a new code":
            "Zu viele Fehlversuche. Bitte fordere einen neuen Code an.",
        "Too many attempts. Please wait a while and try again":
            "Zu viele Versuche. Bitte warte eine Weile und versuche es noch einmal.",
        "Too many attempts. Code blocked":
            "Zu viele Versuche. Der Code ist gesperrt.",
        "Please wait before requesting a new code":
            "Bitte warte, bevor du einen neuen Code anforderst.",
        "No code to resend. Please request a new code":
            "Es gibt keinen Code zum erneuten Senden. Bitte fordere einen neuen an.",
        "Code resend not available yet":
            "Der Code kann noch nicht erneut gesendet werden.",
        "Too many resend attempts":
            "Zu oft erneut gesendet.",
        "Maximum resend attempts exceeded. Please try again later":
            "Du hast den Code zu oft erneut angefordert. Bitte versuche es später noch einmal.",
        "Not authorized":
            "Keine Berechtigung.",
        "Admin access required":
            "Dafür brauchst du Administratorrechte.",
        "Admin or moderator access required":
            "Dafür brauchst du Administrator- oder Moderatorrechte.",
        "Animal not found":
            "Tier nicht gefunden.",
        "Public animal not found":
            "Öffentliches Tier nicht gefunden.",
        "One or both animals not found":
            "Eines oder beide Tiere wurden nicht gefunden.",
        "Could not find one or both animals, or you do not own them":
            "Eines oder beide Tiere wurden nicht gefunden oder gehören dir nicht.",
        "Animal not found or you do not have permission to view it":
            "Tier nicht gefunden, oder du darfst es nicht ansehen.",
        "Animal not found or you do not have permission to view its logs":
            "Tier nicht gefunden, oder du darfst seinen Verlauf nicht ansehen.",
        "Animal not found or you do not have permission to edit it":
            "Tier nicht gefunden, oder du darfst es nicht bearbeiten.",
        "Animal not found or you do not have permission to delete it":
            "Tier nicht gefunden, oder du darfst es nicht löschen.",
        "Animal not found or access denied":
            "Tier nicht gefunden oder kein Zugriff.",
        "Animal not found or does not belong to user":
            "Tier nicht gefunden, oder es gehört dir nicht.",
        "Animal not found or user does not own this animal":
            "Tier nicht gefunden, oder es gehört dir nicht.",
        "Animal not found or does not own this animal":
            "Tier nicht gefunden, oder es gehört dir nicht.",
        "Animal not found or you do not own this animal":
            "Tier nicht gefunden, oder es gehört dir nicht.",
        "Animal not found or you are not the owner":
            "Tier nicht gefunden, oder du bist nicht der Besitzer.",
        "Animal not found or you are not the current owner":
            "Tier nicht gefunden, oder du bist nicht der aktuelle Besitzer.",
        "Some animals were not found or you are not the owner":
            "Einige Tiere wurden nicht gefunden, oder du bist nicht der Besitzer.",
        "Feeding quantity must be a positive number":
            "Die Futtermenge muss größer als 0 sein.",
        "Parents must be the same species":
            "Die Eltern müssen derselben Tierart angehören.",
        "Name is required":
            "Der Name ist eine Pflichtangabe.",
        "Species is required":
            "Die Tierart ist eine Pflichtangabe.",
        "Species name is required":
            "Der Name der Tierart ist eine Pflichtangabe.",
        "Species already exists":
            "Diese Tierart gibt es schon.",
        "Name and category are required":
            "Name und Kategorie sind Pflichtangaben.",
        "One of these animals has a pending transfer request. Withdraw it before merging":
            "Für eines dieser Tiere gibt es eine offene Übertragungsanfrage. Ziehe sie vor dem Zusammenführen zurück.",
        "This animal was transferred to you by someone else and cannot be removed by merging. Keep this one instead":
            "Dieses Tier wurde dir von jemand anderem übertragen und kann nicht durch Zusammenführen entfernt werden. Behalte stattdessen dieses.",
        "These animals have changed in the meantime. Compare them again":
            "Diese Tiere haben sich in der Zwischenzeit geändert. Vergleiche sie noch einmal.",
        "Failed to compare animals":
            "Die Tiere konnten nicht verglichen werden.",
        "These animals are recorded as parent and offspring, so they cannot be merged":
            "Diese Tiere sind als Elternteil und Nachkomme eingetragen und können deshalb nicht zusammengeführt werden.",
        "This animal has a pending transfer request. Withdraw it before deleting":
            "Für dieses Tier gibt es eine offene Übertragungsanfrage. Ziehe sie vor dem Löschen zurück.",
        "You received this animal from someone else, so you cannot delete it. You can return it, pass it on or archive it":
            "Du hast dieses Tier von jemand anderem erhalten und kannst es deshalb nicht löschen. Du kannst es zurückgeben, weitergeben oder archivieren.",
        "Transfer type is invalid":
            "Die Art der Übertragung ist ungültig.",
        "This animal has changed owner in the meantime":
            "Dieses Tier hat in der Zwischenzeit den Besitzer gewechselt.",
        "Animal not found or you did not make its profile":
            "Tier nicht gefunden, oder du hast sein Profil nicht angelegt.",
        "The current owner no longer has an account":
            "Der aktuelle Besitzer hat kein Konto mehr.",
        "The person you got this animal from no longer has an account":
            "Die Person, von der du dieses Tier hast, hat kein Konto mehr.",
        "You are not authorized to send a reminder for this transfer":
            "Du darfst für diese Übertragung keine Erinnerung senden.",
        "You can send one reminder per day":
            "Du kannst eine Erinnerung pro Tag senden.",
        "Invalid transfer request":
            "Ungültige Übertragungsanfrage.",
        "Internal server error while handling the transfer":
            "Bei der Übertragung ist auf dem Server etwas schiefgegangen.",
        "Not authorized to recall this animal":
            "Du darfst dieses Tier nicht zurückholen.",
        "Original owner profile not found":
            "Das Profil des ursprünglichen Besitzers wurde nicht gefunden.",
        "You cannot hide animals you own. Use delete instead":
            "Tiere, die dir gehören, kannst du nicht ausblenden. Nutze stattdessen Löschen.",
        "You do not have view-only access to this animal":
            "Du hast für dieses Tier keinen Lesezugriff.",
        "Social media URL too long":
            "Der Link zum sozialen Netzwerk ist zu lang.",
        "Litter not found":
            "Wurf nicht gefunden.",
        "Not your litter":
            "Das ist nicht dein Wurf.",
        "Litter not found or access denied":
            "Wurf nicht gefunden oder kein Zugriff.",
        "Litter not found or does not belong to user":
            "Wurf nicht gefunden, oder er gehört dir nicht.",
        "Litter not found or user does not own this litter":
            "Wurf nicht gefunden, oder er gehört dir nicht.",
        "Maximum of 5 images per litter":
            "Höchstens 5 Bilder pro Wurf.",
        "Image too large (maximum 500 KB). Please pick a smaller image or crop it first":
            "Das Bild ist zu groß (höchstens 500 KB). Bitte wähle ein kleineres Bild oder schneide es zuerst zu.",
        "Invalid image file":
            "Ungültige Bilddatei.",
        "No image file provided":
            "Keine Bilddatei angegeben.",
        "Image not found":
            "Bild nicht gefunden.",
        "No file uploaded":
            "Keine Datei hochgeladen.",
        "File upload error":
            "Fehler beim Hochladen der Datei.",
        "Upload failed":
            "Hochladen fehlgeschlagen.",
        "Upload to storage failed":
            "Das Hochladen in den Speicher ist fehlgeschlagen.",
        "Document upload failed":
            "Das Dokument konnte nicht hochgeladen werden.",
        "Document upload to storage failed":
            "Das Dokument konnte nicht in den Speicher hochgeladen werden.",
        "Uploaded file exceeds 5MB limit. Please compress the image or choose a smaller file":
            "Die Datei ist größer als 5 MB. Bitte verkleinere das Bild oder wähle eine kleinere Datei.",
        "Unsupported file type. Only PNG and JPEG images are allowed":
            "Dieser Dateityp wird nicht unterstützt. Nur PNG- und JPEG-Bilder sind erlaubt.",
        "Files must be 5 MB or smaller":
            "Dateien dürfen höchstens 5 MB groß sein.",
        "Could not read the uploaded file":
            "Die hochgeladene Datei konnte nicht gelesen werden.",
        "That file does not look like a valid image or PDF":
            "Diese Datei scheint kein gültiges Bild oder PDF zu sein.",
        "Private file storage is not set up yet, so files cannot be attached":
            "Der private Dateispeicher ist noch nicht eingerichtet, deshalb können keine Dateien angehängt werden.",
        "Attachment not found":
            "Anhang nicht gefunden.",
        "The stored file could not be found":
            "Die gespeicherte Datei wurde nicht gefunden.",
        "This older attachment is not stored privately. Please re-attach it":
            "Dieser ältere Anhang ist nicht privat gespeichert. Bitte hänge ihn noch einmal an.",
        "Transaction not found":
            "Buchung nicht gefunden.",
        "Transaction not found or access denied":
            "Buchung nicht gefunden oder kein Zugriff.",
        "Invalid price. Must be 0 or greater":
            "Ungültiger Preis. Er muss 0 oder höher sein.",
        "Price must be a valid, non-negative number":
            "Der Preis muss eine gültige Zahl sein und darf nicht negativ sein.",
        "Amount must be a positive number":
            "Der Betrag muss größer als 0 sein.",
        "Amount must be greater than 0":
            "Der Betrag muss größer als 0 sein.",
        "Date is required":
            "Das Datum ist eine Pflichtangabe.",
        "Invalid date":
            "Ungültiges Datum.",
        "Invalid year":
            "Ungültiges Jahr.",
        "Category and description are required":
            "Kategorie und Beschreibung sind Pflichtangaben.",
        "Maximum 5 images allowed per report":
            "Höchstens 5 Bilder pro Meldung.",
        "Bug report not found":
            "Fehlermeldung nicht gefunden.",
        "Feedback text is required":
            "Der Text der Rückmeldung ist eine Pflichtangabe.",
        "Text is required":
            "Der Text ist eine Pflichtangabe.",
        "Template not found":
            "Vorlage nicht gefunden.",
        "Maximum 100 collections allowed":
            "Höchstens 100 Sammlungen sind erlaubt.",
        "Maximum 100 general tasks allowed":
            "Höchstens 100 allgemeine Aufgaben sind erlaubt.",
        "Maximum 10 breeding lines allowed":
            "Höchstens 10 Zuchtlinien sind erlaubt.",
        "Contact not found":
            "Kontakt nicht gefunden.",
        "Contact must have at least one category":
            "Der Kontakt braucht mindestens eine Kategorie.",
        "At least one name (personal or breeder) is required":
            "Mindestens ein Name (Person oder Zucht) ist nötig.",
        "Enclosure not found":
            "Gehege nicht gefunden.",
        "Enclosure name is required":
            "Der Name des Geheges ist eine Pflichtangabe.",
        "Task not found in this enclosure":
            "Diese Aufgabe gibt es in diesem Gehege nicht.",
        "No enclosure is assigned to this animal":
            "Diesem Tier ist kein Gehege zugewiesen.",
        "Assigned enclosure not found":
            "Das zugewiesene Gehege wurde nicht gefunden.",
        "Name and type are required":
            "Name und Art sind Pflichtangaben.",
        "A room must have a parent building":
            "Ein Raum muss zu einem Gebäude gehören.",
        "Location not found":
            "Ort nicht gefunden.",
        "Please fill in all required fields":
            "Bitte fülle alle Pflichtfelder aus.",
        "Please agree to all policy acknowledgements":
            "Bitte bestätige alle Bedingungen.",
        "Favorite not found":
            "Favorit nicht gefunden.",
        "Cannot favorite yourself":
            "Du kannst dich nicht selbst als Favorit speichern.",
        "That dose is no longer pending":
            "Diese Gabe steht nicht mehr aus.",
        "Cannot send message to yourself":
            "Du kannst dir nicht selbst eine Nachricht senden.",
        "You have disabled messages. Enable messages to send them":
            "Du hast Nachrichten ausgeschaltet. Schalte sie ein, um welche zu senden.",
        "This user has disabled messages":
            "Diese Person hat Nachrichten ausgeschaltet.",
        "Cannot send message to this user":
            "Du kannst dieser Person keine Nachricht senden.",
        "Message text or at least one image is required":
            "Text oder mindestens ein Bild ist nötig.",
        "Message not found":
            "Nachricht nicht gefunden.",
        "Cannot block yourself":
            "Du kannst dich nicht selbst blockieren.",
        "Public profile not found":
            "Öffentliches Profil nicht gefunden.",
        "Notification not found":
            "Benachrichtigung nicht gefunden.",
        "Notification already processed":
            "Die Benachrichtigung wurde schon bearbeitet.",
        "Provide a breeder/user and/or an animal to search for":
            "Gib einen Züchter oder Nutzer und/oder ein Tier an, nach dem du suchst.",
        "Creator not found":
            "Ersteller nicht gefunden.",
        "Breeder not found":
            "Züchter nicht gefunden.",
        "You cannot rate yourself":
            "Du kannst dich nicht selbst bewerten.",
        "Score must be between 1 and 5":
            "Die Bewertung muss zwischen 1 und 5 liegen.",
        "User to be reported not found":
            "Die Person, die du melden möchtest, wurde nicht gefunden.",
        "Reported user not found":
            "Die gemeldete Person wurde nicht gefunden.",
        "Animal to be reported not found":
            "Das Tier, das du melden möchtest, wurde nicht gefunden.",
        "Not authorized to report this message":
            "Du darfst diese Nachricht nicht melden.",
        "reason is required":
            "Ein Grund ist nötig.",
        "Invalid SimpleBreed profile URL or username":
            "Ungültiger SimpleBreed-Profillink oder -Nutzername.",
        "Could not parse the SimpleBreed profile page":
            "Die SimpleBreed-Profilseite konnte nicht gelesen werden.",
        "No animals found on this SimpleBreed profile. The account may be private or empty":
            "Auf diesem SimpleBreed-Profil wurden keine Tiere gefunden. Das Konto ist vielleicht privat oder leer.",
        "No file uploaded. Attach a .json or .zip file as multipart field \"file\"":
            "Keine Datei hochgeladen. Füge eine .json- oder .zip-Datei im Feld „file“ an.",
        "Unsupported file type. Upload a .json, .zip, or .xlsx file":
            "Dieser Dateityp wird nicht unterstützt. Lade eine .json-, .zip- oder .xlsx-Datei hoch.",
        "Top-level JSON must be an object with section keys (animals, litters, etc.)":
            "Die JSON-Datei muss auf oberster Ebene ein Objekt mit Abschnitten sein (animals, litters usw.).",
        "No files uploaded. Attach animals and/or breedingrecords CSV files":
            "Keine Dateien hochgeladen. Füge CSV-Dateien mit Tieren und/oder Zuchteinträgen (breedingrecords) an.",
        "No files uploaded. Attach animals and/or breedingpairs CSV files":
            "Keine Dateien hochgeladen. Füge CSV-Dateien mit Tieren und/oder Zuchtpaaren (breedingpairs) an.",
        "species is required when importing animals":
            "Beim Import von Tieren ist die Tierart eine Pflichtangabe.",
        "Export failed":
            "Der Export ist fehlgeschlagen.",
        "Template export failed":
            "Die Vorlage konnte nicht exportiert werden.",
        "Supply item not found":
            "Vorrat nicht gefunden.",
        "Choose a litter or an animal to use this supply for":
            "Wähle einen Wurf oder ein Tier, für das du diesen Vorrat verwendest.",
        "Usage entry not found":
            "Verbrauchseintrag nicht gefunden.",
        "The share must be a whole number from 1 to 100":
            "Der Anteil muss eine ganze Zahl von 1 bis 100 sein.",
        "To give the whole animal away, use a transfer":
            "Um das ganze Tier abzugeben, nutze eine Übertragung.",
        "This person does not have such a large share":
            "Diese Person hat keinen so großen Anteil.",
        "This contract is not valid":
            "Dieser Vertrag ist ungültig.",
        "Choose only one agreement about breeding":
            "Wähle nur eine Vereinbarung zur Zucht.",
        "Your own text is too long":
            "Dein eigener Text ist zu lang.",
        "Tick at least one agreement or write your own text":
            "Kreuze mindestens eine Vereinbarung an oder schreibe einen eigenen Text.",
        "Contract not found":
            "Vertrag nicht gefunden.",
        "Give the template a name":
            "Gib der Vorlage einen Namen.",
        "You can save up to 50 templates. Delete some first":
            "Du kannst höchstens 50 Vorlagen speichern. Lösche zuerst welche.",
        "A contract goes with this animal. Read it first; then you can agree. Do you not see the contract? Update the app":
            "Zu diesem Tier gehört ein Vertrag. Lies ihn zuerst, dann kannst du zustimmen. Siehst du den Vertrag nicht? Aktualisiere die App.",
        "The other owners have to agree first":
            "Die anderen Besitzer müssen zuerst zustimmen.",
        "The shares of this animal have changed in the meantime":
            "Die Anteile an diesem Tier haben sich in der Zwischenzeit geändert.",
        "This animal is shared with someone else. Stop sharing it first":
            "Dieses Tier ist mit jemandem geteilt. Beende zuerst das Teilen.",
        "This animal is shared with someone else. Stop sharing it first, or keep this one instead":
            "Dieses Tier ist mit jemandem geteilt. Beende zuerst das Teilen oder behalte stattdessen dieses.",
        "This animal is not shared any more":
            "Dieses Tier wird nicht mehr geteilt.",
        "Fill in a valid amount and date":
            "Gib einen gültigen Betrag und ein gültiges Datum ein.",
        "There is nothing left to settle with this person":
            "Mit dieser Person ist nichts mehr abzurechnen.",
        "Something went wrong. Please try again":
            "Etwas ist schiefgegangen. Bitte versuche es noch einmal.",
        "This animal already has a pending transfer request":
            "Für dieses Tier gibt es schon eine offene Übertragungsanfrage.",
        "Transfer not found":
            "Übertragung nicht gefunden.",
        "You are not authorized to accept this transfer":
            "Du darfst diese Übertragung nicht annehmen.",
        "You are not authorized to decline this transfer":
            "Du darfst diese Übertragung nicht ablehnen.",
        "You are not authorized to withdraw this transfer":
            "Du darfst diese Übertragung nicht zurückziehen.",
        "Transfer has already been responded to":
            "Diese Übertragung wurde schon beantwortet.",
        "Only pending transfers can be withdrawn":
            "Nur offene Übertragungen können zurückgezogen werden.",
        "This animal has no original breeder/owner to return to":
            "Für dieses Tier gibt es keinen ursprünglichen Züchter oder Besitzer, an den es zurückgehen kann.",
        "At least one animal must be provided":
            "Gib mindestens ein Tier an.",
        "Recipient user not found":
            "Der Empfänger wurde nicht gefunden.",
        "Sender cannot be the same as recipient":
            "Absender und Empfänger dürfen nicht dieselbe Person sein.",
        "No pending transfers found in this batch":
            "In dieser Gruppe gibt es keine offenen Übertragungen.",
        "At least one species is required":
            "Mindestens eine Tierart ist nötig.",
        "Waitlist entry not found":
            "Wartelisteneintrag nicht gefunden.",
        "Push notifications are not configured on this server":
            "Push-Benachrichtigungen sind auf diesem Server nicht eingerichtet.",
        "Enter a name and a date for the show":
            "Gib einen Namen und ein Datum für die Ausstellung ein.",
        "The end date cannot be before the start date":
            "Das Enddatum darf nicht vor dem Startdatum liegen.",
        "A show can last 31 days at most":
            "Eine Ausstellung kann höchstens 31 Tage dauern.",
        "The entry deadline cannot be after the show":
            "Der Meldeschluss darf nicht nach der Ausstellung liegen.",
        "Show not found":
            "Ausstellung nicht gefunden.",
        "Something went wrong while saving or loading the show":
            "Beim Speichern oder Laden der Ausstellung ist etwas schiefgegangen.",
        "Show deleted":
            "Ausstellung gelöscht.",
        "Breeding line not found":
            "Zuchtlinie nicht gefunden.",
        "The list could not be loaded":
            "Die Liste konnte nicht geladen werden.",
        "Choose a reason and at least one animal":
            "Wähle einen Grund und mindestens ein Tier.",
        "The reason could not be saved":
            "Der Grund konnte nicht gespeichert werden.",
        "The breeding line report could not be made":
            "Der Bericht zur Zuchtlinie konnte nicht erstellt werden.",
        "Choose a male and a female":
            "Wähle ein Männchen und ein Weibchen.",
        "You can only use animals from your own records":
            "Du kannst nur Tiere aus deinem eigenen Bestand verwenden.",
        "Both animals must be the same species":
            "Beide Tiere müssen derselben Tierart angehören.",
        "You already saved this pair":
            "Dieses Paar hast du schon gespeichert.",
        "You can save up to 200 trial pairs. Delete some first":
            "Du kannst höchstens 200 Probepaare speichern. Lösche zuerst welche.",
        "Something went wrong with the trial pairs":
            "Bei den Probepaaren ist etwas schiefgegangen.",
        "Trial pair not found":
            "Probepaar nicht gefunden.",
        "Trial pair deleted":
            "Probepaar gelöscht.",
        "Too many or invalid pairs":
            "Zu viele oder ungültige Paare.",
        "This account is going to be deleted. Sign in again if you want to keep it":
            "Dieses Konto wird bald gelöscht. Melde dich wieder an, wenn du es behalten möchtest.",
        "Failed to delete account":
            "Das Konto konnte nicht gelöscht werden.",
        "Network Error":
            "Netzwerkfehler.",
    },
    // Same order as SERVER_PATTERNS in i18n/serverPatterns.js
    serverPatterns: [
        "„{1}“ wurde mit „{2}“ zusammengeführt.",
        "Für das Tier {1} gibt es schon eine offene Übertragungsanfrage.",
        "{1} lässt sich nicht in {2} umrechnen, die Einheit deines Vorrats. Wähle Einheiten, die zusammenpassen.",
        "Der Name dieser Sammlung ist zu lang: {1}",
        "Die Datei konnte nicht gelesen werden: {1}",
        "Die CSV-Datei konnte nicht gelesen werden: {1}",
        "{1} hat schon Werte für Tragzeit und Absetzalter.",
        "Diese Gabe wurde schon {1}-mal verschoben.",
        "Warte noch {1} Sekunden, bevor du den Code erneut senden lässt.",
        "Die Tierart „{1}“ gibt es schon.",
        "Du kannst höchstens {1} eigene Felder haben.",
        "Der Titel „{1}“ ist zu lang (höchstens 100 Zeichen).",
        "Der Text bei „{1}“ ist zu lang (höchstens 2000 Zeichen).",
        "Einer deiner Profiltexte ist zu lang (höchstens 2000 Zeichen).",
        "Ein Tier mit diesem Status kann keinem Gehege zugewiesen werden.",
        "Die Anfrage ist fehlgeschlagen (Code {1}).",
    ],
    serverFault: "Auf dem Server ist etwas schiefgegangen. Bitte versuche es später noch einmal.",
    // Explanations of genes (see geneText.js); names of varieties and morphs stay English
    genes: {
        "Multiple alleles controlling base color with complex dominance. e.g. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)":
            "Mehrere Allele steuern die Grundfarbe, mit komplexer Dominanz. z. B. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)",
        "Recessive. Turns black pigment brown. e.g. Chocolate (b/b), Cinnamon (b/b + Agouti)":
            "Rezessiv. Macht schwarzes Pigment braun. z. B. Chocolate (b/b), Cinnamon (b/b + Agouti)",
        "Recessive. Dilutes pigment. e.g. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)":
            "Rezessiv. Verdünnt das Pigment. z. B. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)",
        "Recessive. Dilutes pigment. e.g. Blue (d/d on black), Blue Agouti (d/d on agouti)":
            "Rezessiv. Verdünnt das Pigment. z. B. Blue (d/d auf Black), Blue Agouti (d/d auf Agouti)",
        "Recessive. Controls pigment expression. e.g. Recessive Red (e/e)":
            "Rezessiv. Steuert, wie das Pigment sichtbar wird. z. B. Recessive Red (e/e)",
        "Recessive. Dilutes black pigment to a blue-grey (leaden) colour, independent of the D locus.":
            "Rezessiv. Verdünnt schwarzes Pigment zu einem Blaugrau (bleifarben), unabhängig vom D-Genort.",
        "Recessive. Dilutes pigment with pink eyes. e.g. Dove (p/p on black), Argente (p/p on agouti)":
            "Rezessiv. Verdünnt das Pigment, mit rosa Augen. z. B. Dove (p/p auf Black), Argente (p/p auf Agouti)",
        "Recessive. White spotting patterns. e.g. Pied (s/s), Hereford (s/s+), Dutch (s/s+). The + represents polygenic modifiers that affect spotting pattern specifics.":
            "Rezessiv. Weiße Scheckung. z. B. Pied (s/s), Hereford (s/s+), Dutch (s/s+). Das + steht für polygene Modifikatoren, die die genaue Scheckung beeinflussen.",
        "Recessive. White belt of spotting across the back, often joining the belly spot to circle the body. e.g. Belted (bt/bt). Separate gene from Pied (S locus) • Adamts20, chr15. Het Bt/bt is usually solid, occasionally a belly spot.":
            "Rezessiv. Weißer Gürtel über den Rücken, der sich oft mit dem Bauchfleck zu einem Ring um den Körper verbindet. z. B. Belted (bt/bt). Ein anderes Gen als Pied (S-Genort) • Adamts20, Chr. 15. Mischerbig (Bt/bt) meist einfarbig, gelegentlich mit Bauchfleck.",
        "Dominant darkening modifier. Contributes to Sable when combined with Tan (at/-)":
            "Dominanter Modifikator, der dunkler macht. Trägt zusammen mit Tan (at/-) zu Sable bei",
        "Dominant. White spotting patterns. e.g. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)":
            "Dominant. Weiße Scheckung. z. B. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)",
        "Dominant. White facial/body patches. e.g. Splashed (Spl/-). Tricolor = Splashed + Pied":
            "Dominant. Weiße Flecken an Gesicht/Körper. z. B. Splashed (Spl/-). Tricolor = Splashed + Pied",
        "Recessive. Intermingled white hairs. e.g. Roan (rn/rn - evenly intermingled white hairs), Merle (rn/rn - intermingled white hairs + solid patches of original color)":
            "Rezessiv. Eingestreute weiße Haare. z. B. Roan (rn/rn, gleichmäßig eingestreute weiße Haare), Merle (rn/rn, eingestreute weiße Haare + einfarbige Flecken in der Ursprungsfarbe)",
        "Recessive. Silvering/ticking on coat. e.g. Pearl, Silvered. Not to be confused with the separate \"Silver\" phenotype (a/a d/d p/p).":
            "Rezessiv. Silberung/Ticking im Fell. z. B. Pearl, Silvered. Nicht zu verwechseln mit dem eigenen Phänotyp „Silver“ (a/a d/d p/p).",
        "Sex-linked brindle • X-linked dominant gene. Females (Mobr/mobr) express brindling due to mosaic X-inactivation; Mobr/Mobr does not occur (always lethal). Males (Mobr/Y) also express it with copper deficiency but only survive ~2 weeks, so they can never sire offspring.":
            "Geschlechtsgebundenes Brindle • dominantes Gen auf dem X-Chromosom. Weibchen (Mobr/mobr) zeigen Brindle durch mosaikartige X-Inaktivierung; Mobr/Mobr kommt nicht vor (immer letal). Männchen (Mobr/Y) zeigen es ebenfalls, haben aber Kupfermangel und überleben nur ~2 Wochen, sie können also nie Nachkommen zeugen.",
        "Controls base coat length. Go/Go (wildtype) is shorthaired; go is the recessive longhair mutation. e.g. Shorthair (Go/-), Longhair (go/go)":
            "Steuert die Grundlänge des Fells. Go/Go (Wildtyp) ist kurzhaarig; go ist die rezessive Langhaarmutation. z. B. Shorthair (Go/-), Longhair (go/go)",
        "Dominant. Curly coat. e.g. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)":
            "Dominant. Lockiges Fell. z. B. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)",
        "High-sheen silky coat. Satin is recessive; only sa/sa shows the satin phenotype.":
            "Stark glänzendes, seidiges Fell. Satin ist rezessiv; nur sa/sa zeigt den Satin-Phänotyp.",
        "Whorls/rosettes in coat. Also called Abyssinian. Recessive; rst/rst shows rosette phenotype.":
            "Wirbel/Rosetten im Fell. Auch Abyssinian genannt. Rezessiv; rst/rst zeigt den Rosetten-Phänotyp.",
        "Recessive. Short fuzzy coat (fz/fz). Combined with other coat genes (e.g. Satin, Astrex) it creates unique textures.":
            "Rezessiv. Kurzes, krauses Fell (fz/fz). Ergibt zusammen mit anderen Fellgenen (z. B. Satin, Astrex) besondere Strukturen.",
        "Causes hairlessness. Dominant gene; Nu/- removes all coat expression, overriding other coat genes.":
            "Verursacht Haarlosigkeit. Dominantes Gen; bei Nu/- ist kein Fell sichtbar, andere Fellgene werden überdeckt.",
        "Incomplete genotype (a/-). Actual genotype could be a/a or a/ae.":
            "Unvollständiger Genotyp (a/-). Der tatsächliche Genotyp kann a/a oder a/ae sein.",
        "Pied (with modifiers)":
            "Pied (mit Modifikatoren)",
        "Likely off-white to white.":
            "Wahrscheinlich cremeweiß bis weiß.",
        "Likely off-white to white, depending on modifiers.":
            "Wahrscheinlich cremeweiß bis weiß, je nach Modifikatoren.",
        "Likely creamish to white, depending on modifiers.":
            "Wahrscheinlich cremefarben bis weiß, je nach Modifikatoren.",
        "Select A-locus (use a/a for self) for full phenotype calculation":
            "Wähle den A-Genort (a/a für einfarbig), um den vollständigen Phänotyp zu berechnen",
        "This gene combination does not affect phenotype":
            "Diese Genkombination beeinflusst den Phänotyp nicht",
        "s+ indicates polygenic modifiers affecting the spotting pattern (e.g., Hereford, Dutch).":
            "s+ steht für polygene Modifikatoren, die die Scheckung beeinflussen (z. B. Hereford, Dutch).",
        "Possibly lethal depending on line":
            "Je nach Linie möglicherweise letal",
        "Leaden looks like Blue; tan belly can stay richer.":
            "Leaden sieht aus wie Blue; ein Tan-Bauch kann kräftiger bleiben.",
        "Leaden might mask recessive red.":
            "Leaden kann Recessive Red überdecken.",
        "Ay, Avy and e/e can look identical so which are present can only be determined by genotype.":
            "Ay, Avy und e/e können gleich aussehen; welche vorhanden sind, lässt sich nur über den Genotyp feststellen.",
        "Often called sable in the hobby.":
            "Im Hobby oft Sable genannt.",
        "Often called Brindle Sable in the hobby.":
            "Im Hobby oft Brindle Sable genannt.",
        "Belly may appear tan, cream or fox due to Aw.":
            "Der Bauch kann durch Aw tan-, creme- oder foxfarben wirken.",
        "Recessive. pi/pi = Piebald.":
            "Rezessiv. pi/pi = Piebald.",
        "Recessive. cl/cl = Clown. Cl + Cry combo = \"Crypton\"; Cl + Mig combo = \"Mixer\".":
            "Rezessiv. cl/cl = Clown. Cl + Cry zusammen = „Crypton“; Cl + Mig zusammen = „Mixer“.",
        "Recessive. gs/gs = Genetic Stripe.":
            "Rezessiv. gs/gs = Genetic Stripe.",
        "Recessive. ax/ax = Axanthic. Real-world Axanthic has several distinct lines (VPI, TSK, Joppa, etc.); simplified here as one locus.":
            "Rezessiv. ax/ax = Axanthic. In Wirklichkeit gibt es bei Axanthic mehrere getrennte Linien (VPI, TSK, Joppa usw.); hier vereinfacht als ein Genort.",
        "Recessive. hy/hy = Hypomelanistic (\"Hypo\"/\"Ghost\").":
            "Rezessiv. hy/hy = Hypomelanistic („Hypo“/„Ghost“).",
        "Recessive. cml/cml = Caramel.":
            "Rezessiv. cml/cml = Caramel.",
        "Recessive. dg/dg = Desert Ghost.":
            "Rezessiv. dg/dg = Desert Ghost.",
        "Recessive. sun/sun = Sunset.":
            "Rezessiv. sun/sun = Sunset.",
        "Recessive. rax/rax = Red Axanthic. A distinct, non-complementary line from standard Axanthic.":
            "Rezessiv. rax/rax = Red Axanthic. Eine eigene Linie, nicht kompatibel mit dem normalen Axanthic.",
        "Recessive. tof/tof = Toffee.":
            "Rezessiv. tof/tof = Toffee.",
        "Recessive. lav/lav = Lavender Albino. A distinct, non-complementary line from Albino/Candy.":
            "Rezessiv. lav/lav = Lavender Albino. Eine eigene Linie, nicht kompatibel mit Albino/Candy.",
        "Recessive. ult/ult = Ultramel. A distinct hypo/albino-adjacent line.":
            "Rezessiv. ult/ult = Ultramel. Eine eigene Linie, verwandt mit Hypo/Albino.",
        "Recessive. leo/leo = Leopard.":
            "Rezessiv. leo/leo = Leopard.",
        "Recessive. cry/cry = Cryptic (striped neck, missing eye stripes). Cry + Cl combo = \"Crypton\".":
            "Rezessiv. cry/cry = Cryptic (gestreifter Hals, fehlende Augenstreifen). Cry + Cl zusammen = „Crypton“.",
        "Recessive. mig/mig = Migraine, a distinct line from Cryptic. Mig + Cl combo = \"Mixer\".":
            "Rezessiv. mig/mig = Migraine, eine andere Linie als Cryptic. Mig + Cl zusammen = „Mixer“.",
        "Recessive. vnt/vnt = Vanta (reduced pattern, darker appearance). Resembles Zebra but is genetically distinct.":
            "Rezessiv. vnt/vnt = Vanta (reduzierte Zeichnung, dunkleres Aussehen). Ähnelt Zebra, ist genetisch aber verschieden.",
        "Recessive. zbr/zbr = Zebra (reduced pattern, darker appearance). Distinct from Vanta.":
            "Rezessiv. zbr/zbr = Zebra (reduzierte Zeichnung, dunkleres Aussehen). Verschieden von Vanta.",
        "Recessive. shr/shr = Sahara (a bright morph that gets better looking/brighter with age). Similar to Desert Ghost but kept as its own locus.":
            "Rezessiv. shr/shr = Sahara (eine helle Morphe, die mit dem Alter schöner/heller wird). Ähnlich wie Desert Ghost, aber als eigener Genort geführt.",
        "Recessive. rbw/rbw = Rainbow (\"a type of albino\" with orange/purple tones). Modeled as its own standalone locus, separate from Albino/Candy.":
            "Rezessiv. rbw/rbw = Rainbow („eine Art Albino“ mit orange-violetten Tönen). Als eigener Genort geführt, getrennt von Albino/Candy.",
        "Recessive. pnt/pnt = Paint (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Rezessiv. pnt/pnt = Paint (dunkle Morphe, kräftiger Rückenstreifen, verpixelte Alienköpfe, starkes Blushing).",
        "Recessive. snt/snt = Sentinel (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Rezessiv. snt/snt = Sentinel (dunkle Morphe, kräftiger Rückenstreifen, verpixelte Alienköpfe, starkes Blushing).",
        "Recessive. spd/spd = Speckled (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Rezessiv. spd/spd = Speckled (dunkle Morphe, kräftiger Rückenstreifen, verpixelte Alienköpfe, starkes Blushing).",
        "Incomplete Dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.":
            "Unvollständig dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.",
        "Incomplete Dominant. En/en = Enchi, En/En = Super Enchi. En + Jol combo = \"Enchi Jolt\".":
            "Unvollständig dominant. En/en = Enchi, En/En = Super Enchi. En + Jol zusammen = „Enchi Jolt“.",
        "Incomplete Dominant. Fi/fi = Fire, Fi/Fi = Black Fire.":
            "Unvollständig dominant. Fi/fi = Fire, Fi/Fi = Black Fire.",
        "Incomplete Dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab combo = \"Saar Sable\"; Bon + Cho combo = \"Bongo Saar\".":
            "Unvollständig dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab zusammen = „Saar Sable“; Bon + Cho zusammen = „Bongo Saar“.",
        "Incomplete Dominant. Van/van = Vanilla, Van/Van = Super Vanilla.":
            "Unvollständig dominant. Van/van = Vanilla, Van/Van = Super Vanilla.",
        "Incomplete Dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk combo = \"Puma\".":
            "Unvollständig dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk zusammen = „Puma“.",
        "Incomplete Dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — visually similar to Yellow Belly but genetically distinct. Grv + Yb combo = \"Highway\".":
            "Unvollständig dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel – sieht Yellow Belly ähnlich, ist genetisch aber verschieden. Grv + Yb zusammen = „Highway“.",
        "Incomplete Dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus combo = \"The Diamond\".":
            "Unvollständig dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus zusammen = „The Diamond“.",
        "Incomplete Dominant. Ob/ob = Orange Belly (intense flaming/blushing, related to Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd combo = \"Ob Redhead\".":
            "Unvollständig dominant. Ob/ob = Orange Belly (starkes Flaming/Blushing, verwandt mit Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd zusammen = „Ob Redhead“.",
        "Incomplete Dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha combo = \"Opal Diamond\"; Rus + Hon combo = \"Cassandra\".":
            "Unvollständig dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha zusammen = „Opal Diamond“; Rus + Hon zusammen = „Cassandra“.",
        "Incomplete Dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb combo = \"Super Stripe\".":
            "Unvollständig dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb zusammen = „Super Stripe“.",
        "Incomplete Dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj combo = \"Mystic Potion\".":
            "Unvollständig dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj zusammen = „Mystic Potion“.",
        "Incomplete Dominant. Chn/chn = Chino, Chn/Chn = Super Chino (described as looking like a brighter Phantom).":
            "Unvollständig dominant. Chn/chn = Chino, Chn/Chn = Super Chino (soll wie ein hellerer Phantom aussehen).",
        "Incomplete Dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus combo = \"Cassandra\"; Hon + Pha combo = \"Leche\"; Hon + Moj combo = \"Mohoney\".":
            "Unvollständig dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus zusammen = „Cassandra“; Hon + Pha zusammen = „Leche“; Hon + Moj zusammen = „Mohoney“.",
        "Incomplete Dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tends to dominate the look of most other morphs it's combined with.":
            "Unvollständig dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Prägt meist das Aussehen der anderen Morphen, mit denen es kombiniert wird.",
        "Incomplete Dominant. Sch/sch = Scaleless Head (missing scales between the eyes, divided anal scale, reduced pattern); Sch/Sch = Scaleless (full-body scaleless).":
            "Unvollständig dominant. Sch/sch = Scaleless Head (fehlende Schuppen zwischen den Augen, geteilte Analschuppe, reduzierte Zeichnung); Sch/Sch = Scaleless (am ganzen Körper schuppenlos).",
        "Incomplete Dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.":
            "Unvollständig dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.",
        "Incomplete Dominant. Asp/asp = Asphalt (looks almost normal except extensive flaming), Asp/Asp = Super Asphalt.":
            "Unvollständig dominant. Asp/asp = Asphalt (sieht bis auf starkes Flaming fast normal aus), Asp/Asp = Super Asphalt.",
        "Incomplete Dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor combo = \"Jolt Lori\"; Jol + Raz combo = \"Jolt Razor\"; En + Jol combo = \"Enchi Jolt\".":
            "Unvollständig dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor zusammen = „Jolt Lori“; Jol + Raz zusammen = „Jolt Razor“; En + Jol zusammen = „Enchi Jolt“.",
        "Incomplete Dominant. Lor/lor = Lori (genetic black back, increased pigmentation, darker look), Lor/Lor = Super Lori. Lor + Raz combo = \"Lori Razor\".":
            "Unvollständig dominant. Lor/lor = Lori (genetisch schwarzer Rücken, mehr Pigment, dunkleres Aussehen), Lor/Lor = Super Lori. Lor + Raz zusammen = „Lori Razor“.",
        "Incomplete Dominant. Raz/raz = Razor (high contrast, black background, gold/rust patterning), Raz/Raz = Super Razor.":
            "Unvollständig dominant. Raz/raz = Razor (starker Kontrast, schwarzer Grund, gold-/rostfarbene Zeichnung), Raz/Raz = Super Razor.",
        "Incomplete Dominant. Bon/bon = Bongo (black back, slightly darker overall color, reduced alien heads), Bon/Bon = Super Bongo. Bon + Cho combo = \"Bongo Saar\".":
            "Unvollständig dominant. Bon/bon = Bongo (schwarzer Rücken, insgesamt etwas dunklere Farbe, reduzierte Alienköpfe), Bon/Bon = Super Bongo. Bon + Cho zusammen = „Bongo Saar“.",
        "Incomplete Dominant. Huf/huf = Huffman (genetic black back, increased pigmentation, overall darker look), Huf/Huf = Super Huffman. Huf + Jol combo = \"Huffman Jolt\"; Huf + Lor combo = \"Huffman Lori\".":
            "Unvollständig dominant. Huf/huf = Huffman (genetisch schwarzer Rücken, mehr Pigment, insgesamt dunkleres Aussehen), Huf/Huf = Super Huffman. Huf + Jol zusammen = „Huffman Jolt“; Huf + Lor zusammen = „Huffman Lori“.",
        "Incomplete Dominant. Cyp/cyp = Cypress (orange, chocolate brown tones, completely striped back), Cyp/Cyp = Super Cypress. Cyp + Cho combo = \"Cypress Saar\"; Cyp + Bh combo = \"Black Head Cypress\"; Cyp + Wke combo = \"Cypress Wookie\".":
            "Unvollständig dominant. Cyp/cyp = Cypress (orange- und schokobraune Töne, durchgehend gestreifter Rücken), Cyp/Cyp = Super Cypress. Cyp + Cho zusammen = „Cypress Saar“; Cyp + Bh zusammen = „Black Head Cypress“; Cyp + Wke zusammen = „Cypress Wookie“.",
        "Incomplete Dominant. Gra/gra = Granite (orange behind the head, striped neck, dots behind the head), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas combo = \"Soul Reaper\".":
            "Unvollständig dominant. Gra/gra = Granite (Orange hinter dem Kopf, gestreifter Hals, Punkte hinter dem Kopf), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas zusammen = „Soul Reaper“.",
        "Incomplete Dominant. Jav/jav = Java (darker, more pigmented animals with a busy pattern), Jav/Jav = Super Java.":
            "Unvollständig dominant. Jav/jav = Java (dunklere, stärker pigmentierte Tiere mit unruhiger Zeichnung), Jav/Jav = Super Java.",
        "Incomplete Dominant. Bld/bld = Blade (significantly reduced pattern, no impact on overall color), Bld/Bld = Super Blade.":
            "Unvollständig dominant. Bld/bld = Blade (deutlich reduzierte Zeichnung, kein Einfluss auf die Gesamtfarbe), Bld/Bld = Super Blade.",
        "Dominant, with a distinct Super form. Cal/cal = Calico (genetic black back, white speckling especially combined with Pastel), Cal/Cal = Super Calico.":
            "Dominant, mit eigener Super-Form. Cal/cal = Calico (genetisch schwarzer Rücken, weiße Sprenkel, besonders zusammen mit Pastel), Cal/Cal = Super Calico.",
        "Dominant, with a distinct Super form. Dst/dst = Desert, Dst/Dst = Super Desert. Genetically distinct from Desert Ghost despite the similar name.":
            "Dominant, mit eigener Super-Form. Dst/dst = Desert, Dst/Dst = Super Desert. Trotz des ähnlichen Namens genetisch verschieden von Desert Ghost.",
        "Incomplete Dominant. Dsc/dsc = Disco (subtle Fire-like appearance, less bright than Fire), Dsc/Dsc = Super Disco.":
            "Unvollständig dominant. Dsc/dsc = Disco (ähnelt leicht Fire, ist aber weniger hell), Dsc/Dsc = Super Disco.",
        "Incomplete Dominant. Bh/bh = Black Head (dark appearance; reduces the neurological \"wobble\" in severe Spider-complex combinations), Bh/Bh = Super Black Head.":
            "Unvollständig dominant. Bh/bh = Black Head (dunkles Aussehen; verringert den neurologischen „Wobble“ in schweren Kombinationen des Spider-Komplexes), Bh/Bh = Super Black Head.",
        "Incomplete Dominant. Spk/spk = Spark (near-indistinguishable from Yellow Belly but with more flames and a yellow checkerboard belly pattern), Spk/Spk = Super Spark. Spk + Yb combo = \"Puma\".":
            "Unvollständig dominant. Spk/spk = Spark (kaum von Yellow Belly zu unterscheiden, aber mit mehr Flames und gelbem Schachbrettmuster am Bauch), Spk/Spk = Super Spark. Spk + Yb zusammen = „Puma“.",
        "Incomplete Dominant. Jag/jag = Jaguar (bright golden tone, reduced pattern), Jag/Jag = Super Jaguar.":
            "Unvollständig dominant. Jag/jag = Jaguar (heller Goldton, reduzierte Zeichnung), Jag/Jag = Super Jaguar.",
        "Dominant, with a distinct Super form (\"Kalabash Reduction Gene\"). Krg/krg = Krg, Krg/Krg = Super Krg.":
            "Dominant, mit eigener Super-Form („Kalabash Reduction Gene“). Krg/krg = Krg, Krg/Krg = Super Krg.",
        "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.":
            "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.",
        "Incomplete Dominant. Dot/dot = Dot (typical Granite-like appearance), Dot/Dot = Super Dot.":
            "Unvollständig dominant. Dot/dot = Dot (typisches, Granite-ähnliches Aussehen), Dot/Dot = Super Dot.",
        "Dominant, with a distinct Super form. Web/web = Web (golden color, reduced pattern), Web/Web = Super Web.":
            "Dominant, mit eigener Super-Form. Web/web = Web (goldene Farbe, reduzierte Zeichnung), Web/Web = Super Web.",
        "Dominant, with a distinct Super form. Acd/acd = Acid (a granite-like morph), Acd/Acd = Super Acid.":
            "Dominant, mit eigener Super-Form. Acd/acd = Acid (eine Granite-ähnliche Morphe), Acd/Acd = Super Acid.",
        "Incomplete Dominant. Bng/bng = Bang (brighter orange, Orange-Dream-like appearance), Bng/Bng = Super Bang.":
            "Unvollständig dominant. Bng/bng = Bang (helleres Orange, ähnelt Orange Dream), Bng/Bng = Super Bang.",
        "Dominant, with a distinct Super form. Caf/caf = Cafe (darker animal, white flames, high contrast), Caf/Caf = Super Cafe.":
            "Dominant, mit eigener Super-Form. Caf/caf = Cafe (dunkleres Tier, weiße Flames, starker Kontrast), Caf/Caf = Super Cafe.",
        "Incomplete Dominant. Gob/gob = Gobi (reduced, bright morph), Gob/Gob = Super Gobi.":
            "Unvollständig dominant. Gob/gob = Gobi (reduzierte, helle Morphe), Gob/Gob = Super Gobi.",
        "Incomplete Dominant. Grm/grm = Grim (Granite-like, orange behind the head, striped neck, dots behind the head), Grm/Grm = Super Grim (aka \"Grim Reaper\").":
            "Unvollständig dominant. Grm/grm = Grim (Granite-ähnlich, Orange hinter dem Kopf, gestreifter Hals, Punkte hinter dem Kopf), Grm/Grm = Super Grim (auch „Grim Reaper“).",
        "Incomplete Dominant. Jed/jed = Jedi (striped appearance, more reduced, excessive flames), Jed/Jed = Super Jedi.":
            "Unvollständig dominant. Jed/jed = Jedi (gestreiftes Aussehen, stärker reduziert, sehr viele Flames), Jed/Jed = Super Jedi.",
        "Dominant, with a distinct Super form. Nov/nov = Nova (darker morph, reduced alien heads, white speckles in the flames), Nov/Nov = Super Nova.":
            "Dominant, mit eigener Super-Form. Nov/nov = Nova (dunklere Morphe, reduzierte Alienköpfe, weiße Sprenkel in den Flames), Nov/Nov = Super Nova.",
        "Dominant. Bad/bad = Black Adder (genetic black back), Bad/Bad = Super Black Adder.":
            "Dominant. Bad/bad = Black Adder (genetisch schwarzer Rücken), Bad/Bad = Super Black Adder.",
        "Dominant. Bgo/bgo = Bingo (Y-shaped marking behind the head, significant tail/neck stripe, irregular body patterning), Bgo/Bgo = Super Bingo.":
            "Dominant. Bgo/bgo = Bingo (Y-förmiges Zeichen hinter dem Kopf, deutlicher Schwanz-/Halsstreifen, unregelmäßige Körperzeichnung), Bgo/Bgo = Super Bingo.",
        "Dominant. Blz/blz = Blaze (a highlighter gene that makes most combos brighter), Blz/Blz = Super Blaze.":
            "Dominant. Blz/blz = Blaze (ein Highlighter-Gen, das die meisten Kombinationen heller macht), Blz/Blz = Super Blaze.",
        "Incomplete Dominant. Blt/blt = Blitz (broken-up alien heads that swirl around like a hurricane), Blt/Blt = Super Blitz.":
            "Unvollständig dominant. Blt/blt = Blitz (aufgebrochene Alienköpfe, die wie ein Wirbelsturm kreisen), Blt/Blt = Super Blitz.",
        "Incomplete Dominant. Crm/crm = Creme (significantly reduced appearance, clean sides, striped back), Crm/Crm = Super Creme.":
            "Unvollständig dominant. Crm/crm = Creme (deutlich reduziertes Aussehen, klare Seiten, gestreifter Rücken), Crm/Crm = Super Creme.",
        "Incomplete Dominant. Gnx/gnx = Genex (a highlighter gene mostly used in piebald combinations), Gnx/Gnx = Super Genex.":
            "Unvollständig dominant. Gnx/gnx = Genex (ein Highlighter-Gen, meist in Kombinationen mit Piebald genutzt), Gnx/Gnx = Super Genex.",
        "Dominant, with a distinct Super form. Nya/nya = Nyala (darker appearance, intensive flaming, dorsal stripe, faded orange color at the start of the neck), Nya/Nya = Super Nyala.":
            "Dominant, mit eigener Super-Form. Nya/nya = Nyala (dunkleres Aussehen, starkes Flaming, Rückenstreifen, verblasstes Orange am Halsansatz), Nya/Nya = Super Nyala.",
        "Incomplete Dominant. Orb/orb = Orbit (granite-type morph, orange right behind the head, striped neck, dots behind the head), Orb/Orb = Super Orbit.":
            "Unvollständig dominant. Orb/orb = Orbit (Granite-Morphe, Orange direkt hinter dem Kopf, gestreifter Hals, Punkte hinter dem Kopf), Orb/Orb = Super Orbit.",
        "Incomplete Dominant. Pxl/pxl = Pixel (granite-type morph, orange right behind the head, striped neck, dots behind the head), Pxl/Pxl = Super Pixel.":
            "Unvollständig dominant. Pxl/pxl = Pixel (Granite-Morphe, Orange direkt hinter dem Kopf, gestreifter Hals, Punkte hinter dem Kopf), Pxl/Pxl = Super Pixel.",
        "Incomplete Dominant. Qke/qke = Quake (genetic black back, increased pigmentation, overall darker look), Qke/Qke = Super Quake.":
            "Unvollständig dominant. Qke/qke = Quake (genetisch schwarzer Rücken, mehr Pigment, insgesamt dunkleres Aussehen), Qke/Qke = Super Quake.",
        "Incomplete Dominant. Sat/sat = Satin (black back, additional spotting, overall darker appearance), Sat/Sat = Super Satin.":
            "Unvollständig dominant. Sat/sat = Satin (schwarzer Rücken, zusätzliche Flecken, insgesamt dunkleres Aussehen), Sat/Sat = Super Satin.",
        "Incomplete Dominant. Hur/hur = Hurricane (increased pigmentation, disturbed alien heads, swirls resembling a hurricane), Hur/Hur = Super Hurricane (aka \"Hayabusa\").":
            "Unvollständig dominant. Hur/hur = Hurricane (mehr Pigment, gestörte Alienköpfe, Wirbel wie bei einem Wirbelsturm), Hur/Hur = Super Hurricane (auch „Hayabusa“).",
        "Incomplete Dominant. Cpr/cpr = Copper (similar in appearance to Mahogany, granite-like alien heads, darker appearance), Cpr/Cpr = Super Copper.":
            "Unvollständig dominant. Cpr/cpr = Copper (sieht Mahogany ähnlich, Granite-ähnliche Alienköpfe, dunkleres Aussehen), Cpr/Cpr = Super Copper.",
        "Incomplete Dominant. Fsn/fsn = Fusion (a highlighter gene), Fsn/Fsn = Super Fusion.":
            "Unvollständig dominant. Fsn/fsn = Fusion (ein Highlighter-Gen), Fsn/Fsn = Super Fusion.",
        "Incomplete Dominant. Ksm/ksm = Kosmos (extreme Granite-like morph, orange behind the head, striped neck, dots behind the head, extreme pigmentation in the alien heads), Ksm/Ksm = Super Kosmos.":
            "Unvollständig dominant. Ksm/ksm = Kosmos (extreme Granite-ähnliche Morphe, Orange hinter dem Kopf, gestreifter Hals, Punkte hinter dem Kopf, extremes Pigment in den Alienköpfen), Ksm/Ksm = Super Kosmos.",
        "Incomplete Dominant. Rpr/rpr = Reaper (granite-type morph, orange behind the head, striped neck, dots behind the head), Rpr/Rpr = Super Reaper.":
            "Unvollständig dominant. Rpr/rpr = Reaper (Granite-Morphe, Orange hinter dem Kopf, gestreifter Hals, Punkte hinter dem Kopf), Rpr/Rpr = Super Reaper.",
        "Dominant, with a distinct Super form. Stc/stc = Static (a granite-like morph), Stc/Stc = Super Static.":
            "Dominant, mit eigener Super-Form. Stc/stc = Static (eine Granite-ähnliche Morphe), Stc/Stc = Super Static.",
        "Incomplete Dominant. Trj/trj = Trojan (alien heads, intense orange color), Trj/Trj = Super Trojan.":
            "Unvollständig dominant. Trj/trj = Trojan (Alienköpfe, kräftiges Orange), Trj/Trj = Super Trojan.",
        "Incomplete Dominant. Wke/wke = Wookie (dark appearance, reduced alien heads, smaller size, intense flaming), Wke/Wke = Super Wookie.":
            "Unvollständig dominant. Wke/wke = Wookie (dunkles Aussehen, reduzierte Alienköpfe, kleinere Größe, starkes Flaming), Wke/Wke = Super Wookie.",
        "Incomplete Dominant. Zwd/zwd = Zuwadi (striped neck, dots behind the head, pixilated alien heads), Zwd/Zwd = Super Zuwadi.":
            "Unvollständig dominant. Zwd/zwd = Zuwadi (gestreifter Hals, Punkte hinter dem Kopf, verpixelte Alienköpfe), Zwd/Zwd = Super Zuwadi.",
        "Incomplete Dominant. Mar/mar = Mario (golden colour, sharp flames, white lining around flames), Mar/Mar = Super Mario.":
            "Unvollständig dominant. Mar/mar = Mario (goldene Farbe, scharfe Flames, weiße Linien um die Flames), Mar/Mar = Super Mario.",
        "Incomplete Dominant. Pch/pch = Peach (more orange appearance, reduction of the alien heads), Pch/Pch = Super Peach.":
            "Unvollständig dominant. Pch/pch = Peach (mehr Orange, reduzierte Alienköpfe), Pch/Pch = Super Peach.",
        "Incomplete Dominant. Rvn/rvn = Raven (black back, additional spotting, overall darker appearance), Rvn/Rvn = Super Raven.":
            "Unvollständig dominant. Rvn/rvn = Raven (schwarzer Rücken, zusätzliche Flecken, insgesamt dunkleres Aussehen), Rvn/Rvn = Super Raven.",
        "Dominant. Sgr/sgr = Sugar (genetic black back, white speckling on the sides especially combined with Pastel), Sgr/Sgr = Super Sugar.":
            "Dominant. Sgr/sgr = Sugar (genetisch schwarzer Rücken, weiße Sprenkel an den Seiten, besonders zusammen mit Pastel), Sgr/Sgr = Super Sugar.",
        "Incomplete Dominant. Vdo/vdo = Vudoo (striped neck, dots behind the head, pixilated alien heads), Vdo/Vdo = Super Vudoo.":
            "Unvollständig dominant. Vdo/vdo = Vudoo (gestreifter Hals, Punkte hinter dem Kopf, verpixelte Alienköpfe), Vdo/Vdo = Super Vudoo.",
        "Incomplete Dominant. Mos/mos = Mosaic (dorsal stripe, brighter appearance, alien heads outlined with dark black and white lined flames), Mos/Mos = Super Mosaic.":
            "Unvollständig dominant. Mos/mos = Mosaic (Rückenstreifen, helleres Aussehen, Alienköpfe umrandet von tiefschwarz und weiß gesäumten Flames), Mos/Mos = Super Mosaic.",
        "Dominant, with a distinct Super form. Rgn/rgn = Red Gene (darker orange look, often pops up in Black Head combos), Rgn/Rgn = Super Red Gene.":
            "Dominant, mit eigener Super-Form. Rgn/rgn = Red Gene (dunkleres Orange, taucht oft in Black-Head-Kombinationen auf), Rgn/Rgn = Super Red Gene.",
        "Incomplete Dominant. Rhd/rhd = Redhead (high contrast, black background, gold/rust patterning, white lines around alien heads, granite-like neck pattern), Rhd/Rhd = Super Redhead.":
            "Unvollständig dominant. Rhd/rhd = Redhead (starker Kontrast, schwarzer Grund, gold-/rostfarbene Zeichnung, weiße Linien um die Alienköpfe, Granite-ähnliche Halszeichnung), Rhd/Rhd = Super Redhead.",
        "Incomplete Dominant. Stk/stk = Striker (stretched out alien heads), Stk/Stk = Super Striker.":
            "Unvollständig dominant. Stk/stk = Striker (lang gezogene Alienköpfe), Stk/Stk = Super Striker.",
        "Incomplete Dominant. Tar/tar = Taronja (reduced pattern, black back, intense orange color), Tar/Tar = Super Taronja.":
            "Unvollständig dominant. Tar/tar = Taronja (reduzierte Zeichnung, schwarzer Rücken, kräftiges Orange), Tar/Tar = Super Taronja.",
        "Incomplete Dominant. Mck/mck = Mckenzie (brighter look, typical Fire headstamp), Mck/Mck = Super Mckenzie.":
            "Unvollständig dominant. Mck/mck = Mckenzie (helleres Aussehen, typisches Fire-Kopfzeichen), Mck/Mck = Super Mckenzie.",
        "Dominant, with a distinct Super form. Stg/stg = Stranger (dark appearance, large white pixilated alien heads, dorsal stripe), Stg/Stg = Super Stranger.":
            "Dominant, mit eigener Super-Form. Stg/stg = Stranger (dunkles Aussehen, große weiße verpixelte Alienköpfe, Rückenstreifen), Stg/Stg = Super Stranger.",
        "Incomplete Dominant. Nny/nny = Nanny (a granite type morph), Nny/Nny = Super Nanny.":
            "Unvollständig dominant. Nny/nny = Nanny (eine Granite-Morphe), Nny/Nny = Super Nanny.",
        "Incomplete Dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Part of a \"Black Eyed Leucistic\" complex, distinct from this engine's Blue-Eyed Leucistic BEL complex (Lesser/Mojave/Butter/Phantom/Het Daddy).":
            "Unvollständig dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Teil eines „Black Eyed Leucistic“-Komplexes, verschieden vom hier verwendeten Blue-Eyed-Leucistic-Komplex (BEL: Lesser/Mojave/Butter/Phantom/Het Daddy).",
        "Incomplete Dominant, 5th member of the BEL complex (with Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.":
            "Unvollständig dominant, fünftes Mitglied des BEL-Komplexes (mit Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.",
        "Incomplete Dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.":
            "Unvollständig dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.",
        "Incomplete Dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.":
            "Unvollständig dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.",
        "Incomplete Dominant. Wom/wom = Woma, Wom/Wom = Super Woma.":
            "Unvollständig dominant. Wom/wom = Woma, Wom/Wom = Super Woma.",
        "Incomplete Dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab combo = \"Saar Sable\".":
            "Unvollständig dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab zusammen = „Saar Sable“.",
        "Incomplete Dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.":
            "Unvollständig dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.",
        "Incomplete Dominant, homozygous lethal. Cha/cha = Champagne. Cha/Cha is not viable and excluded from combinations.":
            "Unvollständig dominant, reinerbig letal. Cha/cha = Champagne. Cha/Cha ist nicht lebensfähig und wird bei Kombinationen ausgeschlossen.",
        "Dominant. Sp/sp = Spider; Sp/Sp shows the same phenotype (no distinct homozygous form). Associated with a neurological \"wobble\" condition.":
            "Dominant. Sp/sp = Spider; Sp/Sp zeigt denselben Phänotyp (keine eigene reinerbige Form). Verbunden mit einem neurologischen „Wobble“.",
        "Incomplete Dominant, member of the BEL complex (with Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Unvollständig dominant, Mitglied des BEL-Komplexes (mit Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Zusammen mit einem anderen BEL-Mitglied entsteht der gemeinsame Name „Blue-Eyed Leucistic“.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name. Hon + Moj combo = \"Mohoney\".":
            "Unvollständig dominant, Mitglied des BEL-Komplexes (mit Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Zusammen mit einem anderen BEL-Mitglied entsteht der gemeinsame Name „Blue-Eyed Leucistic“. Hon + Moj zusammen = „Mohoney“.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Unvollständig dominant, Mitglied des BEL-Komplexes (mit Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Zusammen mit einem anderen BEL-Mitglied entsteht der gemeinsame Name „Blue-Eyed Leucistic“.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha combo = \"Opal Diamond\"; Hon + Pha combo = \"Leche\".":
            "Unvollständig dominant, Mitglied des BEL-Komplexes (mit Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha zusammen = „Opal Diamond“; Hon + Pha zusammen = „Leche“.",
        "True multi-allelic locus — Cinnamon and Black Pastel are different alleles of the same gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (neither super form).":
            "Genort mit mehreren Allelen – Cinnamon und Black Pastel sind verschiedene Allele desselben Gens. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Verbindung Cinnamon Black Pastel (keine der beiden Super-Formen).",
        "True multi-allelic locus — Albino and Candy are different alleles of the same recessive gene. A single copy of either allele (Alb/n or Cdy/n) is an invisible carrier, not a visible trait. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.":
            "Genort mit mehreren Allelen – Albino und Candy sind verschiedene Allele desselben rezessiven Gens. Eine einzelne Kopie eines Allels (Alb/n oder Cdy/n) heißt: unsichtbarer Träger, kein sichtbares Merkmal. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.",
        "True multi-allelic locus — Lace and GHI are different alleles of the same gene, both visible with a single copy. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.":
            "Genort mit mehreren Allelen – Lace und GHI sind verschiedene Allele desselben Gens, beide schon mit einer Kopie sichtbar. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Verbindung Lace Ghi.",
        "Incomplete Dominant. Ban/ban = Banana, Ban/Ban = Super Banana.":
            "Unvollständig dominant. Ban/ban = Banana, Ban/Ban = Super Banana.",
        "Incomplete Dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.":
            "Unvollständig dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.",
        "A/- = Agouti, a/a = Black.":
            "A/- = Agouti, a/a = Black.",
        "Recessive. b/b = Chocolate (Black base) or Black Eyed Argente (Agouti base).":
            "Rezessiv. b/b = Chocolate (Basis Black) oder Black Eyed Argente (Basis Agouti).",
        "Recessive. d/d = Blue (Black base) or Opal (Agouti base).":
            "Rezessiv. d/d = Blue (Basis Black) oder Opal (Basis Agouti).",
        "Recessive. p/p = Dove (Black base) or Argente (Agouti base).":
            "Rezessiv. p/p = Dove (Basis Black) oder Argente (Basis Agouti).",
        "Recessive, fully epistatic for color. c/c = Albino regardless of other color loci (still shows pattern/coat suffixes).":
            "Rezessiv, bei der Farbe vollständig epistatisch. c/c = Albino, egal welche anderen Farbgene vorhanden sind (Zusätze für Zeichnung/Fell werden weiter gezeigt).",
        "Recessive. di/di prefixes \"Dilute \" onto the computed color (e.g. Dilute Platinum). Does not affect Albino.":
            "Rezessiv. di/di setzt „Dilute “ vor die berechnete Farbe (z. B. Dilute Platinum). Hat keinen Einfluss auf Albino.",
        "Recessive, own independent color mutation — overrides b/d/p entirely. dg/dg = Dark Grey (Black base) or Dark Grey Agouti (Agouti base).":
            "Rezessiv, eigene unabhängige Farbmutation – überdeckt b/d/p vollständig. dg/dg = Dark Grey (Basis Black) oder Dark Grey Agouti (Basis Agouti).",
        "Recessive. u/u = Umbrous (suffix).":
            "Rezessiv. u/u = Umbrous (Zusatz am Ende).",
        "Dominant. Mo/mo or Mo/Mo = Mottled. Mo/Mo is viable (just more mottling).":
            "Dominant. Mo/mo oder Mo/Mo = Mottled. Mo/Mo ist lebensfähig (nur stärker gefleckt).",
        "Dominant, homozygous lethal. Mi/mi = Ruby Eyed Mottled. Distinct gene from Mo — together they produce \"Double (Ruby Eyed) Mottled\".":
            "Dominant, reinerbig letal. Mi/mi = Ruby Eyed Mottled. Ein anderes Gen als Mo – zusammen ergeben sie „Double (Ruby Eyed) Mottled“.",
        "Dominant, homozygous lethal. Si/si = Platinum, overrides A/B/D/P base color (still combines with Dilute prefix and pattern/coat suffixes).":
            "Dominant, reinerbig letal. Si/si = Platinum, überdeckt die Grundfarbe aus A/B/D/P (lässt sich weiter mit dem Zusatz Dilute und Zusätzen für Zeichnung/Fell kombinieren).",
        "Recessive coat texture. rx/rx = Rex.":
            "Rezessive Fellstruktur. rx/rx = Rex.",
        "Recessive coat texture. sa/sa = Satin.":
            "Rezessive Fellstruktur. sa/sa = Satin.",
        "Recessive coat texture. wa/wa = Wavy.":
            "Rezessive Fellstruktur. wa/wa = Wavy.",
        "Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.":
            "Ds/Ds wird als Black Eyed White gezeigt. Einige Züchter berichten, dass es ohne Modifikatorgen letal ist; der Genotyp ist also umstritten.",
        "Sapphire combined with Dominant Spot is not yet confirmed by all sources.":
            "Sapphire zusammen mit Dominant Spot ist noch nicht von allen Quellen bestätigt.",
        "Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.":
            "Rezessiv. d/d = Sapphire, ein blaugraues Agouti. 2019 zum ersten Mal gesehen.",
        "Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).":
            "Dominant. Ds/ds = Dominant Spot (weiße Flecken, Farbe vor allem entlang des Rückenstreifens). Ds/Ds = Black Eyed White (umstritten).",
        "Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese ist vorhanden, aber nicht sichtbar – dafür ist ein einschränkendes C-Allel nötig (ch, cm oder c)",
        "Homozygous Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Reinerbiges Burmese ist vorhanden, aber nicht sichtbar – dafür ist ein einschränkendes C-Allel nötig (ch, cm oder c)",
        "A/- = Agouti, a/a = Black":
            "A/- = Agouti, a/a = Black",
        "b/b = Chocolate (Black) or Chocolate Agouti":
            "b/b = Chocolate (Black) oder Chocolate Agouti",
        "Dominant, hypostatic to C-locus. Be/be or Be/Be = \"Black Eyed\" prefix on the base phenotype (Be + c/c = Ivory instead).":
            "Dominant, hypostatisch zum C-Genort. Be/be oder Be/Be = Zusatz „Black Eyed“ vor dem Grundphänotyp (Be + c/c = stattdessen Ivory).",
        "Requires restrictive C to express. Bu/bu = Burmese, Bu/Bu = Sable":
            "Braucht ein einschränkendes C, um sichtbar zu sein. Bu/bu = Burmese, Bu/Bu = Sable",
        "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese":
            "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese",
        "d/d = Russian Blue (Black) or Russian Blue Agouti":
            "d/d = Russian Blue (Black) oder Russian Blue Agouti",
        "g/g = American Blue (Black) or Opal (Agouti)":
            "g/g = American Blue (Black) oder Opal (Agouti)",
        "m/m = Mink (Black) or Cinnamon (Agouti). Required for Pearl/Merle to express.":
            "m/m = Mink (Black) oder Cinnamon (Agouti). Nötig, damit Pearl/Merle sichtbar werden.",
        "Recessive, separate locus from Mink (M). mo/mo is visually identical to Mink/Cinnamon but does not complement with M — a non-carrier at M paired with mo/mo still shows Mink/Cinnamon.":
            "Rezessiv, anderer Genort als Mink (M). mo/mo sieht genauso aus wie Mink/Cinnamon, ergänzt sich aber nicht mit M – auch ein Tier, das bei M kein Träger ist, zeigt mit mo/mo Mink/Cinnamon.",
        "p/p = Champagne (Black) or Amber (Agouti)":
            "p/p = Champagne (Black) oder Amber (Agouti)",
        "Pe/pe appends Pearl when m/m present. Pe/Pe is lethal.":
            "Pe/pe fügt Pearl hinzu, wenn m/m vorhanden ist. Pe/Pe ist letal.",
        "r/r = Beige (Black) or Topaz (Agouti)":
            "r/r = Beige (Black) oder Topaz (Agouti)",
        "Me/me appends Merle when m/m present. Me/Me appends Extreme Merle (not lethal, per AFRMA).":
            "Me/me fügt Merle hinzu, wenn m/m vorhanden ist. Me/Me fügt Extreme Merle hinzu (laut AFRMA nicht letal).",
        "Dominant. Dal/dal = Dalmatian. Dal/Dal is lethal.":
            "Dominant. Dal/dal = Dalmatian. Dal/Dal ist letal.",
        "Dominant. Dw/dw or Dw/Dw = Downunder; combines with certain H-locus genotypes for a specific compound name.":
            "Dominant. Dw/dw oder Dw/Dw = Downunder; ergibt mit bestimmten Genotypen am H-Genort einen eigenen zusammengesetzten Namen.",
        "Multi-allele. H/H = Self (no marking), h/h = Hooded. Hre/Hre (Double Essex) is assumed homozygous lethal.":
            "Mehrere Allele. H/H = Self (keine Zeichnung), h/h = Hooded. Hre/Hre (Double Essex) gilt als reinerbig letal.",
        "Recessive, separate from H-locus. hs/hs combines with the H-locus genotype to produce a specific pattern name.":
            "Rezessiv, getrennt vom H-Genort. hs/hs ergibt zusammen mit dem Genotyp am H-Genort einen bestimmten Zeichnungsnamen.",
        "Dominant. Ma/ma = Marble. Ma/Ma is possibly lethal/problematic.":
            "Dominant. Ma/ma = Marble. Ma/Ma ist möglicherweise letal/problematisch.",
        "Recessive. ro/ro = Roan (progressive white hairs).":
            "Rezessiv. ro/ro = Roan (fortschreitend weiße Haare).",
        "Recessive. sf/sf = Snowflake, simply appended to whatever marking phenotype already exists.":
            "Rezessiv. sf/sf = Snowflake, wird einfach an die vorhandene Zeichnung angehängt.",
        "Recessive. wh/wh = Whiteside (both white flanks).":
            "Rezessiv. wh/wh = Whiteside (beide Flanken weiß).",
        "Dominant. Ws/w = White Spot. Ws/Ws is lethal.":
            "Dominant. Ws/w = White Spot. Ws/Ws ist letal.",
        "Dominant. Re/re = Rex, Re/Re = Double Rex.":
            "Dominant. Re/re = Rex, Re/Re = Double Rex.",
        "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Official genetic code unknown.":
            "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Offizieller genetischer Code unbekannt.",
        "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is suspected lethal in utero.":
            "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm ist vermutlich schon im Mutterleib letal.",
        "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu carries a very high risk of deformities.":
            "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu hat ein sehr hohes Risiko für Missbildungen.",
        "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stronger expression). Longer, softer/silkier coat.":
            "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stärker ausgeprägt). Längeres, weicheres/seidigeres Fell.",
        "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (distinct stronger expression). Fine, lustrous/satin-like coat.":
            "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (deutlich stärker ausgeprägt). Feines, glänzendes/satinartiges Fell.",
        "Recessive. hr/hr = Hairless (Rhino, no coat).":
            "Rezessiv. hr/hr = Hairless (Rhino, kein Fell).",
        "Recessive. hrl/hrl = Harley (patchy coat). Official genetic code unknown.":
            "Rezessiv. hrl/hrl = Harley (lückiges Fell). Offizieller genetischer Code unbekannt.",
        "Recessive. sa/sa = Satin (shiny coat).":
            "Rezessiv. sa/sa = Satin (glänzendes Fell).",
        "Recessive. nz/nz = Angora (long coat). New Zealand lines only.":
            "Rezessiv. nz/nz = Angora (langes Fell). Nur in neuseeländischen Linien.",
        "Recessive. fz/fz = Fuzz (Nude).":
            "Rezessiv. fz/fz = Fuzz (Nude).",
        "Recessive. pw/pw = Werewolf (Patchwork).":
            "Rezessiv. pw/pw = Werewolf (Patchwork).",
        "Recessive. du/du = Dumbo (low-set ears).":
            "Rezessiv. du/du = Dumbo (tief angesetzte Ohren).",
        "Recessive. dr/dr = Dwarf (small body size).":
            "Rezessiv. dr/dr = Dwarf (geringe Körpergröße).",
        "Dominant, tailless. Mx/mx = Manx. Mx/Mx is homozygous lethal.":
            "Dominant, schwanzlos. Mx/mx = Manx. Mx/Mx ist reinerbig letal.",
        "Some lines are white-bellied agouti (Aw) instead of agouti tan (A/at) • Aw/Aw chinchillas breed true.":
            "Einige Linien sind White-Bellied Agouti (Aw) statt Agouti Tan (A/at) • Aw/Aw-Chinchillas vererben rein.",
        "White-bellied agouti (Aw): agouti top with a white/cream/tan belly. Unstandardized; Aw/A, Aw/at, Aw/a and Aw/ae look the same.":
            "White-Bellied Agouti (Aw): oben Agouti, Bauch weiß/creme/tan. Nicht standardisiert; Aw/A, Aw/at, Aw/a und Aw/ae sehen gleich aus.",
        "Kit selection markers necessary":
            "Auswahl von Kit-Markern nötig",
        "Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.":
            "Blue ist nicht bestätigt: Die Quellen sind sich nicht einig, ob es eine Verdünnung (d), Non-Agouti (a) oder ein Gen vom Typ Umbrous ist. Hier als rezessive Verdünnung behandelt.",
        "Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.":
            "Das Symbol für den Cinnamon-Genort ist je nach Quelle verschieden (b, c, p). Jungtiere haben rubinrote Augen, die mit dem Alter dunkler werden, außer zusammen mit einem Scheckungsgen.",
        "Husky carriers (H/h) can already show a slightly lightened coat.":
            "Träger von Husky (H/h) können schon ein leicht aufgehelltes Fell zeigen.",
        "Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.":
            "Dominant Spot: Reinerbig (Ds/Ds) wird als letal behandelt, aber die Quellen sind sich nicht einig.",
        "Ds/Ds is treated as lethal; sources disagree on the homozygous effect.":
            "Ds/Ds wird als letal behandelt; über die reinerbige Wirkung sind sich die Quellen nicht einig.",
        "Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).":
            "Husky + Whiteface wird als Dark Eared White beschrieben (graue Ohren und Haaransätze).",
        "Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.":
            "Platinum verblasst mit dem Alter zu Weiß. Der Genotyp von Platinum wird je nach Quelle verschieden angegeben.",
        "Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.":
            "Rezessiv. d/d = Blue (Lilac mit Cinnamon). Um welches Gen es geht, ist zwischen den Quellen nicht bestätigt.",
        "Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.":
            "Rezessiv. b/b = Cinnamon, ein helleres, cremiges Agouti. Jungtiere haben rubinrote Augen, die mit dem Alter dunkler werden.",
        "Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.":
            "Rezessives Whiteface. h/h = Husky (helles Gesicht, aufgehellter Rücken). H/h ist schon leicht aufgehellt.",
        "Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.":
            "Dominant, reinerbig letal. Wf/wf = helles Gesicht mit kaum aufgehelltem Rücken. Ergibt mit Husky oder Pied weiße Tiere.",
        "Recessive. s/s = irregular colour patches with sharp edges.":
            "Rezessiv. s/s = unregelmäßige Farbflecken mit scharfen Rändern.",
        "Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.":
            "Dominant, Flecken mit unscharfen Rändern. Ds/Ds wird als letal behandelt (die Quellen sind sich nicht einig). Ds/ds mit s/s = Snowbear.",
        "Recessive. d/d = Sapphire (Agouti base) or Russian Blue (Black base).":
            "Rezessiv. d/d = Sapphire (Basis Agouti) oder Russian Blue (Basis Black).",
        "Recessive. p/p = Yellow Agouti (Agouti base) or Dove (Black base).":
            "Rezessiv. p/p = Yellow Agouti (Basis Agouti) oder Dove (Basis Black).",
        "Recessive. m/m = Brown (Agouti base) or Chocolate (Black base).":
            "Rezessiv. m/m = Brown (Basis Agouti) oder Chocolate (Basis Black).",
        "Dominant. Ma/ma or Ma/Ma overrides the base color entirely with its own named series (Mandarin, Camel, Pink Eyed Mandarin, etc.), regardless of A/a.":
            "Dominant. Ma/ma oder Ma/Ma überdeckt die Grundfarbe vollständig mit einer eigenen Namensreihe (Mandarin, Camel, Pink Eyed Mandarin usw.), unabhängig von A/a.",
        "Dominant. Pe/pe or Pe/Pe = \" Pearl\" suffix onto the base color.":
            "Dominant. Pe/pe oder Pe/Pe = Zusatz „ Pearl“ hinter der Grundfarbe.",
        "Dominant. Me/me or Me/Me = \" Merle\" suffix onto the base color.":
            "Dominant. Me/me oder Me/Me = Zusatz „ Merle“ hinter der Grundfarbe.",
        "Dominant, dosage-independent. U/u or U/U = \" Umbrous\" suffix.":
            "Dominant, unabhängig von der Zahl der Kopien. U/u oder U/U = Zusatz „ Umbrous“.",
        "Dominant, homozygous lethal, hybrid/shared gene with Campbells. Mi/mi = \" Ruby Eyed Mottled\" suffix.":
            "Dominant, reinerbig letal, Hybridgen/gemeinsames Gen mit Campbell-Zwerghamstern. Mi/mi = Zusatz „ Ruby Eyed Mottled“.",
        "Recessive. s/s = \" Pied\" suffix.":
            "Rezessiv. s/s = Zusatz „ Pied“.",
        "Incomplete dominant, homozygous lethal, hybrid/shared gene with Syrian Hamster. Wh/wh = \" Imperial\" suffix.":
            "Unvollständig dominant, reinerbig letal, Hybridgen/gemeinsames Gen mit dem Goldhamster. Wh/wh = Zusatz „ Imperial“.",
        "Super Satin (Sa/Sa) carries a high risk of health complications.":
            "Super Satin (Sa/Sa) hat ein hohes Risiko für gesundheitliche Probleme.",
        "A/- = (Golden) Agouti, a/a = Black":
            "A/- = (Golden) Agouti, a/a = Black",
        "Recessive. b/b = Rust (Agouti) or Chocolate (Black).":
            "Rezessiv. b/b = Rust (Agouti) oder Chocolate (Black).",
        "Recessive, epistatic. cd/cd = Dark-Eared White regardless of base (Red Eyed White with p/p).":
            "Rezessiv, epistatisch. cd/cd = Dark-Eared White, egal welche Grundfarbe (Red Eyed White mit p/p).",
        "Recessive. ce/ce = Extreme Dilute Black (Black) or Extreme Dilute Golden (Agouti).":
            "Rezessiv. ce/ce = Extreme Dilute Black (Black) oder Extreme Dilute Golden (Agouti).",
        "Recessive. d/d = Blue (Black) or Golden Dilute (Agouti).":
            "Rezessiv. d/d = Blue (Black) oder Golden Dilute (Agouti).",
        "Recessive. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).":
            "Rezessiv. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).",
        "Recessive, epistatic. e/e = Black Eyed Cream regardless of A-locus base.":
            "Rezessiv, epistatisch. e/e = Black Eyed Cream, egal was am A-Genort steht.",
        "Recessive. p/p = Cinnamon (Agouti) or Dove (Black).":
            "Rezessiv. p/p = Cinnamon (Agouti) oder Dove (Black).",
        "Incomplete Dominant. Sg/sg = Silver Grey (Agouti, dosage-independent) or Dingy Black (Black). Sg/Sg = Silver Black (Black) — dosage matters on Black/Cream bases only.":
            "Unvollständig dominant. Sg/sg = Silver Grey (Agouti, unabhängig von der Zahl der Kopien) oder Dingy Black (Black). Sg/Sg = Silver Black (Black) – die Zahl der Kopien zählt nur bei Black/Cream als Basis.",
        "Incomplete Dominant, homozygous lethal. Lg/lg = Light Grey (Agouti) or Dingy Black (Black).":
            "Unvollständig dominant, reinerbig letal. Lg/lg = Light Grey (Agouti) oder Dingy Black (Black).",
        "Dominant. U/u = U/U = Umbrous (same name regardless of dosage) — Mahogany (Black) or Golden Umbrous (Agouti).":
            "Dominant. U/u = U/U = Umbrous (gleicher Name, egal wie viele Kopien) – Mahogany (Black) oder Golden Umbrous (Agouti).",
        "Dominant. Ba/ba = Ba/Ba = Banded (same name regardless of dosage). Folds into Tricolor with To/to.":
            "Dominant. Ba/ba = Ba/Ba = Banded (gleicher Name, egal wie viele Kopien). Wird mit To/to zu Tricolor.",
        "Incomplete Dominant, homozygous lethal in utero. Ds/ds = Dominant Spot. Folds into Tricolor with To/to.":
            "Unvollständig dominant, reinerbig schon im Mutterleib letal. Ds/ds = Dominant Spot. Wird mit To/to zu Tricolor.",
        "Incomplete Dominant, homozygous lethal. Wh/wh = Roan (on e/e base) or White Bellied (on other bases).":
            "Unvollständig dominant, reinerbig letal. Wh/wh = Roan (Basis e/e) oder White Bellied (andere Grundfarben).",
        "Recessive. s/s = Pied. Folds into Tricolor with To/to.":
            "Rezessiv. s/s = Pied. Wird mit To/to zu Tricolor.",
        "Recessive. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled with To/to).":
            "Rezessiv. rd/rd = Recessive Dappled (mit To/to: Tortoiseshell Recessive Dappled).",
        "Recessive. hr/hr = Hairless.":
            "Rezessiv. hr/hr = Hairless.",
        "Recessive. l/l = Longhair. l/l + rx/rx = Longhair Rex.":
            "Rezessiv. l/l = Longhair. l/l + rx/rx = Longhair Rex.",
        "Recessive. rx/rx = Rex. l/l + rx/rx = Longhair Rex.":
            "Rezessiv. rx/rx = Rex. l/l + rx/rx = Longhair Rex.",
        "Incomplete Dominant, not lethal but homozygote is high-risk. Sa/sa = Satin. Sa/Sa = Super Satin (high risk of complications).":
            "Unvollständig dominant, nicht letal, aber reinerbig mit hohem Risiko. Sa/sa = Satin. Sa/Sa = Super Satin (hohes Risiko für Probleme).",
        "Sex-linked (X-linked) Dominant. Males (To/Y) and homozygous females (To/To) share the \"solid\" name; heterozygous females (To/to) show a \"Tortoiseshell\" variant.":
            "Geschlechtsgebunden (auf dem X-Chromosom), dominant. Männchen (To/Y) und reinerbige Weibchen (To/To) haben denselben „einfarbigen“ Namen; mischerbige Weibchen (To/to) zeigen eine „Tortoiseshell“-Variante.",
        "A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.":
            "A/- = Agouti (geticktes Fell, weißer Bauch), a/a = einfarbig, z. B. Black.",
        "Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.":
            "Mehrere Allele: C (volle Farbe) > chm (Colorpoint) > chh (Himalayan). chm/chm auf Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.",
        "Recessive. d/d lightens the colour; on Black it gives Blue.":
            "Rezessiv. d/d hellt die Farbe auf; auf Black entsteht Blue.",
        "Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.":
            "Mehrere Allele: E > e > ef. e/e = weniger Schwarz und mehr Gelb (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, der mit dem Alter verblasst.",
        "Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).":
            "Rezessiv. g/g entfernt fast alles Gelb (Grey Agouti, Slate). Die AGS nennt dieses Gen Underwhite Dense (uw[d]).",
        "Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.":
            "Rezessiv. p/p = rosa oder rubinrote Augen und ein helleres Fell, z. B. Argente Golden oder Lilac.",
        "Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.":
            "Dominant, reinerbig letal. Sp/ns = Spotted, ns/ns = keine Scheckung.",
        "With one chm or chh allele this colour is usually paler; the AGS puts \"Light\" in front of the name.":
            "Mit einem Allel chm oder chh ist diese Farbe meist blasser; die AGS setzt „Light“ vor den Namen.",
        "The AGS calls this combination Light Colorpoint Silver Nutmeg.":
            "Die AGS nennt diese Kombination Light Colorpoint Silver Nutmeg.",
        "The AGS calls this combination Silver Schimmel.":
            "Die AGS nennt diese Kombination Silver Schimmel.",
        "The AGS calls this combination Red-Eyed Silver Schimmel.":
            "Die AGS nennt diese Kombination Red-Eyed Silver Schimmel.",
        "The AGS calls this spotted combination Champagne.":
            "Die AGS nennt diese gescheckte Kombination Champagne.",
        "The AGS calls this spotted combination Honey Cream.":
            "Die AGS nennt diese gescheckte Kombination Honey Cream.",
        "The AGS calls this spotted combination Strawberry Cream.":
            "Die AGS nennt diese gescheckte Kombination Strawberry Cream.",
        "Schimmel gerbils are born coloured; the colour fades with age.":
            "Schimmel-Rennmäuse werden farbig geboren; die Farbe verblasst mit dem Alter.",
        "There is no generally accepted name for the dilute (d/d) version of this colour.":
            "Für die verdünnte Form (d/d) dieser Farbe gibt es keinen allgemein anerkannten Namen.",
        "Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.":
            "Verpaare keine zwei gescheckten Rennmäuse: Jungtiere mit Sp/Sp sterben vor der Geburt.",
        "Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.":
            "Rezessiv. b/b = Cinnamon, ein helleres, gelbliches Braun mit rosa Ohren.",
        "Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.":
            "Rezessiv. p/p = Argente, sandgelbes Fell mit rosa Augen. Mit b/b oder r/r = Silver Fawn.",
        "Recessive. r/r = red eyes and a lighter coat.":
            "Rezessiv. r/r = rote Augen und ein helleres Fell.",
        "Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.":
            "Dominant. W/w = Headspot, W/W = Pied, manchmal ganz weiß.",
        "Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.":
            "Ruby Eye Dilution und Cinnamon sehen ähnlich aus; an den roten Augen erkennst du den Unterschied.",
        "This combination has no official name yet.":
            "Diese Kombination hat noch keinen offiziellen Namen.",
        "Health: \"scanning\" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.":
            "Gesundheit: Bei Tieren mit Cinnamon und Argente zusammen wurden „Scanning“ (Pendeln mit dem Kopf) und teilweise Blindheit beobachtet.",
        "Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.":
            "Träger von Cinnamon (B/b) können schon ein etwas helleres Fell und hellere Ohren haben.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.":
            "W/W reicht von gescheckt bis ganz weiß; das lässt sich am Genotyp nicht vorhersagen. Ein ganz weißes Tier heißt Platinum.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.":
            "W/W reicht von gescheckt bis ganz weiß; das lässt sich am Genotyp nicht vorhersagen. Ein ganz weißes Tier heißt High White.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.":
            "W/W reicht von gescheckt bis ganz weiß; das lässt sich am Genotyp nicht vorhersagen. Ein ganz weißes Tier heißt Pink Eyed White.",
    },
};
