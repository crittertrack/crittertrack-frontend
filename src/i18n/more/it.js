// Texts that are looked up by their exact English sentence. Loaded together with the locale file.
export default {
    // Messages from the backend, without the final full stop (see utils/serverMessage.js)
    server: {
        "Choose at least one part of the calendar": "Scegli almeno una voce del calendario.",
        "Choose at least one filter first": "Scegli prima almeno un filtro.",
        "You have already saved this search": "Hai già salvato questa ricerca.",
        "You can save at most 10 searches": "Puoi salvare al massimo 10 ricerche.",
        "This search no longer exists": "Questa ricerca non esiste più.",
        "Fill in the name of the sitter": "Inserisci il nome del pet sitter.",
        "Choose a first and a last day": "Scegli un primo e un ultimo giorno.",
        "The last day is in the past": "L’ultimo giorno è già passato.",
        "A link can be used for at most 90 days": "Un link può valere al massimo 90 giorni.",
        "Choose at least one enclosure": "Scegli almeno un alloggio.",
        "This link no longer exists": "Questo link non esiste più.",
        "You can have at most 10 active links": "Puoi avere al massimo 10 link attivi.",
        "This link has been stopped": "Questo link è stato fermato.",
        "This link no longer works. Ask the owner of the animals for a new one": "Questo link non funziona più. Chiedine uno nuovo al proprietario degli animali.",
        "You can only tick things off on the day itself": "Puoi spuntare solo il giorno stesso.",
        "This task has been changed. Look at the list again": "Questa attività è cambiata. Guarda di nuovo l’elenco.",
        "It is too early for this dose": "È troppo presto per questa dose.",
        "Write a message first": "Scrivi prima un messaggio.",
        "You have sent a lot of messages today. Call the owner if it is urgent": "Oggi hai già inviato molti messaggi. Chiama il proprietario se è urgente.",
        "Choose a CSV or Excel file":
            "Scegli un file CSV o Excel.",
        "No rows were found in this file. The first row must have the names of the columns":
            "In questo file non sono state trovate righe. La prima riga deve contenere i nomi delle colonne.",
        "This file is too large. The maximum is 5 MB":
            "Questo file è troppo grande. Il massimo è 5 MB.",
        "The file could not be read":
            "Impossibile leggere il file.",
        "The import could not be checked. Try again":
            "Impossibile controllare l'importazione. Riprova.",
        "The import stopped halfway. You can start it again: animals that were already added are skipped":
            "L'importazione si è fermata a metà. Puoi riavviarla: gli animali già aggiunti vengono saltati.",
        "Login failed. Please check your email and password, and try again. If the user counter does not show a count, server might be down for maintenance":
            "Accesso non riuscito. Controlla e-mail e password e riprova. Se il contatore degli utenti non mostra un numero, il server potrebbe essere in manutenzione.",
        "System is under maintenance. Please check back later":
            "Il sistema è in manutenzione. Riprova più tardi.",
        "Login blocked: This IP address has been banned from accessing your account":
            "Accesso bloccato: questo indirizzo IP non può più accedere al tuo account.",
        "This IP address has been banned from creating accounts":
            "Questo indirizzo IP non può creare account.",
        "Invalid credentials: User not found":
            "Dati non validi: utente non trovato.",
        "Invalid credentials: Password reset required":
            "Dati non validi: devi reimpostare la password.",
        "Invalid credentials: Password mismatch":
            "Dati non validi: password errata.",
        "Invalid email format":
            "Formato dell'e-mail non valido.",
        "User not found":
            "Utente non trovato.",
        "User profile not found":
            "Profilo utente non trovato.",
        "Email, password, and personal name are required":
            "E-mail, password e nome personale sono obbligatori.",
        "Email, password, and personal name are required for registration":
            "Per la registrazione sono obbligatori e-mail, password e nome personale.",
        "Email and verification code are required":
            "E-mail e codice di verifica sono obbligatori.",
        "Email is required":
            "L'e-mail è obbligatoria.",
        "Email and password are required for login":
            "Per accedere servono e-mail e password.",
        "Email, token, and new password are required":
            "E-mail, codice e nuova password sono obbligatori.",
        "No pending verification found for this email":
            "Nessuna verifica in attesa per questa e-mail.",
        "Email already in use":
            "E-mail già in uso.",
        "Email address is already in use":
            "Indirizzo e-mail già in uso.",
        "Email address is already in use by another account":
            "Indirizzo e-mail già usato da un altro account.",
        "Email already registered and verified":
            "E-mail già registrata e verificata.",
        "Email already verified":
            "E-mail già verificata.",
        "Enter the 6-digit verification code":
            "Inserisci il codice di verifica di 6 cifre.",
        "Failed to change password":
            "Impossibile cambiare la password.",
        "Password must be at least 6 characters long":
            "La password deve avere almeno 6 caratteri.",
        "Password is required":
            "La password è obbligatoria.",
        "Password required":
            "Password obbligatoria.",
        "Invalid password":
            "Password non valida.",
        "2FA not enabled for this account":
            "La verifica in due passaggi non è attiva per questo account.",
        "2FA code is required":
            "Il codice di verifica in due passaggi è obbligatorio.",
        "No valid 2FA code found. Please request a new code":
            "Nessun codice valido trovato. Richiedi un nuovo codice.",
        "Invalid 2FA code":
            "Codice di verifica in due passaggi non valido.",
        "New email address is required":
            "Il nuovo indirizzo e-mail è obbligatorio.",
        "New email must be different from current email":
            "La nuova e-mail deve essere diversa da quella attuale.",
        "If the email exists, a reset link has been sent":
            "Se l'e-mail esiste, è stato inviato un link per reimpostare la password.",
        "Invalid or expired reset token":
            "Codice di reimpostazione non valido o scaduto.",
        "Invalid reset token":
            "Codice di reimpostazione non valido.",
        "Enter a valid recovery email address":
            "Inserisci un'e-mail di recupero valida.",
        "Recovery email must be different from your sign-in email":
            "L'e-mail di recupero deve essere diversa da quella di accesso.",
        "Current password is required":
            "La password attuale è obbligatoria.",
        "Current password is incorrect":
            "La password attuale non è corretta.",
        "Request a recovery email verification code first":
            "Richiedi prima un codice di verifica per l'e-mail di recupero.",
        "Recovery email verification code has expired. Request a new code":
            "Il codice di verifica dell'e-mail di recupero è scaduto. Richiedine uno nuovo.",
        "Too many incorrect codes. Request a new verification code":
            "Troppi codici errati. Richiedi un nuovo codice di verifica.",
        "Invalid recovery email verification code":
            "Codice di verifica dell'e-mail di recupero non valido.",
        "A verification code has been sent to the recovery email address":
            "Un codice di verifica è stato inviato all'e-mail di recupero.",
        "Verification code has expired":
            "Il codice di verifica è scaduto.",
        "Invalid verification code":
            "Codice di verifica non valido.",
        "Invalid code format. Must be 6 digits":
            "Formato del codice non valido. Deve avere 6 cifre.",
        "No valid verification code found. Please request a new one":
            "Nessun codice di verifica valido trovato. Richiedine uno nuovo.",
        "Too many failed attempts. Please request a new code":
            "Troppi tentativi non riusciti. Richiedi un nuovo codice.",
        "Too many attempts. Please wait a while and try again":
            "Troppi tentativi. Aspetta un po' e riprova.",
        "Too many attempts. Code blocked":
            "Troppi tentativi. Codice bloccato.",
        "Please wait before requesting a new code":
            "Aspetta prima di richiedere un nuovo codice.",
        "No code to resend. Please request a new code":
            "Nessun codice da inviare di nuovo. Richiedi un nuovo codice.",
        "Code resend not available yet":
            "Non è ancora possibile inviare di nuovo il codice.",
        "Too many resend attempts":
            "Troppi tentativi di invio.",
        "Maximum resend attempts exceeded. Please try again later":
            "Numero massimo di invii superato. Riprova più tardi.",
        "Not authorized":
            "Non autorizzato.",
        "Admin access required":
            "Serve l'accesso da amministratore.",
        "Admin or moderator access required":
            "Serve l'accesso da amministratore o moderatore.",
        "Animal not found":
            "Animale non trovato.",
        "Public animal not found":
            "Animale pubblico non trovato.",
        "One or both animals not found":
            "Uno o entrambi gli animali non sono stati trovati.",
        "Could not find one or both animals, or you do not own them":
            "Uno o entrambi gli animali non sono stati trovati, o non sono tuoi.",
        "Animal not found or you do not have permission to view it":
            "Animale non trovato, o non hai il permesso di vederlo.",
        "Animal not found or you do not have permission to view its logs":
            "Animale non trovato, o non hai il permesso di vederne il registro.",
        "Animal not found or you do not have permission to edit it":
            "Animale non trovato, o non hai il permesso di modificarlo.",
        "Animal not found or you do not have permission to delete it":
            "Animale non trovato, o non hai il permesso di eliminarlo.",
        "Animal not found or access denied":
            "Animale non trovato o accesso negato.",
        "Animal not found or does not belong to user":
            "Animale non trovato o non appartiene all'utente.",
        "Animal not found or user does not own this animal":
            "Animale non trovato o non è di questo utente.",
        "Animal not found or does not own this animal":
            "Animale non trovato o non è di proprietà.",
        "Animal not found or you do not own this animal":
            "Animale non trovato o non è tuo.",
        "Animal not found or you are not the owner":
            "Animale non trovato o non ne sei il proprietario.",
        "Animal not found or you are not the current owner":
            "Animale non trovato o non ne sei il proprietario attuale.",
        "Some animals were not found or you are not the owner":
            "Alcuni animali non sono stati trovati o non ne sei il proprietario.",
        "Feeding quantity must be a positive number":
            "La quantità di cibo deve essere un numero positivo.",
        "Parents must be the same species":
            "I genitori devono essere della stessa specie.",
        "Name is required":
            "Il nome è obbligatorio.",
        "Species is required":
            "La specie è obbligatoria.",
        "Species name is required":
            "Il nome della specie è obbligatorio.",
        "Species already exists":
            "La specie esiste già.",
        "Name and category are required":
            "Nome e categoria sono obbligatori.",
        "One of these animals has a pending transfer request. Withdraw it before merging":
            "Uno di questi animali ha una richiesta di trasferimento in attesa. Ritirala prima di unirli.",
        "This animal was transferred to you by someone else and cannot be removed by merging. Keep this one instead":
            "Questo animale ti è stato trasferito da qualcun altro e non può essere rimosso unendolo. Tieni invece questo.",
        "These animals have changed in the meantime. Compare them again":
            "Nel frattempo questi animali sono cambiati. Confrontali di nuovo.",
        "Failed to compare animals":
            "Impossibile confrontare gli animali.",
        "These animals are recorded as parent and offspring, so they cannot be merged":
            "Questi animali sono registrati come genitore e figlio, quindi non si possono unire.",
        "This animal has a pending transfer request. Withdraw it before deleting":
            "Questo animale ha una richiesta di trasferimento in attesa. Ritirala prima di eliminarlo.",
        "You received this animal from someone else, so you cannot delete it. You can return it, pass it on or archive it":
            "Hai ricevuto questo animale da qualcun altro, quindi non puoi eliminarlo. Puoi restituirlo, cederlo o archiviarlo.",
        "Transfer type is invalid":
            "Il tipo di trasferimento non è valido.",
        "This animal has changed owner in the meantime":
            "Nel frattempo questo animale ha cambiato proprietario.",
        "Animal not found or you did not make its profile":
            "Animale non trovato, o non hai creato tu il suo profilo.",
        "The current owner no longer has an account":
            "Il proprietario attuale non ha più un account.",
        "The person you got this animal from no longer has an account":
            "La persona da cui hai avuto questo animale non ha più un account.",
        "You are not authorized to send a reminder for this transfer":
            "Non puoi inviare un promemoria per questo trasferimento.",
        "You can send one reminder per day":
            "Puoi inviare un promemoria al giorno.",
        "Invalid transfer request":
            "Richiesta di trasferimento non valida.",
        "Internal server error while handling the transfer":
            "Errore interno del server durante il trasferimento.",
        "Not authorized to recall this animal":
            "Non puoi richiamare questo animale.",
        "Original owner profile not found":
            "Profilo del proprietario originale non trovato.",
        "You cannot hide animals you own. Use delete instead":
            "Non puoi nascondere gli animali che possiedi. Usa invece Elimina.",
        "You do not have view-only access to this animal":
            "Non hai accesso in sola lettura a questo animale.",
        "Social media URL too long":
            "Il link ai social è troppo lungo.",
        "Litter not found":
            "Cucciolata non trovata.",
        "Not your litter":
            "La cucciolata non è tua.",
        "Litter not found or access denied":
            "Cucciolata non trovata o accesso negato.",
        "Litter not found or does not belong to user":
            "Cucciolata non trovata o non appartiene all'utente.",
        "Litter not found or user does not own this litter":
            "Cucciolata non trovata o non è di questo utente.",
        "Maximum of 5 images per litter":
            "Massimo 5 immagini per cucciolata.",
        "Image too large (maximum 500 KB). Please pick a smaller image or crop it first":
            "Immagine troppo grande (massimo 500 KB). Scegline una più piccola o ritagliala prima.",
        "Invalid image file":
            "File immagine non valido.",
        "No image file provided":
            "Nessun file immagine fornito.",
        "Image not found":
            "Immagine non trovata.",
        "No file uploaded":
            "Nessun file caricato.",
        "File upload error":
            "Errore nel caricamento del file.",
        "Upload failed":
            "Caricamento non riuscito.",
        "Upload to storage failed":
            "Caricamento nell'archivio non riuscito.",
        "Document upload failed":
            "Caricamento del documento non riuscito.",
        "Document upload to storage failed":
            "Caricamento del documento nell'archivio non riuscito.",
        "Uploaded file exceeds 5MB limit. Please compress the image or choose a smaller file":
            "Il file supera il limite di 5 MB. Comprimi l'immagine o scegli un file più piccolo.",
        "Unsupported file type. Only PNG and JPEG images are allowed":
            "Tipo di file non supportato. Sono ammesse solo immagini PNG e JPEG.",
        "Files must be 5 MB or smaller":
            "I file possono essere al massimo di 5 MB.",
        "Could not read the uploaded file":
            "Impossibile leggere il file caricato.",
        "That file does not look like a valid image or PDF":
            "Questo file non sembra un'immagine o un PDF valido.",
        "Private file storage is not set up yet, so files cannot be attached":
            "L'archivio privato dei file non è ancora configurato, quindi non si possono allegare file.",
        "Attachment not found":
            "Allegato non trovato.",
        "The stored file could not be found":
            "Impossibile trovare il file salvato.",
        "This older attachment is not stored privately. Please re-attach it":
            "Questo vecchio allegato non è salvato in modo privato. Allegalo di nuovo.",
        "Transaction not found":
            "Transazione non trovata.",
        "Transaction not found or access denied":
            "Transazione non trovata o accesso negato.",
        "Invalid price. Must be 0 or greater":
            "Prezzo non valido. Deve essere 0 o più.",
        "Price must be a valid, non-negative number":
            "Il prezzo deve essere un numero valido, non negativo.",
        "Amount must be a positive number":
            "L'importo deve essere un numero positivo.",
        "Amount must be greater than 0":
            "L'importo deve essere maggiore di 0.",
        "Date is required":
            "La data è obbligatoria.",
        "Invalid date":
            "Data non valida.",
        "Invalid year":
            "Anno non valido.",
        "Category and description are required":
            "Categoria e descrizione sono obbligatorie.",
        "Maximum 5 images allowed per report":
            "Massimo 5 immagini per segnalazione.",
        "Bug report not found":
            "Segnalazione di errore non trovata.",
        "Feedback text is required":
            "Il testo del commento è obbligatorio.",
        "Text is required":
            "Il testo è obbligatorio.",
        "Template not found":
            "Modello non trovato.",
        "Maximum 100 collections allowed":
            "Massimo 100 raccolte.",
        "Maximum 100 general tasks allowed":
            "Massimo 100 attività generali.",
        "Maximum 10 breeding lines allowed":
            "Massimo 10 linee di allevamento.",
        "Contact not found":
            "Contatto non trovato.",
        "Contact must have at least one category":
            "Il contatto deve avere almeno una categoria.",
        "At least one name (personal or breeder) is required":
            "Serve almeno un nome (personale o dell'allevamento).",
        "Enclosure not found":
            "Alloggio non trovato.",
        "Enclosure name is required":
            "Il nome dell'alloggio è obbligatorio.",
        "Task not found in this enclosure":
            "Attività non trovata in questo alloggio.",
        "No enclosure is assigned to this animal":
            "Nessun alloggio è assegnato a questo animale.",
        "Assigned enclosure not found":
            "Alloggio assegnato non trovato.",
        "Name and type are required":
            "Nome e tipo sono obbligatori.",
        "A room must have a parent building":
            "Una stanza deve appartenere a un edificio.",
        "Location not found":
            "Posizione non trovata.",
        "Please fill in all required fields":
            "Compila tutti i campi obbligatori.",
        "Please agree to all policy acknowledgements":
            "Accetta tutte le conferme sulle regole.",
        "Favorite not found":
            "Preferito non trovato.",
        "Cannot favorite yourself":
            "Non puoi aggiungere te stesso ai preferiti.",
        "That dose is no longer pending":
            "Questa dose non è più in attesa.",
        "Cannot send message to yourself":
            "Non puoi inviare messaggi a te stesso.",
        "You have disabled messages. Enable messages to send them":
            "Hai disattivato i messaggi. Attivali per inviarne.",
        "This user has disabled messages":
            "Questo utente ha disattivato i messaggi.",
        "Cannot send message to this user":
            "Impossibile inviare un messaggio a questo utente.",
        "Message text or at least one image is required":
            "Serve un testo o almeno un'immagine.",
        "Message not found":
            "Messaggio non trovato.",
        "Cannot block yourself":
            "Non puoi bloccare te stesso.",
        "Public profile not found":
            "Profilo pubblico non trovato.",
        "Notification not found":
            "Notifica non trovata.",
        "Notification already processed":
            "Notifica già gestita.",
        "Provide a breeder/user and/or an animal to search for":
            "Indica un allevatore/utente e/o un animale da cercare.",
        "Creator not found":
            "Creatore non trovato.",
        "Breeder not found":
            "Allevatore non trovato.",
        "You cannot rate yourself":
            "Non puoi valutare te stesso.",
        "Score must be between 1 and 5":
            "Il punteggio deve essere tra 1 e 5.",
        "User to be reported not found":
            "Utente da segnalare non trovato.",
        "Reported user not found":
            "Utente segnalato non trovato.",
        "Animal to be reported not found":
            "Animale da segnalare non trovato.",
        "Not authorized to report this message":
            "Non puoi segnalare questo messaggio.",
        "reason is required":
            "Il motivo è obbligatorio.",
        "Invalid SimpleBreed profile URL or username":
            "Indirizzo o nome utente del profilo SimpleBreed non valido.",
        "Could not parse the SimpleBreed profile page":
            "Impossibile leggere la pagina del profilo SimpleBreed.",
        "No animals found on this SimpleBreed profile. The account may be private or empty":
            "Nessun animale trovato in questo profilo SimpleBreed. L'account potrebbe essere privato o vuoto.",
        "No file uploaded. Attach a .json or .zip file as multipart field \"file\"":
            "Nessun file caricato. Allega un file .json o .zip.",
        "Unsupported file type. Upload a .json, .zip, or .xlsx file":
            "Tipo di file non supportato. Carica un file .json, .zip o .xlsx.",
        "Top-level JSON must be an object with section keys (animals, litters, etc.)":
            "Il file JSON deve contenere sezioni (animals, litters, ecc.).",
        "No files uploaded. Attach animals and/or breedingrecords CSV files":
            "Nessun file caricato. Allega file CSV degli animali e/o dei registri di riproduzione.",
        "No files uploaded. Attach animals and/or breedingpairs CSV files":
            "Nessun file caricato. Allega file CSV degli animali e/o delle coppie.",
        "species is required when importing animals":
            "La specie è obbligatoria quando importi animali.",
        "Export failed":
            "Esportazione non riuscita.",
        "Template export failed":
            "Esportazione del modello non riuscita.",
        "Supply item not found":
            "Scorta non trovata.",
        "Choose a litter or an animal to use this supply for":
            "Scegli una cucciolata o un animale per cui usare questa scorta.",
        "Usage entry not found":
            "Uso non trovato.",
        "The share must be a whole number from 1 to 100":
            "La quota deve essere un numero intero da 1 a 100.",
        "To give the whole animal away, use a transfer":
            "Per cedere l'animale intero usa un trasferimento.",
        "This person does not have such a large share":
            "Questa persona non ha una quota così grande.",
        "This contract is not valid":
            "Questo contratto non è valido.",
        "Choose only one agreement about breeding":
            "Scegli un solo accordo sulla riproduzione.",
        "Your own text is too long":
            "Il tuo testo è troppo lungo.",
        "Tick at least one agreement or write your own text":
            "Spunta almeno un accordo o scrivi un tuo testo.",
        "Contract not found":
            "Contratto non trovato.",
        "Give the template a name":
            "Dai un nome al modello.",
        "You can save up to 50 templates. Delete some first":
            "Puoi salvare fino a 50 modelli. Eliminane prima qualcuno.",
        "A contract goes with this animal. Read it first; then you can agree. Do you not see the contract? Update the app":
            "Con questo animale c'è un contratto. Leggilo prima; poi puoi accettare. Non vedi il contratto? Aggiorna l'app.",
        "The other owners have to agree first":
            "Prima devono accettare gli altri proprietari.",
        "The shares of this animal have changed in the meantime":
            "Nel frattempo le quote di questo animale sono cambiate.",
        "This animal is shared with someone else. Stop sharing it first":
            "Questo animale è condiviso con qualcun altro. Interrompi prima la condivisione.",
        "This animal is shared with someone else. Stop sharing it first, or keep this one instead":
            "Questo animale è condiviso con qualcun altro. Interrompi prima la condivisione, oppure tieni invece questo.",
        "This animal is not shared any more":
            "Questo animale non è più condiviso.",
        "Fill in a valid amount and date":
            "Inserisci un importo e una data validi.",
        "There is nothing left to settle with this person":
            "Con questa persona non c'è più niente da saldare.",
        "Something went wrong. Please try again":
            "Qualcosa è andato storto. Riprova.",
        "This animal already has a pending transfer request":
            "Questo animale ha già una richiesta di trasferimento in attesa.",
        "Transfer not found":
            "Trasferimento non trovato.",
        "You are not authorized to accept this transfer":
            "Non puoi accettare questo trasferimento.",
        "You are not authorized to decline this transfer":
            "Non puoi rifiutare questo trasferimento.",
        "You are not authorized to withdraw this transfer":
            "Non puoi ritirare questo trasferimento.",
        "Transfer has already been responded to":
            "A questo trasferimento è già stato risposto.",
        "Only pending transfers can be withdrawn":
            "Si possono ritirare solo i trasferimenti in attesa.",
        "This animal has no original breeder/owner to return to":
            "Questo animale non ha un allevatore/proprietario originale a cui restituirlo.",
        "At least one animal must be provided":
            "Serve almeno un animale.",
        "Recipient user not found":
            "Destinatario non trovato.",
        "Sender cannot be the same as recipient":
            "Mittente e destinatario non possono essere la stessa persona.",
        "No pending transfers found in this batch":
            "Nessun trasferimento in attesa in questo gruppo.",
        "At least one species is required":
            "Serve almeno una specie.",
        "Waitlist entry not found":
            "Voce della lista d'attesa non trovata.",
        "Push notifications are not configured on this server":
            "Le notifiche push non sono configurate su questo server.",
        "Enter a name and a date for the show":
            "Inserisci un nome e una data per l'esposizione.",
        "The end date cannot be before the start date":
            "La data di fine non può essere prima di quella di inizio.",
        "A show can last 31 days at most":
            "Un'esposizione può durare al massimo 31 giorni.",
        "The entry deadline cannot be after the show":
            "La scadenza delle iscrizioni non può essere dopo l'esposizione.",
        "Show not found":
            "Esposizione non trovata.",
        "Something went wrong while saving or loading the show":
            "Qualcosa è andato storto nel salvare o caricare l'esposizione.",
        "Show deleted":
            "Esposizione eliminata.",
        "Breeding line not found":
            "Linea di allevamento non trovata.",
        "The list could not be loaded":
            "Impossibile caricare l’elenco.",
        "Choose a reason and at least one animal":
            "Scegli un motivo e almeno un animale.",
        "The reason could not be saved":
            "Impossibile salvare il motivo.",
        "The breeding line report could not be made":
            "Impossibile creare il rapporto sulla linea.",
        "Choose a male and a female":
            "Scegli un maschio e una femmina.",
        "You can only use animals from your own records":
            "Puoi usare solo animali dei tuoi registri.",
        "Both animals must be the same species":
            "Entrambi gli animali devono essere della stessa specie.",
        "You already saved this pair":
            "Hai già salvato questa coppia.",
        "You can save up to 200 trial pairs. Delete some first":
            "Puoi salvare fino a 200 coppie di prova. Eliminane prima qualcuna.",
        "Something went wrong with the trial pairs":
            "Qualcosa è andato storto con le coppie di prova.",
        "Trial pair not found":
            "Coppia di prova non trovata.",
        "Trial pair deleted":
            "Coppia di prova eliminata.",
        "Too many or invalid pairs":
            "Troppe coppie o coppie non valide.",
        "This account is going to be deleted. Sign in again if you want to keep it":
            "Questo account verrà eliminato. Accedi di nuovo se vuoi tenerlo.",
        "Failed to delete account":
            "Impossibile eliminare l'account.",
        "Network Error":
            "Errore di rete.",
    },
    // Same order as SERVER_PATTERNS in i18n/serverPatterns.js
    serverPatterns: [
        "“{1}” è stato unito a “{2}”.",
        "Per l'animale {1} c'è già una richiesta di trasferimento in attesa.",
        "{1} non si può convertire in {2}, l'unità della tua scorta. Scegli unità compatibili.",
        "Il nome di questa raccolta è troppo lungo: {1}",
        "Impossibile leggere il file: {1}",
        "Impossibile leggere il file CSV: {1}",
        "{1} ha già valori per gestazione e svezzamento.",
        "Questa dose è già stata rimandata {1} volte.",
        "Aspetta ancora {1} secondi prima di inviare di nuovo il codice.",
        "La specie “{1}” esiste già.",
        "Puoi avere al massimo {1} campi personalizzati.",
        "Il titolo “{1}” è troppo lungo (massimo 100 caratteri).",
        "Il testo di “{1}” è troppo lungo (massimo 2000 caratteri).",
        "Uno dei testi del tuo profilo è troppo lungo (massimo 2000 caratteri).",
        "Un animale con questo stato non si può assegnare a un alloggio.",
        "La richiesta non è riuscita (codice {1}).",
    ],
    serverFault: "Qualcosa è andato storto sul server. Riprova più tardi.",
    // Explanations of genes (see geneText.js); names of varieties and morphs stay English
    genes: {
        "Multiple alleles controlling base color with complex dominance. e.g. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)":
            "Più alleli che controllano il colore di base, con dominanza complessa. es. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)",
        "Recessive. Turns black pigment brown. e.g. Chocolate (b/b), Cinnamon (b/b + Agouti)":
            "Recessivo. Rende marrone il pigmento nero. es. Chocolate (b/b), Cinnamon (b/b + Agouti)",
        "Recessive. Dilutes pigment. e.g. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)":
            "Recessivo. Diluisce il pigmento. es. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)",
        "Recessive. Dilutes pigment. e.g. Blue (d/d on black), Blue Agouti (d/d on agouti)":
            "Recessivo. Diluisce il pigmento. es. Blue (d/d su black), Blue Agouti (d/d su agouti)",
        "Recessive. Controls pigment expression. e.g. Recessive Red (e/e)":
            "Recessivo. Controlla l'espressione del pigmento. es. Recessive Red (e/e)",
        "Recessive. Dilutes black pigment to a blue-grey (leaden) colour, independent of the D locus.":
            "Recessivo. Diluisce il pigmento nero in un colore grigio-blu (leaden), indipendente dal locus D.",
        "Recessive. Dilutes pigment with pink eyes. e.g. Dove (p/p on black), Argente (p/p on agouti)":
            "Recessivo. Diluisce il pigmento, con occhi rosa. es. Dove (p/p su black), Argente (p/p su agouti)",
        "Recessive. White spotting patterns. e.g. Pied (s/s), Hereford (s/s+), Dutch (s/s+). The + represents polygenic modifiers that affect spotting pattern specifics.":
            "Recessivo. Disegni a macchie bianche. es. Pied (s/s), Hereford (s/s+), Dutch (s/s+). Il + indica modificatori poligenici che influiscono sui dettagli del disegno.",
        "Recessive. White belt of spotting across the back, often joining the belly spot to circle the body. e.g. Belted (bt/bt). Separate gene from Pied (S locus) • Adamts20, chr15. Het Bt/bt is usually solid, occasionally a belly spot.":
            "Recessivo. Fascia bianca sul dorso, che spesso si unisce alla macchia del ventre e circonda il corpo. es. Belted (bt/bt). Gene separato da Pied (locus S) • Adamts20, chr15. L'eterozigote Bt/bt è di solito a tinta unita, a volte con una macchia sul ventre.",
        "Dominant darkening modifier. Contributes to Sable when combined with Tan (at/-)":
            "Modificatore dominante che scurisce. Contribuisce al Sable in combinazione con Tan (at/-)",
        "Dominant. White spotting patterns. e.g. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)":
            "Dominante. Disegni a macchie bianche. es. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)",
        "Dominant. White facial/body patches. e.g. Splashed (Spl/-). Tricolor = Splashed + Pied":
            "Dominante. Macchie bianche su muso e corpo. es. Splashed (Spl/-). Tricolor = Splashed + Pied",
        "Recessive. Intermingled white hairs. e.g. Roan (rn/rn - evenly intermingled white hairs), Merle (rn/rn - intermingled white hairs + solid patches of original color)":
            "Recessivo. Peli bianchi mescolati. es. Roan (rn/rn - peli bianchi mescolati in modo uniforme), Merle (rn/rn - peli bianchi mescolati + zone piene del colore originale)",
        "Recessive. Silvering/ticking on coat. e.g. Pearl, Silvered. Not to be confused with the separate \"Silver\" phenotype (a/a d/d p/p).":
            "Recessivo. Argentatura del mantello. es. Pearl, Silvered. Da non confondere con il fenotipo separato “Silver” (a/a d/d p/p).",
        "Sex-linked brindle • X-linked dominant gene. Females (Mobr/mobr) express brindling due to mosaic X-inactivation; Mobr/Mobr does not occur (always lethal). Males (Mobr/Y) also express it with copper deficiency but only survive ~2 weeks, so they can never sire offspring.":
            "Brindle legato al sesso • gene dominante sul cromosoma X. Le femmine (Mobr/mobr) mostrano il brindle per l'inattivazione a mosaico della X; Mobr/Mobr non esiste (sempre letale). Anche i maschi (Mobr/Y) lo mostrano, con carenza di rame, ma vivono solo circa 2 settimane e quindi non possono mai avere prole.",
        "Controls base coat length. Go/Go (wildtype) is shorthaired; go is the recessive longhair mutation. e.g. Shorthair (Go/-), Longhair (go/go)":
            "Controlla la lunghezza di base del mantello. Go/Go (tipo selvatico) è a pelo corto; go è la mutazione recessiva a pelo lungo. es. Shorthair (Go/-), Longhair (go/go)",
        "Dominant. Curly coat. e.g. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)":
            "Dominante. Mantello riccio. es. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)",
        "High-sheen silky coat. Satin is recessive; only sa/sa shows the satin phenotype.":
            "Mantello setoso molto lucido. Satin è recessivo; solo sa/sa mostra il fenotipo satin.",
        "Whorls/rosettes in coat. Also called Abyssinian. Recessive; rst/rst shows rosette phenotype.":
            "Vortici/rosette nel mantello. Detto anche Abyssinian. Recessivo; rst/rst mostra il fenotipo rosette.",
        "Recessive. Short fuzzy coat (fz/fz). Combined with other coat genes (e.g. Satin, Astrex) it creates unique textures.":
            "Recessivo. Mantello corto e crespo (fz/fz). Insieme ad altri geni del mantello (es. Satin, Astrex) crea tessiture uniche.",
        "Causes hairlessness. Dominant gene; Nu/- removes all coat expression, overriding other coat genes.":
            "Causa assenza di pelo. Gene dominante; Nu/- elimina ogni espressione del mantello e prevale sugli altri geni del mantello.",
        "Incomplete genotype (a/-). Actual genotype could be a/a or a/ae.":
            "Genotipo incompleto (a/-). Il genotipo reale può essere a/a o a/ae.",
        "Pied (with modifiers)":
            "Pied (con modificatori)",
        "Likely off-white to white.":
            "Probabilmente da bianco sporco a bianco.",
        "Likely off-white to white, depending on modifiers.":
            "Probabilmente da bianco sporco a bianco, a seconda dei modificatori.",
        "Likely creamish to white, depending on modifiers.":
            "Probabilmente da crema a bianco, a seconda dei modificatori.",
        "Select A-locus (use a/a for self) for full phenotype calculation":
            "Seleziona il locus A (usa a/a per la tinta unita) per calcolare il fenotipo completo",
        "This gene combination does not affect phenotype":
            "Questa combinazione di geni non influisce sul fenotipo",
        "s+ indicates polygenic modifiers affecting the spotting pattern (e.g., Hereford, Dutch).":
            "s+ indica modificatori poligenici che influiscono sul disegno (es. Hereford, Dutch).",
        "Possibly lethal depending on line":
            "Forse letale, a seconda della linea",
        "Leaden looks like Blue; tan belly can stay richer.":
            "Leaden somiglia a Blue; il ventre tan può restare più intenso.",
        "Leaden might mask recessive red.":
            "Leaden può nascondere il recessive red.",
        "Ay, Avy and e/e can look identical so which are present can only be determined by genotype.":
            "Ay, Avy ed e/e possono sembrare identici, quindi solo il genotipo può dire quali sono presenti.",
        "Often called sable in the hobby.":
            "Nell'hobby spesso detto sable.",
        "Often called Brindle Sable in the hobby.":
            "Nell'hobby spesso detto Brindle Sable.",
        "Belly may appear tan, cream or fox due to Aw.":
            "Il ventre può apparire tan, crema o fox per effetto di Aw.",
        "Recessive. pi/pi = Piebald.":
            "Recessivo. pi/pi = Piebald.",
        "Recessive. cl/cl = Clown. Cl + Cry combo = \"Crypton\"; Cl + Mig combo = \"Mixer\".":
            "Recessivo. cl/cl = Clown. Combo Cl + Cry = “Crypton”; combo Cl + Mig = “Mixer”.",
        "Recessive. gs/gs = Genetic Stripe.":
            "Recessivo. gs/gs = Genetic Stripe.",
        "Recessive. ax/ax = Axanthic. Real-world Axanthic has several distinct lines (VPI, TSK, Joppa, etc.); simplified here as one locus.":
            "Recessivo. ax/ax = Axanthic. In realtà esistono diverse linee distinte di Axanthic (VPI, TSK, Joppa, ecc.); qui semplificate in un solo locus.",
        "Recessive. hy/hy = Hypomelanistic (\"Hypo\"/\"Ghost\").":
            "Recessivo. hy/hy = Hypomelanistic (“Hypo”/“Ghost”).",
        "Recessive. cml/cml = Caramel.":
            "Recessivo. cml/cml = Caramel.",
        "Recessive. dg/dg = Desert Ghost.":
            "Recessivo. dg/dg = Desert Ghost.",
        "Recessive. sun/sun = Sunset.":
            "Recessivo. sun/sun = Sunset.",
        "Recessive. rax/rax = Red Axanthic. A distinct, non-complementary line from standard Axanthic.":
            "Recessivo. rax/rax = Red Axanthic. Una linea distinta, non complementare all'Axanthic normale.",
        "Recessive. tof/tof = Toffee.":
            "Recessivo. tof/tof = Toffee.",
        "Recessive. lav/lav = Lavender Albino. A distinct, non-complementary line from Albino/Candy.":
            "Recessivo. lav/lav = Lavender Albino. Una linea distinta, non complementare ad Albino/Candy.",
        "Recessive. ult/ult = Ultramel. A distinct hypo/albino-adjacent line.":
            "Recessivo. ult/ult = Ultramel. Una linea distinta, vicina a hypo/albino.",
        "Recessive. leo/leo = Leopard.":
            "Recessivo. leo/leo = Leopard.",
        "Recessive. cry/cry = Cryptic (striped neck, missing eye stripes). Cry + Cl combo = \"Crypton\".":
            "Recessivo. cry/cry = Cryptic (collo striato, strisce oculari assenti). Combo Cry + Cl = “Crypton”.",
        "Recessive. mig/mig = Migraine, a distinct line from Cryptic. Mig + Cl combo = \"Mixer\".":
            "Recessivo. mig/mig = Migraine, una linea distinta da Cryptic. Combo Mig + Cl = “Mixer”.",
        "Recessive. vnt/vnt = Vanta (reduced pattern, darker appearance). Resembles Zebra but is genetically distinct.":
            "Recessivo. vnt/vnt = Vanta (disegno ridotto, aspetto più scuro). Somiglia a Zebra ma è geneticamente distinto.",
        "Recessive. zbr/zbr = Zebra (reduced pattern, darker appearance). Distinct from Vanta.":
            "Recessivo. zbr/zbr = Zebra (disegno ridotto, aspetto più scuro). Distinto da Vanta.",
        "Recessive. shr/shr = Sahara (a bright morph that gets better looking/brighter with age). Similar to Desert Ghost but kept as its own locus.":
            "Recessivo. shr/shr = Sahara (un morph brillante che con l'età diventa più bello e luminoso). Simile a Desert Ghost ma tenuto come locus a sé.",
        "Recessive. rbw/rbw = Rainbow (\"a type of albino\" with orange/purple tones). Modeled as its own standalone locus, separate from Albino/Candy.":
            "Recessivo. rbw/rbw = Rainbow (“un tipo di albino” con toni arancio/viola). Trattato come locus a sé, separato da Albino/Candy.",
        "Recessive. pnt/pnt = Paint (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recessivo. pnt/pnt = Paint (morph scuro, forte striatura dorsale, “alien heads” pixelate, blushing intenso).",
        "Recessive. snt/snt = Sentinel (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recessivo. snt/snt = Sentinel (morph scuro, forte striatura dorsale, “alien heads” pixelate, blushing intenso).",
        "Recessive. spd/spd = Speckled (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recessivo. spd/spd = Speckled (morph scuro, forte striatura dorsale, “alien heads” pixelate, blushing intenso).",
        "Incomplete Dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.":
            "Dominante incompleto. Pas/pas = Pastel, Pas/Pas = Super Pastel.",
        "Incomplete Dominant. En/en = Enchi, En/En = Super Enchi. En + Jol combo = \"Enchi Jolt\".":
            "Dominante incompleto. En/en = Enchi, En/En = Super Enchi. Combo En + Jol = “Enchi Jolt”.",
        "Incomplete Dominant. Fi/fi = Fire, Fi/Fi = Black Fire.":
            "Dominante incompleto. Fi/fi = Fire, Fi/Fi = Black Fire.",
        "Incomplete Dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab combo = \"Saar Sable\"; Bon + Cho combo = \"Bongo Saar\".":
            "Dominante incompleto. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Combo Cho + Sab = “Saar Sable”; combo Bon + Cho = “Bongo Saar”.",
        "Incomplete Dominant. Van/van = Vanilla, Van/Van = Super Vanilla.":
            "Dominante incompleto. Van/van = Vanilla, Van/Van = Super Vanilla.",
        "Incomplete Dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk combo = \"Puma\".":
            "Dominante incompleto. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Combo Yb + Spk = “Puma”.",
        "Incomplete Dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — visually similar to Yellow Belly but genetically distinct. Grv + Yb combo = \"Highway\".":
            "Dominante incompleto. Grv/grv = Gravel, Grv/Grv = Super Gravel — simile a Yellow Belly ma geneticamente distinto. Combo Grv + Yb = “Highway”.",
        "Incomplete Dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus combo = \"The Diamond\".":
            "Dominante incompleto. Spc/spc = Special, Spc/Spc = Super Special. Combo Spc + Rus = “The Diamond”.",
        "Incomplete Dominant. Ob/ob = Orange Belly (intense flaming/blushing, related to Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd combo = \"Ob Redhead\".":
            "Dominante incompleto. Ob/ob = Orange Belly (flaming/blushing intenso, legato a Yellow Belly), Ob/Ob = Super Orange Belly. Combo Ob + Rhd = “Ob Redhead”.",
        "Incomplete Dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha combo = \"Opal Diamond\"; Rus + Hon combo = \"Cassandra\".":
            "Dominante incompleto. Rus/rus = Russo, Rus/Rus = Super Russo. Combo Rus + Pha = “Opal Diamond”; combo Rus + Hon = “Cassandra”.",
        "Incomplete Dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb combo = \"Super Stripe\".":
            "Dominante incompleto. Spe/spe = Specter, Spe/Spe = Super Specter. Combo Spe + Yb = “Super Stripe”.",
        "Incomplete Dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj combo = \"Mystic Potion\".":
            "Dominante incompleto. Mys/mys = Mystic, Mys/Mys = Super Mystic. Combo Mys + Moj = “Mystic Potion”.",
        "Incomplete Dominant. Chn/chn = Chino, Chn/Chn = Super Chino (described as looking like a brighter Phantom).":
            "Dominante incompleto. Chn/chn = Chino, Chn/Chn = Super Chino (descritto come un Phantom più luminoso).",
        "Incomplete Dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus combo = \"Cassandra\"; Hon + Pha combo = \"Leche\"; Hon + Moj combo = \"Mohoney\".":
            "Dominante incompleto. Hon/hon = Honey, Hon/Hon = Super Honey. Combo Hon + Rus = “Cassandra”; combo Hon + Pha = “Leche”; combo Hon + Moj = “Mohoney”.",
        "Incomplete Dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tends to dominate the look of most other morphs it's combined with.":
            "Dominante incompleto. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tende a dominare l'aspetto della maggior parte dei morph con cui è combinato.",
        "Incomplete Dominant. Sch/sch = Scaleless Head (missing scales between the eyes, divided anal scale, reduced pattern); Sch/Sch = Scaleless (full-body scaleless).":
            "Dominante incompleto. Sch/sch = Scaleless Head (squame mancanti tra gli occhi, squama anale divisa, disegno ridotto); Sch/Sch = Scaleless (senza squame su tutto il corpo).",
        "Incomplete Dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.":
            "Dominante incompleto. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.",
        "Incomplete Dominant. Asp/asp = Asphalt (looks almost normal except extensive flaming), Asp/Asp = Super Asphalt.":
            "Dominante incompleto. Asp/asp = Asphalt (quasi normale, a parte un flaming esteso), Asp/Asp = Super Asphalt.",
        "Incomplete Dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor combo = \"Jolt Lori\"; Jol + Raz combo = \"Jolt Razor\"; En + Jol combo = \"Enchi Jolt\".":
            "Dominante incompleto. Jol/jol = Jolt, Jol/Jol = Super Jolt. Combo Jol + Lor = “Jolt Lori”; combo Jol + Raz = “Jolt Razor”; combo En + Jol = “Enchi Jolt”.",
        "Incomplete Dominant. Lor/lor = Lori (genetic black back, increased pigmentation, darker look), Lor/Lor = Super Lori. Lor + Raz combo = \"Lori Razor\".":
            "Dominante incompleto. Lor/lor = Lori (dorso nero genetico, più pigmento, aspetto più scuro), Lor/Lor = Super Lori. Combo Lor + Raz = “Lori Razor”.",
        "Incomplete Dominant. Raz/raz = Razor (high contrast, black background, gold/rust patterning), Raz/Raz = Super Razor.":
            "Dominante incompleto. Raz/raz = Razor (contrasto alto, sfondo nero, disegno oro/ruggine), Raz/Raz = Super Razor.",
        "Incomplete Dominant. Bon/bon = Bongo (black back, slightly darker overall color, reduced alien heads), Bon/Bon = Super Bongo. Bon + Cho combo = \"Bongo Saar\".":
            "Dominante incompleto. Bon/bon = Bongo (dorso nero, colore generale un po' più scuro, “alien heads” ridotte), Bon/Bon = Super Bongo. Combo Bon + Cho = “Bongo Saar”.",
        "Incomplete Dominant. Huf/huf = Huffman (genetic black back, increased pigmentation, overall darker look), Huf/Huf = Super Huffman. Huf + Jol combo = \"Huffman Jolt\"; Huf + Lor combo = \"Huffman Lori\".":
            "Dominante incompleto. Huf/huf = Huffman (dorso nero genetico, più pigmento, aspetto generale più scuro), Huf/Huf = Super Huffman. Combo Huf + Jol = “Huffman Jolt”; combo Huf + Lor = “Huffman Lori”.",
        "Incomplete Dominant. Cyp/cyp = Cypress (orange, chocolate brown tones, completely striped back), Cyp/Cyp = Super Cypress. Cyp + Cho combo = \"Cypress Saar\"; Cyp + Bh combo = \"Black Head Cypress\"; Cyp + Wke combo = \"Cypress Wookie\".":
            "Dominante incompleto. Cyp/cyp = Cypress (toni arancio e marrone cioccolato, dorso completamente striato), Cyp/Cyp = Super Cypress. Combo Cyp + Cho = “Cypress Saar”; combo Cyp + Bh = “Black Head Cypress”; combo Cyp + Wke = “Cypress Wookie”.",
        "Incomplete Dominant. Gra/gra = Granite (orange behind the head, striped neck, dots behind the head), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas combo = \"Soul Reaper\".":
            "Dominante incompleto. Gra/gra = Granite (arancio dietro la testa, collo striato, puntini dietro la testa), Gra/Gra = Super Granite. Combo Gra + Wom + Les + Nov + Pas = “Soul Reaper”.",
        "Incomplete Dominant. Jav/jav = Java (darker, more pigmented animals with a busy pattern), Jav/Jav = Super Java.":
            "Dominante incompleto. Jav/jav = Java (animali più scuri e pigmentati, con disegno fitto), Jav/Jav = Super Java.",
        "Incomplete Dominant. Bld/bld = Blade (significantly reduced pattern, no impact on overall color), Bld/Bld = Super Blade.":
            "Dominante incompleto. Bld/bld = Blade (disegno molto ridotto, nessun effetto sul colore generale), Bld/Bld = Super Blade.",
        "Dominant, with a distinct Super form. Cal/cal = Calico (genetic black back, white speckling especially combined with Pastel), Cal/Cal = Super Calico.":
            "Dominante, con una forma Super distinta. Cal/cal = Calico (dorso nero genetico, puntini bianchi soprattutto con Pastel), Cal/Cal = Super Calico.",
        "Dominant, with a distinct Super form. Dst/dst = Desert, Dst/Dst = Super Desert. Genetically distinct from Desert Ghost despite the similar name.":
            "Dominante, con una forma Super distinta. Dst/dst = Desert, Dst/Dst = Super Desert. Geneticamente distinto da Desert Ghost nonostante il nome simile.",
        "Incomplete Dominant. Dsc/dsc = Disco (subtle Fire-like appearance, less bright than Fire), Dsc/Dsc = Super Disco.":
            "Dominante incompleto. Dsc/dsc = Disco (aspetto leggermente simile a Fire, meno luminoso), Dsc/Dsc = Super Disco.",
        "Incomplete Dominant. Bh/bh = Black Head (dark appearance; reduces the neurological \"wobble\" in severe Spider-complex combinations), Bh/Bh = Super Black Head.":
            "Dominante incompleto. Bh/bh = Black Head (aspetto scuro; riduce il “wobble” neurologico nelle combinazioni gravi del complesso Spider), Bh/Bh = Super Black Head.",
        "Incomplete Dominant. Spk/spk = Spark (near-indistinguishable from Yellow Belly but with more flames and a yellow checkerboard belly pattern), Spk/Spk = Super Spark. Spk + Yb combo = \"Puma\".":
            "Dominante incompleto. Spk/spk = Spark (quasi indistinguibile da Yellow Belly, ma con più fiamme e un disegno a scacchi giallo sul ventre), Spk/Spk = Super Spark. Combo Spk + Yb = “Puma”.",
        "Incomplete Dominant. Jag/jag = Jaguar (bright golden tone, reduced pattern), Jag/Jag = Super Jaguar.":
            "Dominante incompleto. Jag/jag = Jaguar (tono dorato brillante, disegno ridotto), Jag/Jag = Super Jaguar.",
        "Dominant, with a distinct Super form (\"Kalabash Reduction Gene\"). Krg/krg = Krg, Krg/Krg = Super Krg.":
            "Dominante, con una forma Super distinta (“Kalabash Reduction Gene”). Krg/krg = Krg, Krg/Krg = Super Krg.",
        "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.":
            "Dominante. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.",
        "Incomplete Dominant. Dot/dot = Dot (typical Granite-like appearance), Dot/Dot = Super Dot.":
            "Dominante incompleto. Dot/dot = Dot (tipico aspetto simile a Granite), Dot/Dot = Super Dot.",
        "Dominant, with a distinct Super form. Web/web = Web (golden color, reduced pattern), Web/Web = Super Web.":
            "Dominante, con una forma Super distinta. Web/web = Web (colore dorato, disegno ridotto), Web/Web = Super Web.",
        "Dominant, with a distinct Super form. Acd/acd = Acid (a granite-like morph), Acd/Acd = Super Acid.":
            "Dominante, con una forma Super distinta. Acd/acd = Acid (un morph simile a Granite), Acd/Acd = Super Acid.",
        "Incomplete Dominant. Bng/bng = Bang (brighter orange, Orange-Dream-like appearance), Bng/Bng = Super Bang.":
            "Dominante incompleto. Bng/bng = Bang (arancio più brillante, aspetto simile a Orange Dream), Bng/Bng = Super Bang.",
        "Dominant, with a distinct Super form. Caf/caf = Cafe (darker animal, white flames, high contrast), Caf/Caf = Super Cafe.":
            "Dominante, con una forma Super distinta. Caf/caf = Cafe (animale più scuro, fiamme bianche, contrasto alto), Caf/Caf = Super Cafe.",
        "Incomplete Dominant. Gob/gob = Gobi (reduced, bright morph), Gob/Gob = Super Gobi.":
            "Dominante incompleto. Gob/gob = Gobi (morph brillante con disegno ridotto), Gob/Gob = Super Gobi.",
        "Incomplete Dominant. Grm/grm = Grim (Granite-like, orange behind the head, striped neck, dots behind the head), Grm/Grm = Super Grim (aka \"Grim Reaper\").":
            "Dominante incompleto. Grm/grm = Grim (simile a Granite, arancio dietro la testa, collo striato, puntini dietro la testa), Grm/Grm = Super Grim (detto anche “Grim Reaper”).",
        "Incomplete Dominant. Jed/jed = Jedi (striped appearance, more reduced, excessive flames), Jed/Jed = Super Jedi.":
            "Dominante incompleto. Jed/jed = Jedi (aspetto striato, disegno più ridotto, molte fiamme), Jed/Jed = Super Jedi.",
        "Dominant, with a distinct Super form. Nov/nov = Nova (darker morph, reduced alien heads, white speckles in the flames), Nov/Nov = Super Nova.":
            "Dominante, con una forma Super distinta. Nov/nov = Nova (morph più scuro, “alien heads” ridotte, puntini bianchi nelle fiamme), Nov/Nov = Super Nova.",
        "Dominant. Bad/bad = Black Adder (genetic black back), Bad/Bad = Super Black Adder.":
            "Dominante. Bad/bad = Black Adder (dorso nero genetico), Bad/Bad = Super Black Adder.",
        "Dominant. Bgo/bgo = Bingo (Y-shaped marking behind the head, significant tail/neck stripe, irregular body patterning), Bgo/Bgo = Super Bingo.":
            "Dominante. Bgo/bgo = Bingo (segno a Y dietro la testa, striscia marcata su coda e collo, disegno del corpo irregolare), Bgo/Bgo = Super Bingo.",
        "Dominant. Blz/blz = Blaze (a highlighter gene that makes most combos brighter), Blz/Blz = Super Blaze.":
            "Dominante. Blz/blz = Blaze (un gene che schiarisce la maggior parte delle combo), Blz/Blz = Super Blaze.",
        "Incomplete Dominant. Blt/blt = Blitz (broken-up alien heads that swirl around like a hurricane), Blt/Blt = Super Blitz.":
            "Dominante incompleto. Blt/blt = Blitz (“alien heads” spezzate che girano a vortice come un uragano), Blt/Blt = Super Blitz.",
        "Incomplete Dominant. Crm/crm = Creme (significantly reduced appearance, clean sides, striped back), Crm/Crm = Super Creme.":
            "Dominante incompleto. Crm/crm = Creme (disegno molto ridotto, fianchi puliti, dorso striato), Crm/Crm = Super Creme.",
        "Incomplete Dominant. Gnx/gnx = Genex (a highlighter gene mostly used in piebald combinations), Gnx/Gnx = Super Genex.":
            "Dominante incompleto. Gnx/gnx = Genex (un gene che schiarisce, usato soprattutto in combinazioni piebald), Gnx/Gnx = Super Genex.",
        "Dominant, with a distinct Super form. Nya/nya = Nyala (darker appearance, intensive flaming, dorsal stripe, faded orange color at the start of the neck), Nya/Nya = Super Nyala.":
            "Dominante, con una forma Super distinta. Nya/nya = Nyala (aspetto più scuro, fiamme intense, striscia dorsale, arancio sbiadito all'inizio del collo), Nya/Nya = Super Nyala.",
        "Incomplete Dominant. Orb/orb = Orbit (granite-type morph, orange right behind the head, striped neck, dots behind the head), Orb/Orb = Super Orbit.":
            "Dominante incompleto. Orb/orb = Orbit (morph di tipo Granite, arancio subito dietro la testa, collo striato, puntini dietro la testa), Orb/Orb = Super Orbit.",
        "Incomplete Dominant. Pxl/pxl = Pixel (granite-type morph, orange right behind the head, striped neck, dots behind the head), Pxl/Pxl = Super Pixel.":
            "Dominante incompleto. Pxl/pxl = Pixel (morph di tipo Granite, arancio subito dietro la testa, collo striato, puntini dietro la testa), Pxl/Pxl = Super Pixel.",
        "Incomplete Dominant. Qke/qke = Quake (genetic black back, increased pigmentation, overall darker look), Qke/Qke = Super Quake.":
            "Dominante incompleto. Qke/qke = Quake (dorso nero genetico, più pigmento, aspetto generale più scuro), Qke/Qke = Super Quake.",
        "Incomplete Dominant. Sat/sat = Satin (black back, additional spotting, overall darker appearance), Sat/Sat = Super Satin.":
            "Dominante incompleto. Sat/sat = Satin (dorso nero, macchie in più, aspetto generale più scuro), Sat/Sat = Super Satin.",
        "Incomplete Dominant. Hur/hur = Hurricane (increased pigmentation, disturbed alien heads, swirls resembling a hurricane), Hur/Hur = Super Hurricane (aka \"Hayabusa\").":
            "Dominante incompleto. Hur/hur = Hurricane (più pigmento, “alien heads” alterate, vortici simili a un uragano), Hur/Hur = Super Hurricane (detto anche “Hayabusa”).",
        "Incomplete Dominant. Cpr/cpr = Copper (similar in appearance to Mahogany, granite-like alien heads, darker appearance), Cpr/Cpr = Super Copper.":
            "Dominante incompleto. Cpr/cpr = Copper (simile a Mahogany, “alien heads” tipo Granite, aspetto più scuro), Cpr/Cpr = Super Copper.",
        "Incomplete Dominant. Fsn/fsn = Fusion (a highlighter gene), Fsn/Fsn = Super Fusion.":
            "Dominante incompleto. Fsn/fsn = Fusion (un gene che schiarisce), Fsn/Fsn = Super Fusion.",
        "Incomplete Dominant. Ksm/ksm = Kosmos (extreme Granite-like morph, orange behind the head, striped neck, dots behind the head, extreme pigmentation in the alien heads), Ksm/Ksm = Super Kosmos.":
            "Dominante incompleto. Ksm/ksm = Kosmos (morph estremo simile a Granite, arancio dietro la testa, collo striato, puntini dietro la testa, pigmento estremo nelle “alien heads”), Ksm/Ksm = Super Kosmos.",
        "Incomplete Dominant. Rpr/rpr = Reaper (granite-type morph, orange behind the head, striped neck, dots behind the head), Rpr/Rpr = Super Reaper.":
            "Dominante incompleto. Rpr/rpr = Reaper (morph di tipo Granite, arancio dietro la testa, collo striato, puntini dietro la testa), Rpr/Rpr = Super Reaper.",
        "Dominant, with a distinct Super form. Stc/stc = Static (a granite-like morph), Stc/Stc = Super Static.":
            "Dominante, con una forma Super distinta. Stc/stc = Static (un morph simile a Granite), Stc/Stc = Super Static.",
        "Incomplete Dominant. Trj/trj = Trojan (alien heads, intense orange color), Trj/Trj = Super Trojan.":
            "Dominante incompleto. Trj/trj = Trojan (“alien heads”, colore arancio intenso), Trj/Trj = Super Trojan.",
        "Incomplete Dominant. Wke/wke = Wookie (dark appearance, reduced alien heads, smaller size, intense flaming), Wke/Wke = Super Wookie.":
            "Dominante incompleto. Wke/wke = Wookie (aspetto scuro, “alien heads” ridotte, taglia più piccola, fiamme intense), Wke/Wke = Super Wookie.",
        "Incomplete Dominant. Zwd/zwd = Zuwadi (striped neck, dots behind the head, pixilated alien heads), Zwd/Zwd = Super Zuwadi.":
            "Dominante incompleto. Zwd/zwd = Zuwadi (collo striato, puntini dietro la testa, “alien heads” pixelate), Zwd/Zwd = Super Zuwadi.",
        "Incomplete Dominant. Mar/mar = Mario (golden colour, sharp flames, white lining around flames), Mar/Mar = Super Mario.":
            "Dominante incompleto. Mar/mar = Mario (colore dorato, fiamme nette, bordo bianco attorno alle fiamme), Mar/Mar = Super Mario.",
        "Incomplete Dominant. Pch/pch = Peach (more orange appearance, reduction of the alien heads), Pch/Pch = Super Peach.":
            "Dominante incompleto. Pch/pch = Peach (aspetto più arancio, “alien heads” ridotte), Pch/Pch = Super Peach.",
        "Incomplete Dominant. Rvn/rvn = Raven (black back, additional spotting, overall darker appearance), Rvn/Rvn = Super Raven.":
            "Dominante incompleto. Rvn/rvn = Raven (dorso nero, macchie in più, aspetto generale più scuro), Rvn/Rvn = Super Raven.",
        "Dominant. Sgr/sgr = Sugar (genetic black back, white speckling on the sides especially combined with Pastel), Sgr/Sgr = Super Sugar.":
            "Dominante. Sgr/sgr = Sugar (dorso nero genetico, puntini bianchi sui fianchi soprattutto con Pastel), Sgr/Sgr = Super Sugar.",
        "Incomplete Dominant. Vdo/vdo = Vudoo (striped neck, dots behind the head, pixilated alien heads), Vdo/Vdo = Super Vudoo.":
            "Dominante incompleto. Vdo/vdo = Vudoo (collo striato, puntini dietro la testa, “alien heads” pixelate), Vdo/Vdo = Super Vudoo.",
        "Incomplete Dominant. Mos/mos = Mosaic (dorsal stripe, brighter appearance, alien heads outlined with dark black and white lined flames), Mos/Mos = Super Mosaic.":
            "Dominante incompleto. Mos/mos = Mosaic (striscia dorsale, aspetto più luminoso, “alien heads” bordate di nero scuro e fiamme con bordo bianco), Mos/Mos = Super Mosaic.",
        "Dominant, with a distinct Super form. Rgn/rgn = Red Gene (darker orange look, often pops up in Black Head combos), Rgn/Rgn = Super Red Gene.":
            "Dominante, con una forma Super distinta. Rgn/rgn = Red Gene (arancio più scuro, compare spesso nelle combo Black Head), Rgn/Rgn = Super Red Gene.",
        "Incomplete Dominant. Rhd/rhd = Redhead (high contrast, black background, gold/rust patterning, white lines around alien heads, granite-like neck pattern), Rhd/Rhd = Super Redhead.":
            "Dominante incompleto. Rhd/rhd = Redhead (contrasto alto, sfondo nero, disegno oro/ruggine, linee bianche attorno alle “alien heads”, disegno del collo tipo Granite), Rhd/Rhd = Super Redhead.",
        "Incomplete Dominant. Stk/stk = Striker (stretched out alien heads), Stk/Stk = Super Striker.":
            "Dominante incompleto. Stk/stk = Striker (“alien heads” allungate), Stk/Stk = Super Striker.",
        "Incomplete Dominant. Tar/tar = Taronja (reduced pattern, black back, intense orange color), Tar/Tar = Super Taronja.":
            "Dominante incompleto. Tar/tar = Taronja (disegno ridotto, dorso nero, arancio intenso), Tar/Tar = Super Taronja.",
        "Incomplete Dominant. Mck/mck = Mckenzie (brighter look, typical Fire headstamp), Mck/Mck = Super Mckenzie.":
            "Dominante incompleto. Mck/mck = Mckenzie (aspetto più luminoso, tipico segno di Fire sulla testa), Mck/Mck = Super Mckenzie.",
        "Dominant, with a distinct Super form. Stg/stg = Stranger (dark appearance, large white pixilated alien heads, dorsal stripe), Stg/Stg = Super Stranger.":
            "Dominante, con una forma Super distinta. Stg/stg = Stranger (aspetto scuro, grandi “alien heads” bianche e pixelate, striscia dorsale), Stg/Stg = Super Stranger.",
        "Incomplete Dominant. Nny/nny = Nanny (a granite type morph), Nny/Nny = Super Nanny.":
            "Dominante incompleto. Nny/nny = Nanny (un morph di tipo Granite), Nny/Nny = Super Nanny.",
        "Incomplete Dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Part of a \"Black Eyed Leucistic\" complex, distinct from this engine's Blue-Eyed Leucistic BEL complex (Lesser/Mojave/Butter/Phantom/Het Daddy).":
            "Dominante incompleto. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Parte di un complesso “Black Eyed Leucistic”, distinto dal complesso BEL (Blue-Eyed Leucistic) di questo calcolatore (Lesser/Mojave/Butter/Phantom/Het Daddy).",
        "Incomplete Dominant, 5th member of the BEL complex (with Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.":
            "Dominante incompleto, quinto membro del complesso BEL (con Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.",
        "Incomplete Dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.":
            "Dominante incompleto. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.",
        "Incomplete Dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.":
            "Dominante incompleto. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.",
        "Incomplete Dominant. Wom/wom = Woma, Wom/Wom = Super Woma.":
            "Dominante incompleto. Wom/wom = Woma, Wom/Wom = Super Woma.",
        "Incomplete Dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab combo = \"Saar Sable\".":
            "Dominante incompleto. Sab/sab = Sable, Sab/Sab = Super Sable. Combo Cho + Sab = “Saar Sable”.",
        "Incomplete Dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.":
            "Dominante incompleto. Od/od = Orange Dream, Od/Od = Super Orange Dream.",
        "Incomplete Dominant, homozygous lethal. Cha/cha = Champagne. Cha/Cha is not viable and excluded from combinations.":
            "Dominante incompleto, letale in omozigosi. Cha/cha = Champagne. Cha/Cha non è vitale ed è escluso dalle combinazioni.",
        "Dominant. Sp/sp = Spider; Sp/Sp shows the same phenotype (no distinct homozygous form). Associated with a neurological \"wobble\" condition.":
            "Dominante. Sp/sp = Spider; Sp/Sp mostra lo stesso fenotipo (nessuna forma omozigote distinta). Associato a una condizione neurologica detta “wobble”.",
        "Incomplete Dominant, member of the BEL complex (with Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Dominante incompleto, membro del complesso BEL (con Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combinato con un altro membro BEL dà il nome comune “Blue-Eyed Leucistic”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name. Hon + Moj combo = \"Mohoney\".":
            "Dominante incompleto, membro del complesso BEL (con Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combinato con un altro membro BEL dà il nome comune “Blue-Eyed Leucistic”. Combo Hon + Moj = “Mohoney”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Dominante incompleto, membro del complesso BEL (con Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combinato con un altro membro BEL dà il nome comune “Blue-Eyed Leucistic”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha combo = \"Opal Diamond\"; Hon + Pha combo = \"Leche\".":
            "Dominante incompleto, membro del complesso BEL (con Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Combo Rus + Pha = “Opal Diamond”; combo Hon + Pha = “Leche”.",
        "True multi-allelic locus — Cinnamon and Black Pastel are different alleles of the same gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (neither super form).":
            "Vero locus con più alleli — Cinnamon e Black Pastel sono alleli diversi dello stesso gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = composto Cinnamon Black Pastel (nessuna delle due forme Super).",
        "True multi-allelic locus — Albino and Candy are different alleles of the same recessive gene. A single copy of either allele (Alb/n or Cdy/n) is an invisible carrier, not a visible trait. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.":
            "Vero locus con più alleli — Albino e Candy sono alleli diversi dello stesso gene recessivo. Una sola copia di uno dei due (Alb/n o Cdy/n) indica un portatore invisibile, non un carattere visibile. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.",
        "True multi-allelic locus — Lace and GHI are different alleles of the same gene, both visible with a single copy. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.":
            "Vero locus con più alleli — Lace e GHI sono alleli diversi dello stesso gene, entrambi visibili con una sola copia. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = composto Lace Ghi.",
        "Incomplete Dominant. Ban/ban = Banana, Ban/Ban = Super Banana.":
            "Dominante incompleto. Ban/ban = Banana, Ban/Ban = Super Banana.",
        "Incomplete Dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.":
            "Dominante incompleto. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.",
        "A/- = Agouti, a/a = Black.":
            "A/- = Agouti, a/a = Black.",
        "Recessive. b/b = Chocolate (Black base) or Black Eyed Argente (Agouti base).":
            "Recessivo. b/b = Chocolate (base Black) o Black Eyed Argente (base Agouti).",
        "Recessive. d/d = Blue (Black base) or Opal (Agouti base).":
            "Recessivo. d/d = Blue (base Black) o Opal (base Agouti).",
        "Recessive. p/p = Dove (Black base) or Argente (Agouti base).":
            "Recessivo. p/p = Dove (base Black) o Argente (base Agouti).",
        "Recessive, fully epistatic for color. c/c = Albino regardless of other color loci (still shows pattern/coat suffixes).":
            "Recessivo, del tutto epistatico per il colore. c/c = Albino qualunque siano gli altri loci del colore (mostra comunque i suffissi di disegno e mantello).",
        "Recessive. di/di prefixes \"Dilute \" onto the computed color (e.g. Dilute Platinum). Does not affect Albino.":
            "Recessivo. di/di mette “Dilute ” davanti al colore calcolato (es. Dilute Platinum). Non influisce su Albino.",
        "Recessive, own independent color mutation — overrides b/d/p entirely. dg/dg = Dark Grey (Black base) or Dark Grey Agouti (Agouti base).":
            "Recessivo, mutazione di colore indipendente — prevale del tutto su b/d/p. dg/dg = Dark Grey (base Black) o Dark Grey Agouti (base Agouti).",
        "Recessive. u/u = Umbrous (suffix).":
            "Recessivo. u/u = Umbrous (suffisso).",
        "Dominant. Mo/mo or Mo/Mo = Mottled. Mo/Mo is viable (just more mottling).":
            "Dominante. Mo/mo o Mo/Mo = Mottled. Mo/Mo è vitale (solo più macchie).",
        "Dominant, homozygous lethal. Mi/mi = Ruby Eyed Mottled. Distinct gene from Mo — together they produce \"Double (Ruby Eyed) Mottled\".":
            "Dominante, letale in omozigosi. Mi/mi = Ruby Eyed Mottled. Gene distinto da Mo — insieme danno “Double (Ruby Eyed) Mottled”.",
        "Dominant, homozygous lethal. Si/si = Platinum, overrides A/B/D/P base color (still combines with Dilute prefix and pattern/coat suffixes).":
            "Dominante, letale in omozigosi. Si/si = Platinum, prevale sul colore di base A/B/D/P (si combina comunque con il prefisso Dilute e i suffissi di disegno e mantello).",
        "Recessive coat texture. rx/rx = Rex.":
            "Tessitura del mantello recessiva. rx/rx = Rex.",
        "Recessive coat texture. sa/sa = Satin.":
            "Tessitura del mantello recessiva. sa/sa = Satin.",
        "Recessive coat texture. wa/wa = Wavy.":
            "Tessitura del mantello recessiva. wa/wa = Wavy.",
        "Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.":
            "Ds/Ds viene mostrato come Black Eyed White. Alcuni allevatori lo riportano come letale senza un gene modificatore, quindi il genotipo è discusso.",
        "Sapphire combined with Dominant Spot is not yet confirmed by all sources.":
            "Sapphire combinato con Dominant Spot non è ancora confermato da tutte le fonti.",
        "Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.":
            "Recessivo. d/d = Sapphire, un agouti grigio-blu. Visto per la prima volta nel 2019.",
        "Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).":
            "Dominante. Ds/ds = Dominant Spot (macchie bianche, colore soprattutto lungo la striscia dorsale). Ds/Ds = Black Eyed White (discusso).",
        "Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese presente ma non visibile — richiede un allele C restrittivo (ch, cm o c)",
        "Homozygous Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese omozigote presente ma non visibile — richiede un allele C restrittivo (ch, cm o c)",
        "A/- = Agouti, a/a = Black":
            "A/- = Agouti, a/a = Black",
        "b/b = Chocolate (Black) or Chocolate Agouti":
            "b/b = Chocolate (Black) o Chocolate Agouti",
        "Dominant, hypostatic to C-locus. Be/be or Be/Be = \"Black Eyed\" prefix on the base phenotype (Be + c/c = Ivory instead).":
            "Dominante, ipostatico al locus C. Be/be o Be/Be = prefisso “Black Eyed” sul fenotipo di base (Be + c/c = invece Ivory).",
        "Requires restrictive C to express. Bu/bu = Burmese, Bu/Bu = Sable":
            "Richiede un C restrittivo per esprimersi. Bu/bu = Burmese, Bu/Bu = Sable",
        "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese":
            "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese",
        "d/d = Russian Blue (Black) or Russian Blue Agouti":
            "d/d = Russian Blue (Black) o Russian Blue Agouti",
        "g/g = American Blue (Black) or Opal (Agouti)":
            "g/g = American Blue (Black) o Opal (Agouti)",
        "m/m = Mink (Black) or Cinnamon (Agouti). Required for Pearl/Merle to express.":
            "m/m = Mink (Black) o Cinnamon (Agouti). Necessario perché Pearl/Merle si esprimano.",
        "Recessive, separate locus from Mink (M). mo/mo is visually identical to Mink/Cinnamon but does not complement with M — a non-carrier at M paired with mo/mo still shows Mink/Cinnamon.":
            "Recessivo, locus separato da Mink (M). mo/mo è visivamente identico a Mink/Cinnamon ma non è complementare a M — un non portatore in M insieme a mo/mo mostra comunque Mink/Cinnamon.",
        "p/p = Champagne (Black) or Amber (Agouti)":
            "p/p = Champagne (Black) o Amber (Agouti)",
        "Pe/pe appends Pearl when m/m present. Pe/Pe is lethal.":
            "Pe/pe aggiunge Pearl quando è presente m/m. Pe/Pe è letale.",
        "r/r = Beige (Black) or Topaz (Agouti)":
            "r/r = Beige (Black) o Topaz (Agouti)",
        "Me/me appends Merle when m/m present. Me/Me appends Extreme Merle (not lethal, per AFRMA).":
            "Me/me aggiunge Merle quando è presente m/m. Me/Me aggiunge Extreme Merle (non letale, secondo AFRMA).",
        "Dominant. Dal/dal = Dalmatian. Dal/Dal is lethal.":
            "Dominante. Dal/dal = Dalmatian. Dal/Dal è letale.",
        "Dominant. Dw/dw or Dw/Dw = Downunder; combines with certain H-locus genotypes for a specific compound name.":
            "Dominante. Dw/dw o Dw/Dw = Downunder; con certi genotipi del locus H dà un nome composto specifico.",
        "Multi-allele. H/H = Self (no marking), h/h = Hooded. Hre/Hre (Double Essex) is assumed homozygous lethal.":
            "Più alleli. H/H = Self (nessun disegno), h/h = Hooded. Hre/Hre (Double Essex) è considerato letale in omozigosi.",
        "Recessive, separate from H-locus. hs/hs combines with the H-locus genotype to produce a specific pattern name.":
            "Recessivo, separato dal locus H. hs/hs insieme al genotipo del locus H dà un nome di disegno specifico.",
        "Dominant. Ma/ma = Marble. Ma/Ma is possibly lethal/problematic.":
            "Dominante. Ma/ma = Marble. Ma/Ma è forse letale o problematico.",
        "Recessive. ro/ro = Roan (progressive white hairs).":
            "Recessivo. ro/ro = Roan (peli bianchi progressivi).",
        "Recessive. sf/sf = Snowflake, simply appended to whatever marking phenotype already exists.":
            "Recessivo. sf/sf = Snowflake, aggiunto semplicemente al fenotipo di disegno già presente.",
        "Recessive. wh/wh = Whiteside (both white flanks).":
            "Recessivo. wh/wh = Whiteside (entrambi i fianchi bianchi).",
        "Dominant. Ws/w = White Spot. Ws/Ws is lethal.":
            "Dominante. Ws/w = White Spot. Ws/Ws è letale.",
        "Dominant. Re/re = Rex, Re/Re = Double Rex.":
            "Dominante. Re/re = Rex, Re/Re = Double Rex.",
        "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Official genetic code unknown.":
            "Dominante. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Codice genetico ufficiale sconosciuto.",
        "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is suspected lethal in utero.":
            "Dominante. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Si sospetta che Sm/Sm sia letale in utero.",
        "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu carries a very high risk of deformities.":
            "Dominante. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu comporta un rischio molto alto di deformità.",
        "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stronger expression). Longer, softer/silkier coat.":
            "Dominante. Sy/sy = Silky, Sy/Sy = Double Silky (espressione più forte). Mantello più lungo, morbido e setoso.",
        "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (distinct stronger expression). Fine, lustrous/satin-like coat.":
            "Dominante. Sk/sk = Silk, Sk/Sk = Double Silk (espressione nettamente più forte). Mantello fine, lucido, simile al satin.",
        "Recessive. hr/hr = Hairless (Rhino, no coat).":
            "Recessivo. hr/hr = Hairless (Rhino, senza pelo).",
        "Recessive. hrl/hrl = Harley (patchy coat). Official genetic code unknown.":
            "Recessivo. hrl/hrl = Harley (mantello a chiazze). Codice genetico ufficiale sconosciuto.",
        "Recessive. sa/sa = Satin (shiny coat).":
            "Recessivo. sa/sa = Satin (mantello lucido).",
        "Recessive. nz/nz = Angora (long coat). New Zealand lines only.":
            "Recessivo. nz/nz = Angora (pelo lungo). Solo linee neozelandesi.",
        "Recessive. fz/fz = Fuzz (Nude).":
            "Recessivo. fz/fz = Fuzz (Nude).",
        "Recessive. pw/pw = Werewolf (Patchwork).":
            "Recessivo. pw/pw = Werewolf (Patchwork).",
        "Recessive. du/du = Dumbo (low-set ears).":
            "Recessivo. du/du = Dumbo (orecchie basse).",
        "Recessive. dr/dr = Dwarf (small body size).":
            "Recessivo. dr/dr = Dwarf (taglia piccola).",
        "Dominant, tailless. Mx/mx = Manx. Mx/Mx is homozygous lethal.":
            "Dominante, senza coda. Mx/mx = Manx. Mx/Mx è letale in omozigosi.",
        "Some lines are white-bellied agouti (Aw) instead of agouti tan (A/at) • Aw/Aw chinchillas breed true.":
            "Alcune linee sono white-bellied agouti (Aw) invece di agouti tan (A/at) • i cincillà Aw/Aw si riproducono in purezza.",
        "White-bellied agouti (Aw): agouti top with a white/cream/tan belly. Unstandardized; Aw/A, Aw/at, Aw/a and Aw/ae look the same.":
            "White-bellied agouti (Aw): dorso agouti con ventre bianco, crema o tan. Non standardizzato; Aw/A, Aw/at, Aw/a e Aw/ae hanno lo stesso aspetto.",
        "Kit selection markers necessary":
            "Servono segni di selezione dei piccoli",
        "Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.":
            "Blue non è confermato: le fonti non concordano se sia un gene di diluizione (d), non agouti (a) o di tipo umbrous. Qui è trattato come diluizione recessiva.",
        "Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.":
            "Il simbolo del locus Cinnamon varia tra le fonti (b, c, p). I piccoli hanno occhi rubino che scuriscono con l'età, a meno che ci sia anche un gene di macchiatura.",
        "Husky carriers (H/h) can already show a slightly lightened coat.":
            "I portatori di Husky (H/h) possono già mostrare un mantello leggermente schiarito.",
        "Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.":
            "Dominant Spot: l'omozigote (Ds/Ds) è trattato come letale, ma le fonti non concordano.",
        "Ds/Ds is treated as lethal; sources disagree on the homozygous effect.":
            "Ds/Ds è trattato come letale; le fonti non concordano sull'effetto in omozigosi.",
        "Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).":
            "Husky + Whiteface viene riportato come Dark Eared White (orecchie e base dei peli grigie).",
        "Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.":
            "Platinum sbiadisce verso il bianco con l'età. Il genotipo di Platinum è riportato in modo diverso dalle fonti.",
        "Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.":
            "Recessivo. d/d = Blue (Lilac con Cinnamon). L'identità del gene non è confermata tra le fonti.",
        "Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.":
            "Recessivo. b/b = Cinnamon, un agouti più chiaro e cremoso. I piccoli hanno occhi rubino che scuriscono con l'età.",
        "Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.":
            "Whiteface recessivo. h/h = Husky (muso chiaro, dorso schiarito). H/h è già leggermente schiarito.",
        "Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.":
            "Dominante, letale in omozigosi. Wf/wf = muso chiaro con dorso appena schiarito. Con Husky o Pied dà animali bianchi.",
        "Recessive. s/s = irregular colour patches with sharp edges.":
            "Recessivo. s/s = macchie di colore irregolari con bordi netti.",
        "Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.":
            "Dominante, macchie con bordi sfumati. Ds/Ds è trattato come letale (le fonti non concordano). Ds/ds con s/s = Snowbear.",
        "Recessive. d/d = Sapphire (Agouti base) or Russian Blue (Black base).":
            "Recessivo. d/d = Sapphire (base Agouti) o Russian Blue (base Black).",
        "Recessive. p/p = Yellow Agouti (Agouti base) or Dove (Black base).":
            "Recessivo. p/p = Yellow Agouti (base Agouti) o Dove (base Black).",
        "Recessive. m/m = Brown (Agouti base) or Chocolate (Black base).":
            "Recessivo. m/m = Brown (base Agouti) o Chocolate (base Black).",
        "Dominant. Ma/ma or Ma/Ma overrides the base color entirely with its own named series (Mandarin, Camel, Pink Eyed Mandarin, etc.), regardless of A/a.":
            "Dominante. Ma/ma o Ma/Ma prevale del tutto sul colore di base con una propria serie di nomi (Mandarin, Camel, Pink Eyed Mandarin, ecc.), qualunque sia A/a.",
        "Dominant. Pe/pe or Pe/Pe = \" Pearl\" suffix onto the base color.":
            "Dominante. Pe/pe o Pe/Pe = suffisso “ Pearl” sul colore di base.",
        "Dominant. Me/me or Me/Me = \" Merle\" suffix onto the base color.":
            "Dominante. Me/me o Me/Me = suffisso “ Merle” sul colore di base.",
        "Dominant, dosage-independent. U/u or U/U = \" Umbrous\" suffix.":
            "Dominante, indipendente dal dosaggio. U/u o U/U = suffisso “ Umbrous”.",
        "Dominant, homozygous lethal, hybrid/shared gene with Campbells. Mi/mi = \" Ruby Eyed Mottled\" suffix.":
            "Dominante, letale in omozigosi, gene ibrido/condiviso con i Campbell. Mi/mi = suffisso “ Ruby Eyed Mottled”.",
        "Recessive. s/s = \" Pied\" suffix.":
            "Recessivo. s/s = suffisso “ Pied”.",
        "Incomplete dominant, homozygous lethal, hybrid/shared gene with Syrian Hamster. Wh/wh = \" Imperial\" suffix.":
            "Dominante incompleto, letale in omozigosi, gene ibrido/condiviso con il criceto siriano. Wh/wh = suffisso “ Imperial”.",
        "Super Satin (Sa/Sa) carries a high risk of health complications.":
            "Super Satin (Sa/Sa) comporta un rischio alto di problemi di salute.",
        "A/- = (Golden) Agouti, a/a = Black":
            "A/- = (Golden) Agouti, a/a = Black",
        "Recessive. b/b = Rust (Agouti) or Chocolate (Black).":
            "Recessivo. b/b = Rust (Agouti) o Chocolate (Black).",
        "Recessive, epistatic. cd/cd = Dark-Eared White regardless of base (Red Eyed White with p/p).":
            "Recessivo, epistatico. cd/cd = Dark-Eared White qualunque sia la base (Red Eyed White con p/p).",
        "Recessive. ce/ce = Extreme Dilute Black (Black) or Extreme Dilute Golden (Agouti).":
            "Recessivo. ce/ce = Extreme Dilute Black (Black) o Extreme Dilute Golden (Agouti).",
        "Recessive. d/d = Blue (Black) or Golden Dilute (Agouti).":
            "Recessivo. d/d = Blue (Black) o Golden Dilute (Agouti).",
        "Recessive. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).":
            "Recessivo. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).",
        "Recessive, epistatic. e/e = Black Eyed Cream regardless of A-locus base.":
            "Recessivo, epistatico. e/e = Black Eyed Cream qualunque sia la base del locus A.",
        "Recessive. p/p = Cinnamon (Agouti) or Dove (Black).":
            "Recessivo. p/p = Cinnamon (Agouti) o Dove (Black).",
        "Incomplete Dominant. Sg/sg = Silver Grey (Agouti, dosage-independent) or Dingy Black (Black). Sg/Sg = Silver Black (Black) — dosage matters on Black/Cream bases only.":
            "Dominante incompleto. Sg/sg = Silver Grey (Agouti, indipendente dal dosaggio) o Dingy Black (Black). Sg/Sg = Silver Black (Black) — il dosaggio conta solo sulle basi Black/Cream.",
        "Incomplete Dominant, homozygous lethal. Lg/lg = Light Grey (Agouti) or Dingy Black (Black).":
            "Dominante incompleto, letale in omozigosi. Lg/lg = Light Grey (Agouti) o Dingy Black (Black).",
        "Dominant. U/u = U/U = Umbrous (same name regardless of dosage) — Mahogany (Black) or Golden Umbrous (Agouti).":
            "Dominante. U/u = U/U = Umbrous (stesso nome con una o due copie) — Mahogany (Black) o Golden Umbrous (Agouti).",
        "Dominant. Ba/ba = Ba/Ba = Banded (same name regardless of dosage). Folds into Tricolor with To/to.":
            "Dominante. Ba/ba = Ba/Ba = Banded (stesso nome con una o due copie). Diventa Tricolor con To/to.",
        "Incomplete Dominant, homozygous lethal in utero. Ds/ds = Dominant Spot. Folds into Tricolor with To/to.":
            "Dominante incompleto, letale in utero in omozigosi. Ds/ds = Dominant Spot. Diventa Tricolor con To/to.",
        "Incomplete Dominant, homozygous lethal. Wh/wh = Roan (on e/e base) or White Bellied (on other bases).":
            "Dominante incompleto, letale in omozigosi. Wh/wh = Roan (su base e/e) o White Bellied (su altre basi).",
        "Recessive. s/s = Pied. Folds into Tricolor with To/to.":
            "Recessivo. s/s = Pied. Diventa Tricolor con To/to.",
        "Recessive. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled with To/to).":
            "Recessivo. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled con To/to).",
        "Recessive. hr/hr = Hairless.":
            "Recessivo. hr/hr = Hairless.",
        "Recessive. l/l = Longhair. l/l + rx/rx = Longhair Rex.":
            "Recessivo. l/l = Longhair. l/l + rx/rx = Longhair Rex.",
        "Recessive. rx/rx = Rex. l/l + rx/rx = Longhair Rex.":
            "Recessivo. rx/rx = Rex. l/l + rx/rx = Longhair Rex.",
        "Incomplete Dominant, not lethal but homozygote is high-risk. Sa/sa = Satin. Sa/Sa = Super Satin (high risk of complications).":
            "Dominante incompleto, non letale ma l'omozigote è ad alto rischio. Sa/sa = Satin. Sa/Sa = Super Satin (alto rischio di complicazioni).",
        "Sex-linked (X-linked) Dominant. Males (To/Y) and homozygous females (To/To) share the \"solid\" name; heterozygous females (To/to) show a \"Tortoiseshell\" variant.":
            "Dominante legato al sesso (cromosoma X). I maschi (To/Y) e le femmine omozigoti (To/To) hanno lo stesso nome “a tinta unita”; le femmine eterozigoti (To/to) mostrano una variante “Tortoiseshell”.",
        "A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.":
            "A/- = Agouti (mantello screziato, ventre bianco), a/a = tinta unita, es. Black.",
        "Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.":
            "Più alleli: C (colore pieno) > chm (colorpoint) > chh (Himalayan). chm/chm su Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.",
        "Recessive. d/d lightens the colour; on Black it gives Blue.":
            "Recessivo. d/d schiarisce il colore; su Black dà Blue.",
        "Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.":
            "Più alleli: E > e > ef. e/e = meno nero e più giallo (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, che sbiadisce con l'età.",
        "Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).":
            "Recessivo. g/g toglie quasi tutto il giallo (Grey Agouti, Slate). L'AGS chiama questo gene underwhite dense (uw[d]).",
        "Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.":
            "Recessivo. p/p = occhi rosa o rubino e mantello più chiaro, es. Argente Golden o Lilac.",
        "Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.":
            "Dominante, letale in omozigosi. Sp/ns = Spotted, ns/ns = nessuna macchia.",
        "With one chm or chh allele this colour is usually paler; the AGS puts \"Light\" in front of the name.":
            "Con un allele chm o chh questo colore è di solito più pallido; l'AGS mette “Light” davanti al nome.",
        "The AGS calls this combination Light Colorpoint Silver Nutmeg.":
            "L'AGS chiama questa combinazione Light Colorpoint Silver Nutmeg.",
        "The AGS calls this combination Silver Schimmel.":
            "L'AGS chiama questa combinazione Silver Schimmel.",
        "The AGS calls this combination Red-Eyed Silver Schimmel.":
            "L'AGS chiama questa combinazione Red-Eyed Silver Schimmel.",
        "The AGS calls this spotted combination Champagne.":
            "L'AGS chiama questa combinazione con macchie Champagne.",
        "The AGS calls this spotted combination Honey Cream.":
            "L'AGS chiama questa combinazione con macchie Honey Cream.",
        "The AGS calls this spotted combination Strawberry Cream.":
            "L'AGS chiama questa combinazione con macchie Strawberry Cream.",
        "Schimmel gerbils are born coloured; the colour fades with age.":
            "I gerbilli Schimmel nascono colorati; il colore sbiadisce con l'età.",
        "There is no generally accepted name for the dilute (d/d) version of this colour.":
            "Non c'è un nome generalmente accettato per la versione diluita (d/d) di questo colore.",
        "Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.":
            "Evita di accoppiare due gerbilli con macchie: i piccoli Sp/Sp muoiono prima della nascita.",
        "Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.":
            "Recessivo. b/b = Cinnamon, un marrone giallastro più chiaro con orecchie rosa.",
        "Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.":
            "Recessivo. p/p = Argente, un mantello giallo sabbia con occhi rosa. Con b/b o r/r = Silver Fawn.",
        "Recessive. r/r = red eyes and a lighter coat.":
            "Recessivo. r/r = occhi rossi e mantello più chiaro.",
        "Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.":
            "Dominante. W/w = Headspot, W/W = Pied, a volte completamente bianco.",
        "Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.":
            "Ruby Eye Dilution e Cinnamon si somigliano; gli occhi rossi mostrano la differenza.",
        "This combination has no official name yet.":
            "Questa combinazione non ha ancora un nome ufficiale.",
        "Health: \"scanning\" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.":
            "Salute: in animali con Cinnamon e Argente insieme sono stati riportati “scanning” (oscillare la testa) e cecità parziale.",
        "Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.":
            "I portatori di Cinnamon (B/b) possono già avere mantello e orecchie leggermente più chiari.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.":
            "W/W va da pied a completamente bianco, e il genotipo non può prevederlo. Un animale completamente bianco si chiama Platinum.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.":
            "W/W va da pied a completamente bianco, e il genotipo non può prevederlo. Un animale completamente bianco si chiama High White.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.":
            "W/W va da pied a completamente bianco, e il genotipo non può prevederlo. Un animale completamente bianco si chiama Pink Eyed White.",
    },
};
