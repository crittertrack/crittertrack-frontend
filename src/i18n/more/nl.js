// Texts that are looked up by their exact English sentence. Loaded together with the locale file.
export default {
    // Messages from the backend, without the final full stop (see utils/serverMessage.js)
    server: {
        "Choose at least one part of the calendar": "Kies minstens één onderdeel van de kalender.",
        "Choose at least one filter first": "Kies eerst minstens één filter.",
        "You have already saved this search": "Je hebt deze zoekopdracht al bewaard.",
        "You can save at most 10 searches": "Je kunt hoogstens 10 zoekopdrachten bewaren.",
        "This search no longer exists": "Deze zoekopdracht bestaat niet meer.",
        "Fill in the name of the sitter": "Vul de naam van de oppas in.",
        "Choose a first and a last day": "Kies een eerste en een laatste dag.",
        "The last day is in the past": "De laatste dag is al voorbij.",
        "A link can be used for at most 90 days": "Een link kan hoogstens 90 dagen gelden.",
        "Choose at least one enclosure": "Kies minstens één verblijf.",
        "This link no longer exists": "Deze link bestaat niet meer.",
        "You can have at most 10 active links": "Je kunt hoogstens 10 actieve links hebben.",
        "This link has been stopped": "Deze link is gestopt.",
        "This link no longer works. Ask the owner of the animals for a new one": "Deze link werkt niet meer. Vraag de eigenaar van de dieren om een nieuwe.",
        "You can only tick things off on the day itself": "Afvinken kan alleen op de dag zelf.",
        "This task has been changed. Look at the list again": "Deze taak is veranderd. Bekijk de lijst opnieuw.",
        "It is too early for this dose": "Het is te vroeg voor deze dosis.",
        "Write a message first": "Schrijf eerst een bericht.",
        "You have sent a lot of messages today. Call the owner if it is urgent": "Je hebt vandaag al veel berichten gestuurd. Bel de eigenaar als het dringend is.",
        "Choose a CSV or Excel file":
            "Kies een CSV- of Excel-bestand.",
        "No rows were found in this file. The first row must have the names of the columns":
            "In dit bestand zijn geen rijen gevonden. In de eerste rij moeten de namen van de kolommen staan.",
        "This file is too large. The maximum is 5 MB":
            "Dit bestand is te groot. Het mag maximaal 5 MB zijn.",
        "The file could not be read":
            "Het bestand kan niet worden gelezen.",
        "The import could not be checked. Try again":
            "De import kon niet worden gecontroleerd. Probeer het opnieuw.",
        "The import stopped halfway. You can start it again: animals that were already added are skipped":
            "De import is halverwege gestopt. Je kunt hem opnieuw starten: dieren die al zijn toegevoegd, worden overgeslagen.",
        "Login failed. Please check your email and password, and try again. If the user counter does not show a count, server might be down for maintenance":
            "Inloggen is mislukt. Controleer je e-mailadres en wachtwoord en probeer het opnieuw. Zie je geen aantal bij de gebruikersteller, dan is de server misschien in onderhoud.",
        "System is under maintenance. Please check back later":
            "Het systeem is in onderhoud. Probeer het later opnieuw.",
        "Login blocked: This IP address has been banned from accessing your account":
            "Inloggen is geblokkeerd: dit IP-adres heeft geen toegang meer tot je account.",
        "This IP address has been banned from creating accounts":
            "Dit IP-adres mag geen accounts meer aanmaken.",
        "Invalid credentials: User not found":
            "Er is geen account met deze gegevens gevonden.",
        "Invalid credentials: Password reset required":
            "Je moet eerst je wachtwoord opnieuw instellen.",
        "Invalid credentials: Password mismatch":
            "Het wachtwoord is niet juist.",
        "Invalid email format":
            "Dit is geen geldig e-mailadres.",
        "User not found":
            "Gebruiker niet gevonden.",
        "User profile not found":
            "Gebruikersprofiel niet gevonden.",
        "Email, password, and personal name are required":
            "Vul je e-mailadres, wachtwoord en naam in.",
        "Email, password, and personal name are required for registration":
            "Vul je e-mailadres, wachtwoord en naam in.",
        "Email and verification code are required":
            "Vul je e-mailadres en de verificatiecode in.",
        "Email is required":
            "Vul je e-mailadres in.",
        "Email and password are required for login":
            "Vul je e-mailadres en wachtwoord in.",
        "Email, token, and new password are required":
            "Er ontbreken gegevens. Open de link uit de e-mail opnieuw en vul een nieuw wachtwoord in.",
        "No pending verification found for this email":
            "Voor dit e-mailadres staat geen verificatie open.",
        "Email already in use":
            "Dit e-mailadres is al in gebruik.",
        "Email address is already in use":
            "Dit e-mailadres is al in gebruik.",
        "Email address is already in use by another account":
            "Dit e-mailadres is al in gebruik bij een ander account.",
        "Email already registered and verified":
            "Dit e-mailadres is al geregistreerd en geverifieerd.",
        "Email already verified":
            "Dit e-mailadres is al geverifieerd.",
        "Enter the 6-digit verification code":
            "Vul de verificatiecode van 6 cijfers in.",
        "Failed to change password":
            "Je wachtwoord kon niet worden gewijzigd.",
        "Password must be at least 6 characters long":
            "Je wachtwoord moet minstens 6 tekens lang zijn.",
        "Password is required":
            "Vul je wachtwoord in.",
        "Password required":
            "Vul je wachtwoord in.",
        "Invalid password":
            "Het wachtwoord is niet juist.",
        "2FA not enabled for this account":
            "Tweestapsverificatie staat niet aan voor dit account.",
        "2FA code is required":
            "Vul de verificatiecode in.",
        "No valid 2FA code found. Please request a new code":
            "Er is geen geldige verificatiecode. Vraag een nieuwe code aan.",
        "Invalid 2FA code":
            "De verificatiecode klopt niet.",
        "New email address is required":
            "Vul een nieuw e-mailadres in.",
        "New email must be different from current email":
            "Het nieuwe e-mailadres moet anders zijn dan het huidige.",
        "If the email exists, a reset link has been sent":
            "Als dit e-mailadres bij ons bekend is, is er een link verstuurd om je wachtwoord opnieuw in te stellen.",
        "Invalid or expired reset token":
            "De link om je wachtwoord opnieuw in te stellen is ongeldig of verlopen. Vraag een nieuwe aan.",
        "Invalid reset token":
            "De link om je wachtwoord opnieuw in te stellen is ongeldig of verlopen. Vraag een nieuwe aan.",
        "Enter a valid recovery email address":
            "Vul een geldig herstel-e-mailadres in.",
        "Recovery email must be different from your sign-in email":
            "Je herstel-e-mailadres moet anders zijn dan het adres waarmee je inlogt.",
        "Current password is required":
            "Vul je huidige wachtwoord in.",
        "Current password is incorrect":
            "Je huidige wachtwoord klopt niet.",
        "Request a recovery email verification code first":
            "Vraag eerst een verificatiecode aan voor je herstel-e-mailadres.",
        "Recovery email verification code has expired. Request a new code":
            "De verificatiecode is verlopen. Vraag een nieuwe aan.",
        "Too many incorrect codes. Request a new verification code":
            "Te veel verkeerde codes. Vraag een nieuwe verificatiecode aan.",
        "Invalid recovery email verification code":
            "De verificatiecode klopt niet.",
        "A verification code has been sent to the recovery email address":
            "Er is een verificatiecode naar je herstel-e-mailadres gestuurd.",
        "Verification code has expired":
            "De verificatiecode is verlopen.",
        "Invalid verification code":
            "De verificatiecode klopt niet.",
        "Invalid code format. Must be 6 digits":
            "De code moet uit 6 cijfers bestaan.",
        "No valid verification code found. Please request a new one":
            "Er is geen geldige verificatiecode. Vraag een nieuwe aan.",
        "Too many failed attempts. Please request a new code":
            "Te veel mislukte pogingen. Vraag een nieuwe code aan.",
        "Too many attempts. Please wait a while and try again":
            "Te veel pogingen. Wacht even en probeer het later opnieuw.",
        "Too many attempts. Code blocked":
            "Te veel pogingen. De code is geblokkeerd.",
        "Please wait before requesting a new code":
            "Wacht even voordat je een nieuwe code aanvraagt.",
        "No code to resend. Please request a new code":
            "Er is geen code om opnieuw te versturen. Vraag een nieuwe aan.",
        "Code resend not available yet":
            "Je kunt de code nog niet opnieuw laten versturen.",
        "Too many resend attempts":
            "De code is te vaak opnieuw verstuurd.",
        "Maximum resend attempts exceeded. Please try again later":
            "De code is te vaak opnieuw verstuurd. Probeer het later opnieuw.",
        "Not authorized":
            "Je hebt hier geen toestemming voor.",
        "Admin access required":
            "Alleen beheerders kunnen dit.",
        "Admin or moderator access required":
            "Alleen beheerders en moderators kunnen dit.",
        "Animal not found":
            "Dier niet gevonden.",
        "Public animal not found":
            "Dit dier is niet openbaar of bestaat niet meer.",
        "One or both animals not found":
            "Een of beide dieren zijn niet gevonden.",
        "Could not find one or both animals, or you do not own them":
            "Een of beide dieren zijn niet gevonden of niet van jou.",
        "Animal not found or you do not have permission to view it":
            "Dit dier is niet gevonden of je mag het niet bekijken.",
        "Animal not found or you do not have permission to view its logs":
            "Dit dier is niet gevonden of je mag het niet bekijken.",
        "Animal not found or you do not have permission to edit it":
            "Dit dier is niet gevonden of je mag het niet aanpassen.",
        "Animal not found or you do not have permission to delete it":
            "Dit dier is niet gevonden of je mag het niet verwijderen.",
        "Animal not found or access denied":
            "Dit dier is niet gevonden of je hebt er geen toegang toe.",
        "Animal not found or does not belong to user":
            "Dit dier is niet gevonden of niet van jou.",
        "Animal not found or user does not own this animal":
            "Dit dier is niet gevonden of niet van jou.",
        "Animal not found or does not own this animal":
            "Dit dier is niet gevonden of niet van jou.",
        "Animal not found or you do not own this animal":
            "Dit dier is niet gevonden of niet van jou.",
        "Animal not found or you are not the owner":
            "Dit dier is niet gevonden of niet van jou.",
        "Animal not found or you are not the current owner":
            "Dit dier is niet gevonden of niet van jou.",
        "Some animals were not found or you are not the owner":
            "Een aantal dieren is niet gevonden of niet van jou.",
        "Feeding quantity must be a positive number":
            "De hoeveelheid voer moet groter zijn dan 0.",
        "Parents must be the same species":
            "De ouders moeten dezelfde diersoort zijn.",
        "Name is required":
            "Vul een naam in.",
        "Species is required":
            "Kies een diersoort.",
        "Species name is required":
            "Vul de naam van de diersoort in.",
        "Species already exists":
            "Deze diersoort bestaat al.",
        "Name and category are required":
            "Vul een naam en een categorie in.",
        "One of these animals has a pending transfer request. Withdraw it before merging":
            "Voor een van deze dieren staat nog een overdrachtsverzoek open. Trek dat eerst in voordat je ze samenvoegt.",
        "This animal was transferred to you by someone else and cannot be removed by merging. Keep this one instead":
            "Dit dier is door iemand anders aan je overgedragen en kan niet door samenvoegen worden verwijderd. Houd juist dit dier.",
        "These animals have changed in the meantime. Compare them again":
            "Deze dieren zijn intussen gewijzigd. Vergelijk ze opnieuw.",
        "Failed to compare animals":
            "Het vergelijken van de dieren is mislukt.",
        "These animals are recorded as parent and offspring, so they cannot be merged":
            "Deze dieren staan geregistreerd als ouder en nakomeling en kunnen daarom niet worden samengevoegd.",
        "This animal has a pending transfer request. Withdraw it before deleting":
            "Voor dit dier staat nog een overdrachtsverzoek open. Trek dat eerst in voordat je het dier verwijdert.",
        "You received this animal from someone else, so you cannot delete it. You can return it, pass it on or archive it":
            "Je kreeg dit dier van iemand anders, dus je kunt het niet verwijderen. Je kunt het teruggeven, doorgeven of archiveren.",
        "Transfer type is invalid":
            "Dit soort overdracht bestaat niet.",
        "This animal has changed owner in the meantime":
            "Dit dier heeft intussen een andere eigenaar.",
        "Animal not found or you did not make its profile":
            "Dit dier is niet gevonden, of jij hebt het profiel niet gemaakt.",
        "The current owner no longer has an account":
            "De huidige eigenaar heeft geen account meer.",
        "The person you got this animal from no longer has an account":
            "Degene van wie je dit dier kreeg, heeft geen account meer.",
        "You are not authorized to send a reminder for this transfer":
            "Je kunt voor deze overdracht geen herinnering sturen.",
        "You can send one reminder per day":
            "Je kunt één herinnering per dag sturen.",
        "Invalid transfer request":
            "Dit overdrachtsverzoek is ongeldig.",
        "Internal server error while handling the transfer":
            "Er ging iets mis bij de overdracht. Probeer het later opnieuw.",
        "Not authorized to recall this animal":
            "Je mag dit dier niet terughalen.",
        "Original owner profile not found":
            "Het profiel van de oorspronkelijke eigenaar is niet gevonden.",
        "You cannot hide animals you own. Use delete instead":
            "Je kunt je eigen dieren niet verbergen. Verwijder het dier in plaats daarvan.",
        "You do not have view-only access to this animal":
            "Je hebt geen leestoegang tot dit dier.",
        "Social media URL too long":
            "De link naar je sociale media is te lang.",
        "Litter not found":
            "Nest niet gevonden.",
        "Not your litter":
            "Dit nest is niet van jou.",
        "Litter not found or access denied":
            "Dit nest is niet gevonden of je hebt er geen toegang toe.",
        "Litter not found or does not belong to user":
            "Dit nest is niet gevonden of niet van jou.",
        "Litter not found or user does not own this litter":
            "Dit nest is niet gevonden of niet van jou.",
        "Maximum of 5 images per litter":
            "Je kunt maximaal 5 afbeeldingen per nest toevoegen.",
        "Image too large (maximum 500 KB). Please pick a smaller image or crop it first":
            "De afbeelding is te groot (maximaal 500 KB). Kies een kleinere of snijd hem eerst bij.",
        "Invalid image file":
            "Dit is geen geldige afbeelding.",
        "No image file provided":
            "Kies een afbeelding.",
        "Image not found":
            "Afbeelding niet gevonden.",
        "No file uploaded":
            "Kies een bestand.",
        "File upload error":
            "Het uploaden van het bestand is mislukt.",
        "Upload failed":
            "Het uploaden is mislukt.",
        "Upload to storage failed":
            "Het uploaden is mislukt.",
        "Document upload failed":
            "Het uploaden van het document is mislukt.",
        "Document upload to storage failed":
            "Het uploaden van het document is mislukt.",
        "Uploaded file exceeds 5MB limit. Please compress the image or choose a smaller file":
            "Het bestand is groter dan 5 MB. Verklein de afbeelding of kies een kleiner bestand.",
        "Unsupported file type. Only PNG and JPEG images are allowed":
            "Dit bestandstype kan niet. Gebruik een PNG- of JPEG-afbeelding.",
        "Files must be 5 MB or smaller":
            "Bestanden mogen maximaal 5 MB zijn.",
        "Could not read the uploaded file":
            "Het bestand kan niet worden gelezen.",
        "That file does not look like a valid image or PDF":
            "Dit is geen geldige afbeelding of pdf.",
        "Private file storage is not set up yet, so files cannot be attached":
            "Je kunt nog geen bestanden toevoegen: de opslag is nog niet ingesteld.",
        "Attachment not found":
            "Bijlage niet gevonden.",
        "The stored file could not be found":
            "Het opgeslagen bestand is niet gevonden.",
        "This older attachment is not stored privately. Please re-attach it":
            "Deze oudere bijlage is niet privé opgeslagen. Voeg hem opnieuw toe.",
        "Transaction not found":
            "Transactie niet gevonden.",
        "Transaction not found or access denied":
            "Deze transactie is niet gevonden of je hebt er geen toegang toe.",
        "Invalid price. Must be 0 or greater":
            "De prijs moet 0 of hoger zijn.",
        "Price must be a valid, non-negative number":
            "De prijs moet 0 of hoger zijn.",
        "Amount must be a positive number":
            "Het bedrag moet hoger zijn dan 0.",
        "Amount must be greater than 0":
            "Het bedrag moet hoger zijn dan 0.",
        "Date is required":
            "Vul een datum in.",
        "Invalid date":
            "Deze datum klopt niet.",
        "Invalid year":
            "Dit jaar klopt niet.",
        "Category and description are required":
            "Kies een categorie en vul een beschrijving in.",
        "Maximum 5 images allowed per report":
            "Je kunt maximaal 5 afbeeldingen per melding toevoegen.",
        "Bug report not found":
            "Melding niet gevonden.",
        "Feedback text is required":
            "Vul je feedback in.",
        "Text is required":
            "Vul een tekst in.",
        "Template not found":
            "Dit sjabloon is niet gevonden.",
        "Maximum 100 collections allowed":
            "Je kunt maximaal 100 collecties hebben.",
        "Maximum 100 general tasks allowed":
            "Je kunt maximaal 100 algemene taken hebben.",
        "Maximum 10 breeding lines allowed":
            "Je kunt maximaal 10 foklijnen hebben.",
        "Contact not found":
            "Contact niet gevonden.",
        "Contact must have at least one category":
            "Kies minstens één categorie voor dit contact.",
        "At least one name (personal or breeder) is required":
            "Vul minstens één naam in: een persoonlijke naam of een fokkersnaam.",
        "Enclosure not found":
            "Verblijf niet gevonden.",
        "Enclosure name is required":
            "Vul een naam voor het verblijf in.",
        "Task not found in this enclosure":
            "Deze taak bestaat niet in dit verblijf.",
        "No enclosure is assigned to this animal":
            "Dit dier heeft geen verblijf.",
        "Assigned enclosure not found":
            "Het verblijf van dit dier is niet gevonden.",
        "Name and type are required":
            "Vul een naam en een type in.",
        "A room must have a parent building":
            "Een kamer moet bij een gebouw horen.",
        "Location not found":
            "Locatie niet gevonden.",
        "Please fill in all required fields":
            "Vul alle verplichte velden in.",
        "Please agree to all policy acknowledgements":
            "Ga akkoord met alle voorwaarden.",
        "Favorite not found":
            "Favoriet niet gevonden.",
        "Cannot favorite yourself":
            "Je kunt jezelf niet als favoriet toevoegen.",
        "That dose is no longer pending":
            "Deze dosis staat niet meer open.",
        "Cannot send message to yourself":
            "Je kunt geen bericht naar jezelf sturen.",
        "You have disabled messages. Enable messages to send them":
            "Je hebt berichten uitgezet. Zet ze aan om een bericht te sturen.",
        "This user has disabled messages":
            "Deze gebruiker heeft berichten uitgezet.",
        "Cannot send message to this user":
            "Je kunt deze gebruiker geen bericht sturen.",
        "Message text or at least one image is required":
            "Typ een bericht of voeg een afbeelding toe.",
        "Message not found":
            "Bericht niet gevonden.",
        "Cannot block yourself":
            "Je kunt jezelf niet blokkeren.",
        "Public profile not found":
            "Openbaar profiel niet gevonden.",
        "Notification not found":
            "Melding niet gevonden.",
        "Notification already processed":
            "Deze melding is al afgehandeld.",
        "Provide a breeder/user and/or an animal to search for":
            "Vul een fokker of een dier in om te zoeken.",
        "Creator not found":
            "Fokker niet gevonden.",
        "Breeder not found":
            "Fokker niet gevonden.",
        "You cannot rate yourself":
            "Je kunt jezelf niet beoordelen.",
        "Score must be between 1 and 5":
            "Geef een score van 1 tot en met 5.",
        "User to be reported not found":
            "De gebruiker die je wilt melden is niet gevonden.",
        "Reported user not found":
            "De gebruiker die je wilt melden is niet gevonden.",
        "Animal to be reported not found":
            "Het dier dat je wilt melden is niet gevonden.",
        "Not authorized to report this message":
            "Je mag dit bericht niet melden.",
        "reason is required":
            "Vul een reden in.",
        "Invalid SimpleBreed profile URL or username":
            "Deze SimpleBreed-link of gebruikersnaam klopt niet.",
        "Could not parse the SimpleBreed profile page":
            "Het SimpleBreed-profiel kan niet worden gelezen.",
        "No animals found on this SimpleBreed profile. The account may be private or empty":
            "Er zijn geen dieren gevonden op dit SimpleBreed-profiel. Misschien is het account privé of leeg.",
        "No file uploaded. Attach a .json or .zip file as multipart field \"file\"":
            "Kies een .json- of .zip-bestand.",
        "Unsupported file type. Upload a .json, .zip, or .xlsx file":
            "Dit bestandstype kan niet. Kies een .json-, .zip- of .xlsx-bestand.",
        "Top-level JSON must be an object with section keys (animals, litters, etc.)":
            "Dit JSON-bestand heeft niet de juiste opbouw voor een import.",
        "No files uploaded. Attach animals and/or breedingrecords CSV files":
            "Kies een CSV-bestand met dieren of fokgegevens.",
        "No files uploaded. Attach animals and/or breedingpairs CSV files":
            "Kies een CSV-bestand met dieren of koppels.",
        "species is required when importing animals":
            "Kies een diersoort voordat je dieren importeert.",
        "Export failed":
            "Het exporteren is mislukt.",
        "Template export failed":
            "Het downloaden van het sjabloon is mislukt.",
        "Supply item not found":
            "Voorraadartikel niet gevonden.",
        "Choose a litter or an animal to use this supply for":
            "Kies een nest of een dier waarvoor je dit gebruikt.",
        "Usage entry not found":
            "Dit gebruik is niet gevonden.",
        "The share must be a whole number from 1 to 100":
            "Het aandeel moet een heel getal van 1 tot 100 zijn.",
        "To give the whole animal away, use a transfer":
            "Wil je het hele dier weggeven? Gebruik dan overdragen.",
        "This person does not have such a large share":
            "Deze persoon heeft niet zo’n groot aandeel.",
        "This contract is not valid":
            "Dit contract klopt niet.",
        "Choose only one agreement about breeding":
            "Kies maar één afspraak over fokken.",
        "Your own text is too long":
            "Je eigen tekst is te lang.",
        "Tick at least one agreement or write your own text":
            "Vink minstens één afspraak aan of schrijf zelf een tekst.",
        "Contract not found":
            "Dit contract is niet gevonden.",
        "Give the template a name":
            "Geef het sjabloon een naam.",
        "You can save up to 50 templates. Delete some first":
            "Je kunt maximaal 50 sjablonen bewaren. Verwijder er eerst een paar.",
        "A contract goes with this animal. Read it first; then you can agree. Do you not see the contract? Update the app":
            "Bij dit dier hoort een contract. Lees het eerst; daarna kun je akkoord gaan. Zie je het contract niet? Werk dan de app bij.",
        "The other owners have to agree first":
            "De andere eigenaren moeten eerst akkoord gaan.",
        "The shares of this animal have changed in the meantime":
            "De aandelen van dit dier zijn intussen veranderd.",
        "This animal is shared with someone else. Stop sharing it first":
            "Dit dier wordt gedeeld met iemand anders. Stop eerst met delen.",
        "This animal is shared with someone else. Stop sharing it first, or keep this one instead":
            "Dit dier wordt gedeeld met iemand anders. Stop eerst met delen, of behoud juist dit dier.",
        "This animal is not shared any more":
            "Dit dier wordt niet meer gedeeld.",
        "Fill in a valid amount and date":
            "Vul een geldig bedrag en een geldige datum in.",
        "There is nothing left to settle with this person":
            "Er valt met deze persoon niets meer te verrekenen.",
        "Something went wrong. Please try again":
            "Er ging iets mis. Probeer het opnieuw.",
        "This animal already has a pending transfer request":
            "Voor dit dier staat al een overdrachtsverzoek open.",
        "Transfer not found":
            "Overdracht niet gevonden.",
        "You are not authorized to accept this transfer":
            "Je mag deze overdracht niet accepteren.",
        "You are not authorized to decline this transfer":
            "Je mag deze overdracht niet afwijzen.",
        "You are not authorized to withdraw this transfer":
            "Je mag deze overdracht niet intrekken.",
        "Transfer has already been responded to":
            "Deze overdracht is al beantwoord.",
        "Only pending transfers can be withdrawn":
            "Je kunt alleen een overdracht intrekken die nog openstaat.",
        "This animal has no original breeder/owner to return to":
            "Dit dier heeft geen oorspronkelijke fokker of eigenaar om naar terug te gaan.",
        "At least one animal must be provided":
            "Kies minstens één dier.",
        "Recipient user not found":
            "De ontvanger is niet gevonden.",
        "Sender cannot be the same as recipient":
            "Je kunt een dier niet aan jezelf overdragen.",
        "No pending transfers found in this batch":
            "Er staan geen overdrachten meer open in deze groep.",
        "At least one species is required":
            "Kies minstens één diersoort.",
        "Waitlist entry not found":
            "Deze plek op de wachtlijst is niet gevonden.",
        "Push notifications are not configured on this server":
            "Pushberichten zijn niet ingesteld op de server.",
        "Enter a name and a date for the show":
            "Vul een naam en een datum voor de show in.",
        "The end date cannot be before the start date":
            "De laatste dag kan niet vóór de eerste dag liggen.",
        "A show can last 31 days at most":
            "Een show kan maximaal 31 dagen duren.",
        "The entry deadline cannot be after the show":
            "De laatste inschrijfdag kan niet na het begin van de show liggen.",
        "Show not found":
            "Deze show bestaat niet (meer).",
        "Something went wrong while saving or loading the show":
            "Er ging iets mis bij het opslaan of laden van de show.",
        "Show deleted":
            "De show is verwijderd.",
        "Breeding line not found":
            "Deze foklijn bestaat niet (meer).",
        "The list could not be loaded":
            "De lijst kon niet worden geladen.",
        "Choose a reason and at least one animal":
            "Kies een reden en minstens één dier.",
        "The reason could not be saved":
            "De reden kon niet worden opgeslagen.",
        "The breeding line report could not be made":
            "Het foklijnrapport kon niet worden gemaakt.",
        "Choose a male and a female":
            "Kies een mannetje en een vrouwtje.",
        "You can only use animals from your own records":
            "Je kunt alleen dieren uit je eigen administratie gebruiken.",
        "Both animals must be the same species":
            "Beide dieren moeten van dezelfde diersoort zijn.",
        "You already saved this pair":
            "Je hebt dit koppel al bewaard.",
        "You can save up to 200 trial pairs. Delete some first":
            "Je kunt maximaal 200 proefkoppels bewaren. Verwijder er eerst een paar.",
        "Something went wrong with the trial pairs":
            "Er ging iets mis met de proefkoppels.",
        "Trial pair not found":
            "Dit proefkoppel bestaat niet (meer).",
        "Trial pair deleted":
            "Proefkoppel verwijderd.",
        "Too many or invalid pairs":
            "Te veel of ongeldige koppels.",
        "This account is going to be deleted. Sign in again if you want to keep it":
            "Dit account wordt verwijderd. Log opnieuw in als je het wilt houden.",
        "Failed to delete account":
            "Het account kon niet worden verwijderd.",
        "Network Error":
            "Geen verbinding met de server. Controleer je internetverbinding.",
    },
    // Sentences with a variable part, in the order of SERVER_PATTERNS
    serverPatterns: [
        "\"{1}\" is samengevoegd met \"{2}\".",
        "Voor dier {1} staat al een overdrachtsverzoek open.",
        "{1} kan niet worden omgerekend naar {2}, de eenheid van je voorraad. Kies eenheden die bij elkaar passen.",
        "De naam van deze collectie is te lang: {1}",
        "Het bestand kan niet worden gelezen: {1}",
        "Het CSV-bestand kan niet worden gelezen: {1}",
        "{1} heeft al waarden voor draagtijd en spenen.",
        "Deze dosis is al {1} keer uitgesteld.",
        "Wacht nog {1} seconden voordat je de code opnieuw laat versturen.",
        "De diersoort \"{1}\" bestaat al.",
        "Je kunt maximaal {1} eigen velden hebben.",
        "De titel \"{1}\" is te lang (maximaal 100 tekens).",
        "De tekst bij \"{1}\" is te lang (maximaal 2000 tekens).",
        "Een van je profielteksten is te lang (maximaal 2000 tekens).",
        "Een dier met deze status kan niet in een verblijf worden geplaatst.",
        "De aanvraag is mislukt (code {1}).",
    ],
    serverFault: "Er ging iets mis op de server. Probeer het later opnieuw.",
    // Explanations of genes (see geneText.js); names of varieties and morphs stay English
    genes: {
        "Multiple alleles controlling base color with complex dominance. e.g. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)":
            "Meerdere allelen die de basiskleur bepalen, met complexe dominantie. Bijv. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)",
        "Recessive. Turns black pigment brown. e.g. Chocolate (b/b), Cinnamon (b/b + Agouti)":
            "Recessief. Maakt zwart pigment bruin. Bijv. Chocolate (b/b), Cinnamon (b/b + Agouti)",
        "Recessive. Dilutes pigment. e.g. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)":
            "Recessief. Verdunt pigment. Bijv. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)",
        "Recessive. Dilutes pigment. e.g. Blue (d/d on black), Blue Agouti (d/d on agouti)":
            "Recessief. Verdunt pigment. Bijv. Blue (d/d op black), Blue Agouti (d/d op agouti)",
        "Recessive. Controls pigment expression. e.g. Recessive Red (e/e)":
            "Recessief. Regelt de expressie van pigment. Bijv. Recessive Red (e/e)",
        "Recessive. Dilutes black pigment to a blue-grey (leaden) colour, independent of the D locus.":
            "Recessief. Verdunt zwart pigment tot een blauwgrijze (loodkleurige) tint, onafhankelijk van de D-locus.",
        "Recessive. Dilutes pigment with pink eyes. e.g. Dove (p/p on black), Argente (p/p on agouti)":
            "Recessief. Verdunt pigment en geeft roze ogen. Bijv. Dove (p/p op black), Argente (p/p op agouti)",
        "Recessive. White spotting patterns. e.g. Pied (s/s), Hereford (s/s+), Dutch (s/s+). The + represents polygenic modifiers that affect spotting pattern specifics.":
            "Recessief. Witte aftekening. Bijv. Pied (s/s), Hereford (s/s+), Dutch (s/s+). De + staat voor polygene modificatoren die de details van het vlekkenpatroon beïnvloeden.",
        "Recessive. White belt of spotting across the back, often joining the belly spot to circle the body. e.g. Belted (bt/bt). Separate gene from Pied (S locus) • Adamts20, chr15. Het Bt/bt is usually solid, occasionally a belly spot.":
            "Recessief. Witte band over de rug, die vaak aansluit op de buikvlek en zo het lichaam omcirkelt. Bijv. Belted (bt/bt). Ander gen dan Pied (S-locus) • Adamts20, chr15. Het Bt/bt is meestal egaal, soms met een buikvlek.",
        "Dominant darkening modifier. Contributes to Sable when combined with Tan (at/-)":
            "Dominante modificator die donkerder maakt. Draagt bij aan Sable in combinatie met Tan (at/-)",
        "Dominant. White spotting patterns. e.g. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)":
            "Dominant. Witte aftekening. Bijv. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)",
        "Dominant. White facial/body patches. e.g. Splashed (Spl/-). Tricolor = Splashed + Pied":
            "Dominant. Witte vlekken op kop en lichaam. Bijv. Splashed (Spl/-). Tricolor = Splashed + Pied",
        "Recessive. Intermingled white hairs. e.g. Roan (rn/rn - evenly intermingled white hairs), Merle (rn/rn - intermingled white hairs + solid patches of original color)":
            "Recessief. Witte haren tussen de gekleurde vacht. Bijv. Roan (rn/rn - gelijkmatig gemengde witte haren), Merle (rn/rn - gemengde witte haren + egale vlekken in de oorspronkelijke kleur)",
        "Recessive. Silvering/ticking on coat. e.g. Pearl, Silvered. Not to be confused with the separate \"Silver\" phenotype (a/a d/d p/p).":
            "Recessief. Zilvering/ticking in de vacht. Bijv. Pearl, Silvered. Niet te verwarren met het aparte fenotype \"Silver\" (a/a d/d p/p).",
        "Sex-linked brindle • X-linked dominant gene. Females (Mobr/mobr) express brindling due to mosaic X-inactivation; Mobr/Mobr does not occur (always lethal). Males (Mobr/Y) also express it with copper deficiency but only survive ~2 weeks, so they can never sire offspring.":
            "Geslachtsgebonden brindle • X-gebonden dominant gen. Vrouwtjes (Mobr/mobr) tonen brindle door mozaïekvormige X-inactivatie; Mobr/Mobr komt niet voor (altijd letaal). Mannetjes (Mobr/Y) tonen het ook, met kopertekort, maar leven slechts ~2 weken en kunnen dus nooit jongen verwekken.",
        "Controls base coat length. Go/Go (wildtype) is shorthaired; go is the recessive longhair mutation. e.g. Shorthair (Go/-), Longhair (go/go)":
            "Bepaalt de basislengte van de vacht. Go/Go (wildtype) is kortharig; go is de recessieve langhaarmutatie. Bijv. Shorthair (Go/-), Longhair (go/go)",
        "Dominant. Curly coat. e.g. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)":
            "Dominant. Gekrulde vacht. Bijv. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)",
        "High-sheen silky coat. Satin is recessive; only sa/sa shows the satin phenotype.":
            "Zijdeachtige vacht met hoge glans. Satin is recessief; alleen sa/sa toont het satin-fenotype.",
        "Whorls/rosettes in coat. Also called Abyssinian. Recessive; rst/rst shows rosette phenotype.":
            "Kruinen/borstels in de vacht. Ook wel Abyssinian genoemd. Recessief; rst/rst toont het borstel-fenotype.",
        "Recessive. Short fuzzy coat (fz/fz). Combined with other coat genes (e.g. Satin, Astrex) it creates unique textures.":
            "Recessief. Korte, pluizige vacht (fz/fz). In combinatie met andere vachtgenen (bijv. Satin, Astrex) ontstaan unieke texturen.",
        "Causes hairlessness. Dominant gene; Nu/- removes all coat expression, overriding other coat genes.":
            "Veroorzaakt haarloosheid. Dominant gen; Nu/- verwijdert alle vachtexpressie en overheerst andere vachtgenen.",
        "Incomplete genotype (a/-). Actual genotype could be a/a or a/ae.":
            "Onvolledig genotype (a/-). Het werkelijke genotype kan a/a of a/ae zijn.",
        "Pied (with modifiers)":
            "Pied (met modificatoren)",
        "Likely off-white to white.":
            "Waarschijnlijk gebroken wit tot wit.",
        "Likely off-white to white, depending on modifiers.":
            "Waarschijnlijk gebroken wit tot wit, afhankelijk van modificatoren.",
        "Likely creamish to white, depending on modifiers.":
            "Waarschijnlijk crèmeachtig tot wit, afhankelijk van modificatoren.",
        "Select A-locus (use a/a for self) for full phenotype calculation":
            "Kies de A-locus (gebruik a/a voor self) voor een volledige fenotypeberekening",
        "This gene combination does not affect phenotype":
            "Deze gencombinatie heeft geen invloed op het fenotype",
        "s+ indicates polygenic modifiers affecting the spotting pattern (e.g., Hereford, Dutch).":
            "s+ staat voor polygene modificatoren die het vlekkenpatroon beïnvloeden (bijv. Hereford, Dutch).",
        "Possibly lethal depending on line":
            "Mogelijk letaal, afhankelijk van de lijn",
        "Leaden looks like Blue; tan belly can stay richer.":
            "Leaden lijkt op Blue; de tan buik kan warmer van kleur blijven.",
        "Leaden might mask recessive red.":
            "Leaden kan Recessive Red verbergen.",
        "Ay, Avy and e/e can look identical so which are present can only be determined by genotype.":
            "Ay, Avy en e/e kunnen er hetzelfde uitzien; welke aanwezig is, is alleen aan het genotype te bepalen.",
        "Often called sable in the hobby.":
            "Wordt in de hobby vaak sable genoemd.",
        "Often called Brindle Sable in the hobby.":
            "Wordt in de hobby vaak Brindle Sable genoemd.",
        "Belly may appear tan, cream or fox due to Aw.":
            "De buik kan door Aw tan, crème of fox lijken.",
        "Recessive. pi/pi = Piebald.":
            "Recessief. pi/pi = Piebald.",
        "Recessive. cl/cl = Clown. Cl + Cry combo = \"Crypton\"; Cl + Mig combo = \"Mixer\".":
            "Recessief. cl/cl = Clown. Combinatie Cl + Cry = \"Crypton\"; combinatie Cl + Mig = \"Mixer\".",
        "Recessive. gs/gs = Genetic Stripe.":
            "Recessief. gs/gs = Genetic Stripe.",
        "Recessive. ax/ax = Axanthic. Real-world Axanthic has several distinct lines (VPI, TSK, Joppa, etc.); simplified here as one locus.":
            "Recessief. ax/ax = Axanthic. In werkelijkheid heeft Axanthic meerdere aparte lijnen (VPI, TSK, Joppa, enz.); hier vereenvoudigd tot één locus.",
        "Recessive. hy/hy = Hypomelanistic (\"Hypo\"/\"Ghost\").":
            "Recessief. hy/hy = Hypomelanistic (\"Hypo\"/\"Ghost\").",
        "Recessive. cml/cml = Caramel.":
            "Recessief. cml/cml = Caramel.",
        "Recessive. dg/dg = Desert Ghost.":
            "Recessief. dg/dg = Desert Ghost.",
        "Recessive. sun/sun = Sunset.":
            "Recessief. sun/sun = Sunset.",
        "Recessive. rax/rax = Red Axanthic. A distinct, non-complementary line from standard Axanthic.":
            "Recessief. rax/rax = Red Axanthic. Een aparte, niet-complementaire lijn ten opzichte van standaard Axanthic.",
        "Recessive. tof/tof = Toffee.":
            "Recessief. tof/tof = Toffee.",
        "Recessive. lav/lav = Lavender Albino. A distinct, non-complementary line from Albino/Candy.":
            "Recessief. lav/lav = Lavender Albino. Een aparte, niet-complementaire lijn ten opzichte van Albino/Candy.",
        "Recessive. ult/ult = Ultramel. A distinct hypo/albino-adjacent line.":
            "Recessief. ult/ult = Ultramel. Een aparte, aan hypo/albino verwante lijn.",
        "Recessive. leo/leo = Leopard.":
            "Recessief. leo/leo = Leopard.",
        "Recessive. cry/cry = Cryptic (striped neck, missing eye stripes). Cry + Cl combo = \"Crypton\".":
            "Recessief. cry/cry = Cryptic (gestreepte nek, ontbrekende oogstrepen). Combinatie Cry + Cl = \"Crypton\".",
        "Recessive. mig/mig = Migraine, a distinct line from Cryptic. Mig + Cl combo = \"Mixer\".":
            "Recessief. mig/mig = Migraine, een andere lijn dan Cryptic. Combinatie Mig + Cl = \"Mixer\".",
        "Recessive. vnt/vnt = Vanta (reduced pattern, darker appearance). Resembles Zebra but is genetically distinct.":
            "Recessief. vnt/vnt = Vanta (gereduceerd patroon, donkerder uiterlijk). Lijkt op Zebra maar is genetisch anders.",
        "Recessive. zbr/zbr = Zebra (reduced pattern, darker appearance). Distinct from Vanta.":
            "Recessief. zbr/zbr = Zebra (gereduceerd patroon, donkerder uiterlijk). Anders dan Vanta.",
        "Recessive. shr/shr = Sahara (a bright morph that gets better looking/brighter with age). Similar to Desert Ghost but kept as its own locus.":
            "Recessief. shr/shr = Sahara (een heldere morph die mooier/helderder wordt met de leeftijd). Lijkt op Desert Ghost maar heeft hier een eigen locus.",
        "Recessive. rbw/rbw = Rainbow (\"a type of albino\" with orange/purple tones). Modeled as its own standalone locus, separate from Albino/Candy.":
            "Recessief. rbw/rbw = Rainbow (\"een soort albino\" met oranje/paarse tinten). Hier een zelfstandige locus, los van Albino/Candy.",
        "Recessive. pnt/pnt = Paint (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recessief. pnt/pnt = Paint (donkere morph, sterke rugstreep, gepixelde alien heads, intense blushing).",
        "Recessive. snt/snt = Sentinel (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recessief. snt/snt = Sentinel (donkere morph, sterke rugstreep, gepixelde alien heads, intense blushing).",
        "Recessive. spd/spd = Speckled (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recessief. spd/spd = Speckled (donkere morph, sterke rugstreep, gepixelde alien heads, intense blushing).",
        "Incomplete Dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.":
            "Onvolledig dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.",
        "Incomplete Dominant. En/en = Enchi, En/En = Super Enchi. En + Jol combo = \"Enchi Jolt\".":
            "Onvolledig dominant. En/en = Enchi, En/En = Super Enchi. Combinatie En + Jol = \"Enchi Jolt\".",
        "Incomplete Dominant. Fi/fi = Fire, Fi/Fi = Black Fire.":
            "Onvolledig dominant. Fi/fi = Fire, Fi/Fi = Black Fire.",
        "Incomplete Dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab combo = \"Saar Sable\"; Bon + Cho combo = \"Bongo Saar\".":
            "Onvolledig dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Combinatie Cho + Sab = \"Saar Sable\"; combinatie Bon + Cho = \"Bongo Saar\".",
        "Incomplete Dominant. Van/van = Vanilla, Van/Van = Super Vanilla.":
            "Onvolledig dominant. Van/van = Vanilla, Van/Van = Super Vanilla.",
        "Incomplete Dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk combo = \"Puma\".":
            "Onvolledig dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Combinatie Yb + Spk = \"Puma\".",
        "Incomplete Dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — visually similar to Yellow Belly but genetically distinct. Grv + Yb combo = \"Highway\".":
            "Onvolledig dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — lijkt op Yellow Belly maar is genetisch anders. Combinatie Grv + Yb = \"Highway\".",
        "Incomplete Dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus combo = \"The Diamond\".":
            "Onvolledig dominant. Spc/spc = Special, Spc/Spc = Super Special. Combinatie Spc + Rus = \"The Diamond\".",
        "Incomplete Dominant. Ob/ob = Orange Belly (intense flaming/blushing, related to Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd combo = \"Ob Redhead\".":
            "Onvolledig dominant. Ob/ob = Orange Belly (intense flaming/blushing, verwant aan Yellow Belly), Ob/Ob = Super Orange Belly. Combinatie Ob + Rhd = \"Ob Redhead\".",
        "Incomplete Dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha combo = \"Opal Diamond\"; Rus + Hon combo = \"Cassandra\".":
            "Onvolledig dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Combinatie Rus + Pha = \"Opal Diamond\"; combinatie Rus + Hon = \"Cassandra\".",
        "Incomplete Dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb combo = \"Super Stripe\".":
            "Onvolledig dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Combinatie Spe + Yb = \"Super Stripe\".",
        "Incomplete Dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj combo = \"Mystic Potion\".":
            "Onvolledig dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Combinatie Mys + Moj = \"Mystic Potion\".",
        "Incomplete Dominant. Chn/chn = Chino, Chn/Chn = Super Chino (described as looking like a brighter Phantom).":
            "Onvolledig dominant. Chn/chn = Chino, Chn/Chn = Super Chino (omschreven als een helderdere Phantom).",
        "Incomplete Dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus combo = \"Cassandra\"; Hon + Pha combo = \"Leche\"; Hon + Moj combo = \"Mohoney\".":
            "Onvolledig dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Combinatie Hon + Rus = \"Cassandra\"; combinatie Hon + Pha = \"Leche\"; combinatie Hon + Moj = \"Mohoney\".",
        "Incomplete Dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tends to dominate the look of most other morphs it's combined with.":
            "Onvolledig dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Overheerst meestal het uiterlijk van de morphs waarmee het wordt gecombineerd.",
        "Incomplete Dominant. Sch/sch = Scaleless Head (missing scales between the eyes, divided anal scale, reduced pattern); Sch/Sch = Scaleless (full-body scaleless).":
            "Onvolledig dominant. Sch/sch = Scaleless Head (ontbrekende schubben tussen de ogen, gedeelde anaalschub, gereduceerd patroon); Sch/Sch = Scaleless (volledig schubloos).",
        "Incomplete Dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.":
            "Onvolledig dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.",
        "Incomplete Dominant. Asp/asp = Asphalt (looks almost normal except extensive flaming), Asp/Asp = Super Asphalt.":
            "Onvolledig dominant. Asp/asp = Asphalt (ziet er bijna normaal uit, op uitgebreide flaming na), Asp/Asp = Super Asphalt.",
        "Incomplete Dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor combo = \"Jolt Lori\"; Jol + Raz combo = \"Jolt Razor\"; En + Jol combo = \"Enchi Jolt\".":
            "Onvolledig dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Combinatie Jol + Lor = \"Jolt Lori\"; combinatie Jol + Raz = \"Jolt Razor\"; combinatie En + Jol = \"Enchi Jolt\".",
        "Incomplete Dominant. Lor/lor = Lori (genetic black back, increased pigmentation, darker look), Lor/Lor = Super Lori. Lor + Raz combo = \"Lori Razor\".":
            "Onvolledig dominant. Lor/lor = Lori (genetisch zwarte rug, meer pigmentatie, donkerder uiterlijk), Lor/Lor = Super Lori. Combinatie Lor + Raz = \"Lori Razor\".",
        "Incomplete Dominant. Raz/raz = Razor (high contrast, black background, gold/rust patterning), Raz/Raz = Super Razor.":
            "Onvolledig dominant. Raz/raz = Razor (hoog contrast, zwarte achtergrond, goud-/roestkleurig patroon), Raz/Raz = Super Razor.",
        "Incomplete Dominant. Bon/bon = Bongo (black back, slightly darker overall color, reduced alien heads), Bon/Bon = Super Bongo. Bon + Cho combo = \"Bongo Saar\".":
            "Onvolledig dominant. Bon/bon = Bongo (zwarte rug, iets donkerder van kleur, gereduceerde alien heads), Bon/Bon = Super Bongo. Combinatie Bon + Cho = \"Bongo Saar\".",
        "Incomplete Dominant. Huf/huf = Huffman (genetic black back, increased pigmentation, overall darker look), Huf/Huf = Super Huffman. Huf + Jol combo = \"Huffman Jolt\"; Huf + Lor combo = \"Huffman Lori\".":
            "Onvolledig dominant. Huf/huf = Huffman (genetisch zwarte rug, meer pigmentatie, over het geheel donkerder), Huf/Huf = Super Huffman. Combinatie Huf + Jol = \"Huffman Jolt\"; combinatie Huf + Lor = \"Huffman Lori\".",
        "Incomplete Dominant. Cyp/cyp = Cypress (orange, chocolate brown tones, completely striped back), Cyp/Cyp = Super Cypress. Cyp + Cho combo = \"Cypress Saar\"; Cyp + Bh combo = \"Black Head Cypress\"; Cyp + Wke combo = \"Cypress Wookie\".":
            "Onvolledig dominant. Cyp/cyp = Cypress (oranje, chocoladebruine tinten, volledig gestreepte rug), Cyp/Cyp = Super Cypress. Combinatie Cyp + Cho = \"Cypress Saar\"; combinatie Cyp + Bh = \"Black Head Cypress\"; combinatie Cyp + Wke = \"Cypress Wookie\".",
        "Incomplete Dominant. Gra/gra = Granite (orange behind the head, striped neck, dots behind the head), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas combo = \"Soul Reaper\".":
            "Onvolledig dominant. Gra/gra = Granite (oranje achter de kop, gestreepte nek, stippen achter de kop), Gra/Gra = Super Granite. Combinatie Gra + Wom + Les + Nov + Pas = \"Soul Reaper\".",
        "Incomplete Dominant. Jav/jav = Java (darker, more pigmented animals with a busy pattern), Jav/Jav = Super Java.":
            "Onvolledig dominant. Jav/jav = Java (donkerder, sterker gepigmenteerde dieren met een druk patroon), Jav/Jav = Super Java.",
        "Incomplete Dominant. Bld/bld = Blade (significantly reduced pattern, no impact on overall color), Bld/Bld = Super Blade.":
            "Onvolledig dominant. Bld/bld = Blade (sterk gereduceerd patroon, geen invloed op de algemene kleur), Bld/Bld = Super Blade.",
        "Dominant, with a distinct Super form. Cal/cal = Calico (genetic black back, white speckling especially combined with Pastel), Cal/Cal = Super Calico.":
            "Dominant, met een aparte Super-vorm. Cal/cal = Calico (genetisch zwarte rug, witte spikkels, vooral in combinatie met Pastel), Cal/Cal = Super Calico.",
        "Dominant, with a distinct Super form. Dst/dst = Desert, Dst/Dst = Super Desert. Genetically distinct from Desert Ghost despite the similar name.":
            "Dominant, met een aparte Super-vorm. Dst/dst = Desert, Dst/Dst = Super Desert. Genetisch anders dan Desert Ghost, ondanks de vergelijkbare naam.",
        "Incomplete Dominant. Dsc/dsc = Disco (subtle Fire-like appearance, less bright than Fire), Dsc/Dsc = Super Disco.":
            "Onvolledig dominant. Dsc/dsc = Disco (subtiel Fire-achtig uiterlijk, minder helder dan Fire), Dsc/Dsc = Super Disco.",
        "Incomplete Dominant. Bh/bh = Black Head (dark appearance; reduces the neurological \"wobble\" in severe Spider-complex combinations), Bh/Bh = Super Black Head.":
            "Onvolledig dominant. Bh/bh = Black Head (donker uiterlijk; vermindert de neurologische \"wobble\" bij ernstige combinaties uit het Spider-complex), Bh/Bh = Super Black Head.",
        "Incomplete Dominant. Spk/spk = Spark (near-indistinguishable from Yellow Belly but with more flames and a yellow checkerboard belly pattern), Spk/Spk = Super Spark. Spk + Yb combo = \"Puma\".":
            "Onvolledig dominant. Spk/spk = Spark (bijna niet te onderscheiden van Yellow Belly, maar met meer flames en een geel dambordpatroon op de buik), Spk/Spk = Super Spark. Combinatie Spk + Yb = \"Puma\".",
        "Incomplete Dominant. Jag/jag = Jaguar (bright golden tone, reduced pattern), Jag/Jag = Super Jaguar.":
            "Onvolledig dominant. Jag/jag = Jaguar (heldere goudtint, gereduceerd patroon), Jag/Jag = Super Jaguar.",
        "Dominant, with a distinct Super form (\"Kalabash Reduction Gene\"). Krg/krg = Krg, Krg/Krg = Super Krg.":
            "Dominant, met een aparte Super-vorm (\"Kalabash Reduction Gene\"). Krg/krg = Krg, Krg/Krg = Super Krg.",
        "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.":
            "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.",
        "Incomplete Dominant. Dot/dot = Dot (typical Granite-like appearance), Dot/Dot = Super Dot.":
            "Onvolledig dominant. Dot/dot = Dot (typisch Granite-achtig uiterlijk), Dot/Dot = Super Dot.",
        "Dominant, with a distinct Super form. Web/web = Web (golden color, reduced pattern), Web/Web = Super Web.":
            "Dominant, met een aparte Super-vorm. Web/web = Web (gouden kleur, gereduceerd patroon), Web/Web = Super Web.",
        "Dominant, with a distinct Super form. Acd/acd = Acid (a granite-like morph), Acd/Acd = Super Acid.":
            "Dominant, met een aparte Super-vorm. Acd/acd = Acid (een granite-achtige morph), Acd/Acd = Super Acid.",
        "Incomplete Dominant. Bng/bng = Bang (brighter orange, Orange-Dream-like appearance), Bng/Bng = Super Bang.":
            "Onvolledig dominant. Bng/bng = Bang (helderder oranje, Orange Dream-achtig uiterlijk), Bng/Bng = Super Bang.",
        "Dominant, with a distinct Super form. Caf/caf = Cafe (darker animal, white flames, high contrast), Caf/Caf = Super Cafe.":
            "Dominant, met een aparte Super-vorm. Caf/caf = Cafe (donkerder dier, witte flames, hoog contrast), Caf/Caf = Super Cafe.",
        "Incomplete Dominant. Gob/gob = Gobi (reduced, bright morph), Gob/Gob = Super Gobi.":
            "Onvolledig dominant. Gob/gob = Gobi (gereduceerd, heldere morph), Gob/Gob = Super Gobi.",
        "Incomplete Dominant. Grm/grm = Grim (Granite-like, orange behind the head, striped neck, dots behind the head), Grm/Grm = Super Grim (aka \"Grim Reaper\").":
            "Onvolledig dominant. Grm/grm = Grim (Granite-achtig, oranje achter de kop, gestreepte nek, stippen achter de kop), Grm/Grm = Super Grim (ook bekend als \"Grim Reaper\").",
        "Incomplete Dominant. Jed/jed = Jedi (striped appearance, more reduced, excessive flames), Jed/Jed = Super Jedi.":
            "Onvolledig dominant. Jed/jed = Jedi (gestreept uiterlijk, sterker gereduceerd, overvloedige flames), Jed/Jed = Super Jedi.",
        "Dominant, with a distinct Super form. Nov/nov = Nova (darker morph, reduced alien heads, white speckles in the flames), Nov/Nov = Super Nova.":
            "Dominant, met een aparte Super-vorm. Nov/nov = Nova (donkerdere morph, gereduceerde alien heads, witte spikkels in de flames), Nov/Nov = Super Nova.",
        "Dominant. Bad/bad = Black Adder (genetic black back), Bad/Bad = Super Black Adder.":
            "Dominant. Bad/bad = Black Adder (genetisch zwarte rug), Bad/Bad = Super Black Adder.",
        "Dominant. Bgo/bgo = Bingo (Y-shaped marking behind the head, significant tail/neck stripe, irregular body patterning), Bgo/Bgo = Super Bingo.":
            "Dominant. Bgo/bgo = Bingo (Y-vormige tekening achter de kop, duidelijke staart-/nekstreep, onregelmatig lichaamspatroon), Bgo/Bgo = Super Bingo.",
        "Dominant. Blz/blz = Blaze (a highlighter gene that makes most combos brighter), Blz/Blz = Super Blaze.":
            "Dominant. Blz/blz = Blaze (een highlighter-gen dat de meeste combinaties helderder maakt), Blz/Blz = Super Blaze.",
        "Incomplete Dominant. Blt/blt = Blitz (broken-up alien heads that swirl around like a hurricane), Blt/Blt = Super Blitz.":
            "Onvolledig dominant. Blt/blt = Blitz (opgebroken alien heads die rondkolken als een orkaan), Blt/Blt = Super Blitz.",
        "Incomplete Dominant. Crm/crm = Creme (significantly reduced appearance, clean sides, striped back), Crm/Crm = Super Creme.":
            "Onvolledig dominant. Crm/crm = Creme (sterk gereduceerd uiterlijk, schone flanken, gestreepte rug), Crm/Crm = Super Creme.",
        "Incomplete Dominant. Gnx/gnx = Genex (a highlighter gene mostly used in piebald combinations), Gnx/Gnx = Super Genex.":
            "Onvolledig dominant. Gnx/gnx = Genex (een highlighter-gen dat vooral in Piebald-combinaties wordt gebruikt), Gnx/Gnx = Super Genex.",
        "Dominant, with a distinct Super form. Nya/nya = Nyala (darker appearance, intensive flaming, dorsal stripe, faded orange color at the start of the neck), Nya/Nya = Super Nyala.":
            "Dominant, met een aparte Super-vorm. Nya/nya = Nyala (donkerder uiterlijk, intensieve flaming, rugstreep, vervaagd oranje aan het begin van de nek), Nya/Nya = Super Nyala.",
        "Incomplete Dominant. Orb/orb = Orbit (granite-type morph, orange right behind the head, striped neck, dots behind the head), Orb/Orb = Super Orbit.":
            "Onvolledig dominant. Orb/orb = Orbit (granite-achtige morph, oranje direct achter de kop, gestreepte nek, stippen achter de kop), Orb/Orb = Super Orbit.",
        "Incomplete Dominant. Pxl/pxl = Pixel (granite-type morph, orange right behind the head, striped neck, dots behind the head), Pxl/Pxl = Super Pixel.":
            "Onvolledig dominant. Pxl/pxl = Pixel (granite-achtige morph, oranje direct achter de kop, gestreepte nek, stippen achter de kop), Pxl/Pxl = Super Pixel.",
        "Incomplete Dominant. Qke/qke = Quake (genetic black back, increased pigmentation, overall darker look), Qke/Qke = Super Quake.":
            "Onvolledig dominant. Qke/qke = Quake (genetisch zwarte rug, meer pigmentatie, over het geheel donkerder), Qke/Qke = Super Quake.",
        "Incomplete Dominant. Sat/sat = Satin (black back, additional spotting, overall darker appearance), Sat/Sat = Super Satin.":
            "Onvolledig dominant. Sat/sat = Satin (zwarte rug, extra vlekken, over het geheel donkerder), Sat/Sat = Super Satin.",
        "Incomplete Dominant. Hur/hur = Hurricane (increased pigmentation, disturbed alien heads, swirls resembling a hurricane), Hur/Hur = Super Hurricane (aka \"Hayabusa\").":
            "Onvolledig dominant. Hur/hur = Hurricane (meer pigmentatie, verstoorde alien heads, kolken die op een orkaan lijken), Hur/Hur = Super Hurricane (ook bekend als \"Hayabusa\").",
        "Incomplete Dominant. Cpr/cpr = Copper (similar in appearance to Mahogany, granite-like alien heads, darker appearance), Cpr/Cpr = Super Copper.":
            "Onvolledig dominant. Cpr/cpr = Copper (lijkt op Mahogany, granite-achtige alien heads, donkerder uiterlijk), Cpr/Cpr = Super Copper.",
        "Incomplete Dominant. Fsn/fsn = Fusion (a highlighter gene), Fsn/Fsn = Super Fusion.":
            "Onvolledig dominant. Fsn/fsn = Fusion (een highlighter-gen), Fsn/Fsn = Super Fusion.",
        "Incomplete Dominant. Ksm/ksm = Kosmos (extreme Granite-like morph, orange behind the head, striped neck, dots behind the head, extreme pigmentation in the alien heads), Ksm/Ksm = Super Kosmos.":
            "Onvolledig dominant. Ksm/ksm = Kosmos (extreem Granite-achtige morph, oranje achter de kop, gestreepte nek, stippen achter de kop, extreme pigmentatie in de alien heads), Ksm/Ksm = Super Kosmos.",
        "Incomplete Dominant. Rpr/rpr = Reaper (granite-type morph, orange behind the head, striped neck, dots behind the head), Rpr/Rpr = Super Reaper.":
            "Onvolledig dominant. Rpr/rpr = Reaper (granite-achtige morph, oranje achter de kop, gestreepte nek, stippen achter de kop), Rpr/Rpr = Super Reaper.",
        "Dominant, with a distinct Super form. Stc/stc = Static (a granite-like morph), Stc/Stc = Super Static.":
            "Dominant, met een aparte Super-vorm. Stc/stc = Static (een granite-achtige morph), Stc/Stc = Super Static.",
        "Incomplete Dominant. Trj/trj = Trojan (alien heads, intense orange color), Trj/Trj = Super Trojan.":
            "Onvolledig dominant. Trj/trj = Trojan (alien heads, intens oranje kleur), Trj/Trj = Super Trojan.",
        "Incomplete Dominant. Wke/wke = Wookie (dark appearance, reduced alien heads, smaller size, intense flaming), Wke/Wke = Super Wookie.":
            "Onvolledig dominant. Wke/wke = Wookie (donker uiterlijk, gereduceerde alien heads, kleiner formaat, intense flaming), Wke/Wke = Super Wookie.",
        "Incomplete Dominant. Zwd/zwd = Zuwadi (striped neck, dots behind the head, pixilated alien heads), Zwd/Zwd = Super Zuwadi.":
            "Onvolledig dominant. Zwd/zwd = Zuwadi (gestreepte nek, stippen achter de kop, gepixelde alien heads), Zwd/Zwd = Super Zuwadi.",
        "Incomplete Dominant. Mar/mar = Mario (golden colour, sharp flames, white lining around flames), Mar/Mar = Super Mario.":
            "Onvolledig dominant. Mar/mar = Mario (gouden kleur, scherpe flames, witte rand om de flames), Mar/Mar = Super Mario.",
        "Incomplete Dominant. Pch/pch = Peach (more orange appearance, reduction of the alien heads), Pch/Pch = Super Peach.":
            "Onvolledig dominant. Pch/pch = Peach (oranjer uiterlijk, reductie van de alien heads), Pch/Pch = Super Peach.",
        "Incomplete Dominant. Rvn/rvn = Raven (black back, additional spotting, overall darker appearance), Rvn/Rvn = Super Raven.":
            "Onvolledig dominant. Rvn/rvn = Raven (zwarte rug, extra vlekken, over het geheel donkerder), Rvn/Rvn = Super Raven.",
        "Dominant. Sgr/sgr = Sugar (genetic black back, white speckling on the sides especially combined with Pastel), Sgr/Sgr = Super Sugar.":
            "Dominant. Sgr/sgr = Sugar (genetisch zwarte rug, witte spikkels op de flanken, vooral in combinatie met Pastel), Sgr/Sgr = Super Sugar.",
        "Incomplete Dominant. Vdo/vdo = Vudoo (striped neck, dots behind the head, pixilated alien heads), Vdo/Vdo = Super Vudoo.":
            "Onvolledig dominant. Vdo/vdo = Vudoo (gestreepte nek, stippen achter de kop, gepixelde alien heads), Vdo/Vdo = Super Vudoo.",
        "Incomplete Dominant. Mos/mos = Mosaic (dorsal stripe, brighter appearance, alien heads outlined with dark black and white lined flames), Mos/Mos = Super Mosaic.":
            "Onvolledig dominant. Mos/mos = Mosaic (rugstreep, helderder uiterlijk, alien heads met diepzwarte omlijning en flames met witte rand), Mos/Mos = Super Mosaic.",
        "Dominant, with a distinct Super form. Rgn/rgn = Red Gene (darker orange look, often pops up in Black Head combos), Rgn/Rgn = Super Red Gene.":
            "Dominant, met een aparte Super-vorm. Rgn/rgn = Red Gene (donkerder oranje uiterlijk, duikt vaak op in Black Head-combinaties), Rgn/Rgn = Super Red Gene.",
        "Incomplete Dominant. Rhd/rhd = Redhead (high contrast, black background, gold/rust patterning, white lines around alien heads, granite-like neck pattern), Rhd/Rhd = Super Redhead.":
            "Onvolledig dominant. Rhd/rhd = Redhead (hoog contrast, zwarte achtergrond, goud-/roestkleurig patroon, witte lijnen om de alien heads, granite-achtig nekpatroon), Rhd/Rhd = Super Redhead.",
        "Incomplete Dominant. Stk/stk = Striker (stretched out alien heads), Stk/Stk = Super Striker.":
            "Onvolledig dominant. Stk/stk = Striker (uitgerekte alien heads), Stk/Stk = Super Striker.",
        "Incomplete Dominant. Tar/tar = Taronja (reduced pattern, black back, intense orange color), Tar/Tar = Super Taronja.":
            "Onvolledig dominant. Tar/tar = Taronja (gereduceerd patroon, zwarte rug, intens oranje kleur), Tar/Tar = Super Taronja.",
        "Incomplete Dominant. Mck/mck = Mckenzie (brighter look, typical Fire headstamp), Mck/Mck = Super Mckenzie.":
            "Onvolledig dominant. Mck/mck = Mckenzie (helderder uiterlijk, typische Fire-koptekening), Mck/Mck = Super Mckenzie.",
        "Dominant, with a distinct Super form. Stg/stg = Stranger (dark appearance, large white pixilated alien heads, dorsal stripe), Stg/Stg = Super Stranger.":
            "Dominant, met een aparte Super-vorm. Stg/stg = Stranger (donker uiterlijk, grote, witte, gepixelde alien heads, rugstreep), Stg/Stg = Super Stranger.",
        "Incomplete Dominant. Nny/nny = Nanny (a granite type morph), Nny/Nny = Super Nanny.":
            "Onvolledig dominant. Nny/nny = Nanny (een granite-achtige morph), Nny/Nny = Super Nanny.",
        "Incomplete Dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Part of a \"Black Eyed Leucistic\" complex, distinct from this engine's Blue-Eyed Leucistic BEL complex (Lesser/Mojave/Butter/Phantom/Het Daddy).":
            "Onvolledig dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Onderdeel van een \"Black Eyed Leucistic\"-complex, los van het Blue-Eyed Leucistic BEL-complex van deze calculator (Lesser/Mojave/Butter/Phantom/Het Daddy).",
        "Incomplete Dominant, 5th member of the BEL complex (with Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.":
            "Onvolledig dominant, 5e lid van het BEL-complex (met Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.",
        "Incomplete Dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.":
            "Onvolledig dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.",
        "Incomplete Dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.":
            "Onvolledig dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.",
        "Incomplete Dominant. Wom/wom = Woma, Wom/Wom = Super Woma.":
            "Onvolledig dominant. Wom/wom = Woma, Wom/Wom = Super Woma.",
        "Incomplete Dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab combo = \"Saar Sable\".":
            "Onvolledig dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Combinatie Cho + Sab = \"Saar Sable\".",
        "Incomplete Dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.":
            "Onvolledig dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.",
        "Incomplete Dominant, homozygous lethal. Cha/cha = Champagne. Cha/Cha is not viable and excluded from combinations.":
            "Onvolledig dominant, homozygoot letaal. Cha/cha = Champagne. Cha/Cha is niet levensvatbaar en wordt uit combinaties weggelaten.",
        "Dominant. Sp/sp = Spider; Sp/Sp shows the same phenotype (no distinct homozygous form). Associated with a neurological \"wobble\" condition.":
            "Dominant. Sp/sp = Spider; Sp/Sp toont hetzelfde fenotype (geen aparte homozygote vorm). Gaat samen met een neurologische aandoening (\"wobble\").",
        "Incomplete Dominant, member of the BEL complex (with Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Onvolledig dominant, lid van het BEL-complex (met Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. In combinatie met een ander BEL-lid ontstaat de gedeelde naam \"Blue-Eyed Leucistic\".",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name. Hon + Moj combo = \"Mohoney\".":
            "Onvolledig dominant, lid van het BEL-complex (met Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. In combinatie met een ander BEL-lid ontstaat de gedeelde naam \"Blue-Eyed Leucistic\". Combinatie Hon + Moj = \"Mohoney\".",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Onvolledig dominant, lid van het BEL-complex (met Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. In combinatie met een ander BEL-lid ontstaat de gedeelde naam \"Blue-Eyed Leucistic\".",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha combo = \"Opal Diamond\"; Hon + Pha combo = \"Leche\".":
            "Onvolledig dominant, lid van het BEL-complex (met Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Combinatie Rus + Pha = \"Opal Diamond\"; combinatie Hon + Pha = \"Leche\".",
        "True multi-allelic locus — Cinnamon and Black Pastel are different alleles of the same gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (neither super form).":
            "Echte locus met meerdere allelen — Cinnamon en Black Pastel zijn verschillende allelen van hetzelfde gen. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (geen van beide is een superform).",
        "True multi-allelic locus — Albino and Candy are different alleles of the same recessive gene. A single copy of either allele (Alb/n or Cdy/n) is an invisible carrier, not a visible trait. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.":
            "Echte locus met meerdere allelen — Albino en Candy zijn verschillende allelen van hetzelfde recessieve gen. Eén kopie van een van beide allelen (Alb/n of Cdy/n) maakt een onzichtbare drager, geen zichtbaar kenmerk. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.",
        "True multi-allelic locus — Lace and GHI are different alleles of the same gene, both visible with a single copy. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.":
            "Echte locus met meerdere allelen — Lace en GHI zijn verschillende allelen van hetzelfde gen; beide zijn al met één kopie zichtbaar. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.",
        "Incomplete Dominant. Ban/ban = Banana, Ban/Ban = Super Banana.":
            "Onvolledig dominant. Ban/ban = Banana, Ban/Ban = Super Banana.",
        "Incomplete Dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.":
            "Onvolledig dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.",
        "A/- = Agouti, a/a = Black.":
            "A/- = Agouti, a/a = Black.",
        "Recessive. b/b = Chocolate (Black base) or Black Eyed Argente (Agouti base).":
            "Recessief. b/b = Chocolate (basis Black) of Black Eyed Argente (basis Agouti).",
        "Recessive. d/d = Blue (Black base) or Opal (Agouti base).":
            "Recessief. d/d = Blue (basis Black) of Opal (basis Agouti).",
        "Recessive. p/p = Dove (Black base) or Argente (Agouti base).":
            "Recessief. p/p = Dove (basis Black) of Argente (basis Agouti).",
        "Recessive, fully epistatic for color. c/c = Albino regardless of other color loci (still shows pattern/coat suffixes).":
            "Recessief, volledig epistatisch voor kleur. c/c = Albino ongeacht andere kleurloci (toont nog wel achtervoegsels voor patroon/vacht).",
        "Recessive. di/di prefixes \"Dilute \" onto the computed color (e.g. Dilute Platinum). Does not affect Albino.":
            "Recessief. di/di zet \"Dilute\" voor de berekende kleur (bijv. Dilute Platinum). Heeft geen invloed op Albino.",
        "Recessive, own independent color mutation — overrides b/d/p entirely. dg/dg = Dark Grey (Black base) or Dark Grey Agouti (Agouti base).":
            "Recessief, eigen onafhankelijke kleurmutatie — overheerst b/d/p volledig. dg/dg = Dark Grey (basis Black) of Dark Grey Agouti (basis Agouti).",
        "Recessive. u/u = Umbrous (suffix).":
            "Recessief. u/u = Umbrous (achtervoegsel).",
        "Dominant. Mo/mo or Mo/Mo = Mottled. Mo/Mo is viable (just more mottling).":
            "Dominant. Mo/mo of Mo/Mo = Mottled. Mo/Mo is levensvatbaar (alleen meer mottling).",
        "Dominant, homozygous lethal. Mi/mi = Ruby Eyed Mottled. Distinct gene from Mo — together they produce \"Double (Ruby Eyed) Mottled\".":
            "Dominant, homozygoot letaal. Mi/mi = Ruby Eyed Mottled. Ander gen dan Mo — samen geven ze \"Double (Ruby Eyed) Mottled\".",
        "Dominant, homozygous lethal. Si/si = Platinum, overrides A/B/D/P base color (still combines with Dilute prefix and pattern/coat suffixes).":
            "Dominant, homozygoot letaal. Si/si = Platinum, overrides A/B/D/P base color (combineert nog wel met het voorvoegsel Dilute en achtervoegsels voor patroon/vacht).",
        "Recessive coat texture. rx/rx = Rex.":
            "Recessieve vachtstructuur. rx/rx = Rex.",
        "Recessive coat texture. sa/sa = Satin.":
            "Recessieve vachtstructuur. sa/sa = Satin.",
        "Recessive coat texture. wa/wa = Wavy.":
            "Recessieve vachtstructuur. wa/wa = Wavy.",
        "Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.":
            "Ds/Ds wordt getoond als Black Eyed White. Sommige fokkers melden dat het zonder modificatorgen letaal is, dus het genotype is omstreden.",
        "Sapphire combined with Dominant Spot is not yet confirmed by all sources.":
            "Sapphire in combinatie met Dominant Spot is nog niet door alle bronnen bevestigd.",
        "Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.":
            "Recessief. d/d = Sapphire, een blauwgrijze agouti. Voor het eerst gezien in 2019.",
        "Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).":
            "Dominant. Ds/ds = Dominant Spot (witte vlekken, kleur vooral langs de rugstreep). Ds/Ds = Black Eyed White (omstreden).",
        "Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese is aanwezig maar niet zichtbaar — vereist een beperkend C-allel (ch, cm of c)",
        "Homozygous Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Homozygoot Burmese is aanwezig maar niet zichtbaar — vereist een beperkend C-allel (ch, cm of c)",
        "A/- = Agouti, a/a = Black":
            "A/- = Agouti, a/a = Black",
        "b/b = Chocolate (Black) or Chocolate Agouti":
            "b/b = Chocolate (Black) of Chocolate Agouti",
        "Dominant, hypostatic to C-locus. Be/be or Be/Be = \"Black Eyed\" prefix on the base phenotype (Be + c/c = Ivory instead).":
            "Dominant, hypostatisch ten opzichte van de C-locus. Be/be of Be/Be = voorvoegsel \"Black Eyed\" bij het basisfenotype (Be + c/c = in plaats daarvan Ivory).",
        "Requires restrictive C to express. Bu/bu = Burmese, Bu/Bu = Sable":
            "Vereist een beperkend C-allel om zichtbaar te zijn. Bu/bu = Burmese, Bu/Bu = Sable",
        "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese":
            "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese",
        "d/d = Russian Blue (Black) or Russian Blue Agouti":
            "d/d = Russian Blue (Black) of Russian Blue Agouti",
        "g/g = American Blue (Black) or Opal (Agouti)":
            "g/g = American Blue (Black) of Opal (Agouti)",
        "m/m = Mink (Black) or Cinnamon (Agouti). Required for Pearl/Merle to express.":
            "m/m = Mink (Black) of Cinnamon (Agouti). Nodig om Pearl/Merle zichtbaar te maken.",
        "Recessive, separate locus from Mink (M). mo/mo is visually identical to Mink/Cinnamon but does not complement with M — a non-carrier at M paired with mo/mo still shows Mink/Cinnamon.":
            "Recessief, andere locus dan Mink (M). mo/mo ziet er precies zo uit als Mink/Cinnamon, maar is niet complementair met M — een niet-drager op M met mo/mo toont nog steeds Mink/Cinnamon.",
        "p/p = Champagne (Black) or Amber (Agouti)":
            "p/p = Champagne (Black) of Amber (Agouti)",
        "Pe/pe appends Pearl when m/m present. Pe/Pe is lethal.":
            "Pe/pe voegt Pearl toe als m/m aanwezig is. Pe/Pe is letaal.",
        "r/r = Beige (Black) or Topaz (Agouti)":
            "r/r = Beige (Black) of Topaz (Agouti)",
        "Me/me appends Merle when m/m present. Me/Me appends Extreme Merle (not lethal, per AFRMA).":
            "Me/me voegt Merle toe als m/m aanwezig is. Me/Me voegt Extreme Merle toe (niet letaal, volgens AFRMA).",
        "Dominant. Dal/dal = Dalmatian. Dal/Dal is lethal.":
            "Dominant. Dal/dal = Dalmatian. Dal/Dal is letaal.",
        "Dominant. Dw/dw or Dw/Dw = Downunder; combines with certain H-locus genotypes for a specific compound name.":
            "Dominant. Dw/dw of Dw/Dw = Downunder; geeft met bepaalde H-locusgenotypen een eigen samengestelde naam.",
        "Multi-allele. H/H = Self (no marking), h/h = Hooded. Hre/Hre (Double Essex) is assumed homozygous lethal.":
            "Meerdere allelen. H/H = Self (geen aftekening), h/h = Hooded. Hre/Hre (Double Essex) wordt als homozygoot letaal beschouwd.",
        "Recessive, separate from H-locus. hs/hs combines with the H-locus genotype to produce a specific pattern name.":
            "Recessief, los van de H-locus. hs/hs geeft samen met het H-locusgenotype een specifieke patroonnaam.",
        "Dominant. Ma/ma = Marble. Ma/Ma is possibly lethal/problematic.":
            "Dominant. Ma/ma = Marble. Ma/Ma is mogelijk letaal/problematisch.",
        "Recessive. ro/ro = Roan (progressive white hairs).":
            "Recessief. ro/ro = Roan (steeds meer witte haren).",
        "Recessive. sf/sf = Snowflake, simply appended to whatever marking phenotype already exists.":
            "Recessief. sf/sf = Snowflake, wordt simpelweg toegevoegd aan de aftekening die er al is.",
        "Recessive. wh/wh = Whiteside (both white flanks).":
            "Recessief. wh/wh = Whiteside (beide flanken wit).",
        "Dominant. Ws/w = White Spot. Ws/Ws is lethal.":
            "Dominant. Ws/w = White Spot. Ws/Ws is letaal.",
        "Dominant. Re/re = Rex, Re/Re = Double Rex.":
            "Dominant. Re/re = Rex, Re/Re = Double Rex.",
        "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Official genetic code unknown.":
            "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Officiële genetische code onbekend.",
        "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is suspected lethal in utero.":
            "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is vermoedelijk letaal in de baarmoeder.",
        "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu carries a very high risk of deformities.":
            "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu geeft een zeer hoog risico op misvormingen.",
        "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stronger expression). Longer, softer/silkier coat.":
            "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (sterkere expressie). Langere, zachtere/zijdeachtigere vacht.",
        "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (distinct stronger expression). Fine, lustrous/satin-like coat.":
            "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (duidelijk sterkere expressie). Fijne, glanzende/satijnachtige vacht.",
        "Recessive. hr/hr = Hairless (Rhino, no coat).":
            "Recessief. hr/hr = Hairless (Rhino, geen vacht).",
        "Recessive. hrl/hrl = Harley (patchy coat). Official genetic code unknown.":
            "Recessief. hrl/hrl = Harley (onregelmatige vacht). Officiële genetische code onbekend.",
        "Recessive. sa/sa = Satin (shiny coat).":
            "Recessief. sa/sa = Satin (glanzende vacht).",
        "Recessive. nz/nz = Angora (long coat). New Zealand lines only.":
            "Recessief. nz/nz = Angora (lange vacht). Alleen Nieuw-Zeelandse lijnen.",
        "Recessive. fz/fz = Fuzz (Nude).":
            "Recessief. fz/fz = Fuzz (Nude).",
        "Recessive. pw/pw = Werewolf (Patchwork).":
            "Recessief. pw/pw = Werewolf (Patchwork).",
        "Recessive. du/du = Dumbo (low-set ears).":
            "Recessief. du/du = Dumbo (laag geplaatste oren).",
        "Recessive. dr/dr = Dwarf (small body size).":
            "Recessief. dr/dr = Dwarf (klein lichaam).",
        "Dominant, tailless. Mx/mx = Manx. Mx/Mx is homozygous lethal.":
            "Dominant, staartloos. Mx/mx = Manx. Mx/Mx is homozygoot letaal.",
        "Some lines are white-bellied agouti (Aw) instead of agouti tan (A/at) • Aw/Aw chinchillas breed true.":
            "Sommige lijnen zijn white-bellied agouti (Aw) in plaats van agouti tan (A/at) • Aw/Aw-chinchilla's fokken zuiver door.",
        "White-bellied agouti (Aw): agouti top with a white/cream/tan belly. Unstandardized; Aw/A, Aw/at, Aw/a and Aw/ae look the same.":
            "White-bellied agouti (Aw): agouti bovenkant met een witte/crème/tan buik. Niet gestandaardiseerd; Aw/A, Aw/at, Aw/a en Aw/ae zien er hetzelfde uit.",
        "Kit selection markers necessary":
            "Selectie op Kit-markeringen nodig",
        "Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.":
            "Blue is niet bevestigd: bronnen zijn het er niet over eens of het een verdunning (d), non-agouti (a) of umbrous-achtig gen is. Hier behandeld als recessieve verdunning.",
        "Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.":
            "Het symbool van de Cinnamon-locus verschilt per bron (b, c, p). Jongen hebben robijnrode ogen die met de leeftijd donkerder worden, behalve in combinatie met een vlekkengen.",
        "Husky carriers (H/h) can already show a slightly lightened coat.":
            "Dragers van Husky (H/h) kunnen al een iets lichtere vacht hebben.",
        "Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.":
            "Dominant Spot: homozygoot (Ds/Ds) wordt als letaal behandeld, maar bronnen zijn het hier niet over eens.",
        "Ds/Ds is treated as lethal; sources disagree on the homozygous effect.":
            "Ds/Ds wordt als letaal behandeld; bronnen zijn het niet eens over het homozygote effect.",
        "Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).":
            "Husky + Whiteface wordt beschreven als Dark Eared White (grijze oren en haarbasis).",
        "Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.":
            "Platinum verbleekt met de leeftijd tot wit. Het genotype van Platinum verschilt per bron.",
        "Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.":
            "Recessief. d/d = Blue (Lilac met Cinnamon). De identiteit van het gen is niet bevestigd; bronnen verschillen.",
        "Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.":
            "Recessief. b/b = Cinnamon, een lichtere, crèmeachtige agouti. Jongen hebben robijnrode ogen die met de leeftijd donkerder worden.",
        "Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.":
            "Recessieve whiteface. h/h = Husky (bleek gezicht, lichtere rug). H/h is al iets lichter.",
        "Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.":
            "Dominant, homozygoot letaal. Wf/wf = bleek gezicht met een nauwelijks lichtere rug. Geeft wit in combinatie met Husky of Pied.",
        "Recessive. s/s = irregular colour patches with sharp edges.":
            "Recessief. s/s = onregelmatige kleurvlekken met scherpe randen.",
        "Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.":
            "Dominant, vlekken met vage randen. Ds/Ds wordt als letaal behandeld (bronnen zijn het niet eens). Ds/ds met s/s = Snowbear.",
        "Recessive. d/d = Sapphire (Agouti base) or Russian Blue (Black base).":
            "Recessief. d/d = Sapphire (basis Agouti) of Russian Blue (basis Black).",
        "Recessive. p/p = Yellow Agouti (Agouti base) or Dove (Black base).":
            "Recessief. p/p = Yellow Agouti (basis Agouti) of Dove (basis Black).",
        "Recessive. m/m = Brown (Agouti base) or Chocolate (Black base).":
            "Recessief. m/m = Brown (basis Agouti) of Chocolate (basis Black).",
        "Dominant. Ma/ma or Ma/Ma overrides the base color entirely with its own named series (Mandarin, Camel, Pink Eyed Mandarin, etc.), regardless of A/a.":
            "Dominant. Ma/ma of Ma/Ma vervangt de basiskleur volledig door een eigen reeks namen (Mandarin, Camel, Pink Eyed Mandarin, enz.), ongeacht A/a.",
        "Dominant. Pe/pe or Pe/Pe = \" Pearl\" suffix onto the base color.":
            "Dominant. Pe/pe of Pe/Pe = achtervoegsel \"Pearl\" bij de basiskleur.",
        "Dominant. Me/me or Me/Me = \" Merle\" suffix onto the base color.":
            "Dominant. Me/me of Me/Me = achtervoegsel \"Merle\" bij de basiskleur.",
        "Dominant, dosage-independent. U/u or U/U = \" Umbrous\" suffix.":
            "Dominant, onafhankelijk van de dosis. U/u of U/U = achtervoegsel \"Umbrous\".",
        "Dominant, homozygous lethal, hybrid/shared gene with Campbells. Mi/mi = \" Ruby Eyed Mottled\" suffix.":
            "Dominant, homozygoot letaal, hybride/gedeeld gen met Campbell-dwerghamsters. Mi/mi = achtervoegsel \"Ruby Eyed Mottled\".",
        "Recessive. s/s = \" Pied\" suffix.":
            "Recessief. s/s = achtervoegsel \"Pied\".",
        "Incomplete dominant, homozygous lethal, hybrid/shared gene with Syrian Hamster. Wh/wh = \" Imperial\" suffix.":
            "Onvolledig dominant, homozygoot letaal, hybride/gedeeld gen met de Syrische hamster. Wh/wh = achtervoegsel \"Imperial\".",
        "Super Satin (Sa/Sa) carries a high risk of health complications.":
            "Super Satin (Sa/Sa) geeft een hoog risico op gezondheidsproblemen.",
        "A/- = (Golden) Agouti, a/a = Black":
            "A/- = (Golden) Agouti, a/a = Black",
        "Recessive. b/b = Rust (Agouti) or Chocolate (Black).":
            "Recessief. b/b = Rust (Agouti) of Chocolate (Black).",
        "Recessive, epistatic. cd/cd = Dark-Eared White regardless of base (Red Eyed White with p/p).":
            "Recessief, epistatisch. cd/cd = Dark-Eared White ongeacht de basis (Red Eyed White met p/p).",
        "Recessive. ce/ce = Extreme Dilute Black (Black) or Extreme Dilute Golden (Agouti).":
            "Recessief. ce/ce = Extreme Dilute Black (Black) of Extreme Dilute Golden (Agouti).",
        "Recessive. d/d = Blue (Black) or Golden Dilute (Agouti).":
            "Recessief. d/d = Blue (Black) of Golden Dilute (Agouti).",
        "Recessive. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).":
            "Recessief. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).",
        "Recessive, epistatic. e/e = Black Eyed Cream regardless of A-locus base.":
            "Recessief, epistatisch. e/e = Black Eyed Cream ongeacht de basis op de A-locus.",
        "Recessive. p/p = Cinnamon (Agouti) or Dove (Black).":
            "Recessief. p/p = Cinnamon (Agouti) of Dove (Black).",
        "Incomplete Dominant. Sg/sg = Silver Grey (Agouti, dosage-independent) or Dingy Black (Black). Sg/Sg = Silver Black (Black) — dosage matters on Black/Cream bases only.":
            "Onvolledig dominant. Sg/sg = Silver Grey (Agouti, onafhankelijk van de dosis) of Dingy Black (Black). Sg/Sg = Silver Black (Black) — de dosis maakt alleen uit bij de bases Black/Cream.",
        "Incomplete Dominant, homozygous lethal. Lg/lg = Light Grey (Agouti) or Dingy Black (Black).":
            "Onvolledig dominant, homozygoot letaal. Lg/lg = Light Grey (Agouti) of Dingy Black (Black).",
        "Dominant. U/u = U/U = Umbrous (same name regardless of dosage) — Mahogany (Black) or Golden Umbrous (Agouti).":
            "Dominant. U/u = U/U = Umbrous (zelfde naam ongeacht de dosis) — Mahogany (Black) of Golden Umbrous (Agouti).",
        "Dominant. Ba/ba = Ba/Ba = Banded (same name regardless of dosage). Folds into Tricolor with To/to.":
            "Dominant. Ba/ba = Ba/Ba = Banded (zelfde naam ongeacht de dosis). Wordt Tricolor in combinatie met To/to.",
        "Incomplete Dominant, homozygous lethal in utero. Ds/ds = Dominant Spot. Folds into Tricolor with To/to.":
            "Onvolledig dominant, homozygoot letaal in de baarmoeder. Ds/ds = Dominant Spot. Wordt Tricolor in combinatie met To/to.",
        "Incomplete Dominant, homozygous lethal. Wh/wh = Roan (on e/e base) or White Bellied (on other bases).":
            "Onvolledig dominant, homozygoot letaal. Wh/wh = Roan (op basis e/e) of White Bellied (op andere bases).",
        "Recessive. s/s = Pied. Folds into Tricolor with To/to.":
            "Recessief. s/s = Pied. Wordt Tricolor in combinatie met To/to.",
        "Recessive. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled with To/to).":
            "Recessief. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled met To/to).",
        "Recessive. hr/hr = Hairless.":
            "Recessief. hr/hr = Hairless.",
        "Recessive. l/l = Longhair. l/l + rx/rx = Longhair Rex.":
            "Recessief. l/l = Longhair. l/l + rx/rx = Longhair Rex.",
        "Recessive. rx/rx = Rex. l/l + rx/rx = Longhair Rex.":
            "Recessief. rx/rx = Rex. l/l + rx/rx = Longhair Rex.",
        "Incomplete Dominant, not lethal but homozygote is high-risk. Sa/sa = Satin. Sa/Sa = Super Satin (high risk of complications).":
            "Onvolledig dominant, niet letaal, maar homozygoot is risicovol. Sa/sa = Satin. Sa/Sa = Super Satin (hoog risico op complicaties).",
        "Sex-linked (X-linked) Dominant. Males (To/Y) and homozygous females (To/To) share the \"solid\" name; heterozygous females (To/to) show a \"Tortoiseshell\" variant.":
            "Geslachtsgebonden (X-gebonden) dominant. Mannetjes (To/Y) en homozygote vrouwtjes (To/To) delen de \"egale\" naam; heterozygote vrouwtjes (To/to) tonen een \"Tortoiseshell\"-variant.",
        "A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.":
            "A/- = Agouti (getickte vacht, witte buik), a/a = egaal gekleurd, bijv. Black.",
        "Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.":
            "Meerdere allelen: C (volle kleur) > chm (colorpoint) > chh (Himalayan). chm/chm op Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.",
        "Recessive. d/d lightens the colour; on Black it gives Blue.":
            "Recessief. d/d maakt de kleur lichter; op Black geeft het Blue.",
        "Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.":
            "Meerdere allelen: E > e > ef. e/e = minder zwart en meer geel (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, dat met de leeftijd vervaagt.",
        "Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).":
            "Recessief. g/g haalt bijna al het geel weg (Grey Agouti, Slate). De AGS noemt dit gen underwhite dense (uw[d]).",
        "Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.":
            "Recessief. p/p = roze of robijnrode ogen en een lichtere vacht, bijv. Argente Golden of Lilac.",
        "Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.":
            "Dominant, homozygoot letaal. Sp/ns = Spotted, ns/ns = geen vlekken.",
        "With one chm or chh allele this colour is usually paler; the AGS puts \"Light\" in front of the name.":
            "Met één chm- of chh-allel is deze kleur meestal bleker; de AGS zet dan \"Light\" voor de naam.",
        "The AGS calls this combination Light Colorpoint Silver Nutmeg.":
            "De AGS noemt deze combinatie Light Colorpoint Silver Nutmeg.",
        "The AGS calls this combination Silver Schimmel.":
            "De AGS noemt deze combinatie Silver Schimmel.",
        "The AGS calls this combination Red-Eyed Silver Schimmel.":
            "De AGS noemt deze combinatie Red-Eyed Silver Schimmel.",
        "The AGS calls this spotted combination Champagne.":
            "De AGS noemt deze gevlekte combinatie Champagne.",
        "The AGS calls this spotted combination Honey Cream.":
            "De AGS noemt deze gevlekte combinatie Honey Cream.",
        "The AGS calls this spotted combination Strawberry Cream.":
            "De AGS noemt deze gevlekte combinatie Strawberry Cream.",
        "Schimmel gerbils are born coloured; the colour fades with age.":
            "Schimmel-gerbils worden gekleurd geboren; de kleur vervaagt met de leeftijd.",
        "There is no generally accepted name for the dilute (d/d) version of this colour.":
            "Er is geen algemeen aanvaarde naam voor de verdunde (d/d) versie van deze kleur.",
        "Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.":
            "Koppel liever geen twee gevlekte gerbils: Sp/Sp-jongen sterven voor de geboorte.",
        "Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.":
            "Recessief. b/b = Cinnamon, een lichter geelachtig bruin met roze oren.",
        "Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.":
            "Recessief. p/p = Argente, een zandgele vacht met roze ogen. Met b/b of r/r = Silver Fawn.",
        "Recessive. r/r = red eyes and a lighter coat.":
            "Recessief. r/r = rode ogen en een lichtere vacht.",
        "Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.":
            "Dominant. W/w = Headspot, W/W = Pied, soms helemaal wit.",
        "Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.":
            "Ruby Eye Dilution en Cinnamon lijken op elkaar; aan de rode ogen zie je het verschil.",
        "This combination has no official name yet.":
            "Deze combinatie heeft nog geen officiële naam.",
        "Health: \"scanning\" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.":
            "Gezondheid: bij dieren met zowel Cinnamon als Argente zijn \"scanning\" (zwaaien met de kop) en gedeeltelijke blindheid gemeld.",
        "Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.":
            "Dragers van Cinnamon (B/b) kunnen al een iets lichtere vacht en oren hebben.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.":
            "W/W loopt van bont tot helemaal wit; dat is niet uit het genotype af te leiden. Een helemaal wit dier heet Platinum.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.":
            "W/W loopt van bont tot helemaal wit; dat is niet uit het genotype af te leiden. Een helemaal wit dier heet High White.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.":
            "W/W loopt van bont tot helemaal wit; dat is niet uit het genotype af te leiden. Een helemaal wit dier heet Pink Eyed White.",
    },
};
