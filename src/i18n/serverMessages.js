// Error messages from the backend (crittertrack-pedigree), which only sends English sentences.
// Key: the English sentence without the final full stop. Value: [Dutch, French].
// Not listed on purpose: "Token expired", "Account suspended" and "Account banned". The app recognises
// an expired session and a suspension by that English text (useAppAuth.ts, AuthView.jsx).
export const SERVER_MESSAGES = {
    'Choose a CSV or Excel file': ['Kies een CSV- of Excel-bestand.', 'Choisissez un fichier CSV ou Excel.'],
    'No rows were found in this file. The first row must have the names of the columns': ['In dit bestand zijn geen rijen gevonden. In de eerste rij moeten de namen van de kolommen staan.', 'Aucune ligne n’a été trouvée dans ce fichier. La première ligne doit contenir les noms des colonnes.'],
    'This file is too large. The maximum is 5 MB': ['Dit bestand is te groot. Het mag maximaal 5 MB zijn.', 'Ce fichier est trop volumineux. Le maximum est de 5 Mo.'],
    'The file could not be read': ['Het bestand kan niet worden gelezen.', 'Le fichier n’a pas pu être lu.'],
    'The import could not be checked. Try again': ['De import kon niet worden gecontroleerd. Probeer het opnieuw.', 'L’importation n’a pas pu être vérifiée. Réessayez.'],
    'The import stopped halfway. You can start it again: animals that were already added are skipped': ['De import is halverwege gestopt. Je kunt hem opnieuw starten: dieren die al zijn toegevoegd, worden overgeslagen.', 'L’importation s’est arrêtée en cours de route. Vous pouvez la relancer : les animaux déjà ajoutés sont ignorés.'],
    'Login failed. Please check your email and password, and try again. If the user counter does not show a count, server might be down for maintenance': [
        'Inloggen is mislukt. Controleer je e-mailadres en wachtwoord en probeer het opnieuw. Zie je geen aantal bij de gebruikersteller, dan is de server misschien in onderhoud.',
        'La connexion a échoué. Vérifiez votre adresse e-mail et votre mot de passe, puis réessayez. Si le compteur d’utilisateurs n’affiche aucun nombre, le serveur est peut-être en maintenance.',
    ],
    'System is under maintenance. Please check back later': [
        'Het systeem is in onderhoud. Probeer het later opnieuw.',
        'Le système est en maintenance. Veuillez réessayer plus tard.',
    ],
    'Login blocked: This IP address has been banned from accessing your account': [
        'Inloggen is geblokkeerd: dit IP-adres heeft geen toegang meer tot je account.',
        'Connexion bloquée : cette adresse IP n’a plus accès à votre compte.',
    ],
    'This IP address has been banned from creating accounts': [
        'Dit IP-adres mag geen accounts meer aanmaken.',
        'Cette adresse IP ne peut plus créer de compte.',
    ],
    'Invalid credentials: User not found': [
        'Er is geen account met deze gegevens gevonden.',
        'Aucun compte ne correspond à ces identifiants.',
    ],
    'Invalid credentials: Password reset required': [
        'Je moet eerst je wachtwoord opnieuw instellen.',
        'Vous devez d’abord réinitialiser votre mot de passe.',
    ],
    'Invalid credentials: Password mismatch': [
        'Het wachtwoord is niet juist.',
        'Le mot de passe est incorrect.',
    ],
    'Invalid email format': [
        'Dit is geen geldig e-mailadres.',
        'Cette adresse e-mail n’est pas valide.',
    ],
    'User not found': [
        'Gebruiker niet gevonden.',
        'Utilisateur introuvable.',
    ],
    'User profile not found': [
        'Gebruikersprofiel niet gevonden.',
        'Profil utilisateur introuvable.',
    ],
    'Email, password, and personal name are required': [
        'Vul je e-mailadres, wachtwoord en naam in.',
        'Saisissez votre adresse e-mail, votre mot de passe et votre nom.',
    ],
    'Email, password, and personal name are required for registration': [
        'Vul je e-mailadres, wachtwoord en naam in.',
        'Saisissez votre adresse e-mail, votre mot de passe et votre nom.',
    ],
    'Email and verification code are required': [
        'Vul je e-mailadres en de verificatiecode in.',
        'Saisissez votre adresse e-mail et le code de vérification.',
    ],
    'Email is required': [
        'Vul je e-mailadres in.',
        'Saisissez votre adresse e-mail.',
    ],
    'Email and password are required for login': [
        'Vul je e-mailadres en wachtwoord in.',
        'Saisissez votre adresse e-mail et votre mot de passe.',
    ],
    'Email, token, and new password are required': [
        'Er ontbreken gegevens. Open de link uit de e-mail opnieuw en vul een nieuw wachtwoord in.',
        'Des informations manquent. Rouvrez le lien reçu par e-mail et saisissez un nouveau mot de passe.',
    ],
    'No pending verification found for this email': [
        'Voor dit e-mailadres staat geen verificatie open.',
        'Aucune vérification en attente pour cette adresse e-mail.',
    ],
    'Email already in use': [
        'Dit e-mailadres is al in gebruik.',
        'Cette adresse e-mail est déjà utilisée.',
    ],
    'Email address is already in use': [
        'Dit e-mailadres is al in gebruik.',
        'Cette adresse e-mail est déjà utilisée.',
    ],
    'Email address is already in use by another account': [
        'Dit e-mailadres is al in gebruik bij een ander account.',
        'Cette adresse e-mail est déjà utilisée par un autre compte.',
    ],
    'Email already registered and verified': [
        'Dit e-mailadres is al geregistreerd en geverifieerd.',
        'Cette adresse e-mail est déjà enregistrée et vérifiée.',
    ],
    'Email already verified': [
        'Dit e-mailadres is al geverifieerd.',
        'Cette adresse e-mail est déjà vérifiée.',
    ],
    'Enter the 6-digit verification code': [
        'Vul de verificatiecode van 6 cijfers in.',
        'Saisissez le code de vérification à 6 chiffres.',
    ],
    'Failed to change password': [
        'Je wachtwoord kon niet worden gewijzigd.',
        'Impossible de modifier le mot de passe.',
    ],
    'Password must be at least 6 characters long': [
        'Je wachtwoord moet minstens 6 tekens lang zijn.',
        'Le mot de passe doit contenir au moins 6 caractères.',
    ],
    'Password is required': [
        'Vul je wachtwoord in.',
        'Saisissez votre mot de passe.',
    ],
    'Password required': [
        'Vul je wachtwoord in.',
        'Saisissez votre mot de passe.',
    ],
    'Invalid password': [
        'Het wachtwoord is niet juist.',
        'Le mot de passe est incorrect.',
    ],
    '2FA not enabled for this account': [
        'Tweestapsverificatie staat niet aan voor dit account.',
        'La vérification en deux étapes n’est pas activée pour ce compte.',
    ],
    '2FA code is required': [
        'Vul de verificatiecode in.',
        'Saisissez le code de vérification.',
    ],
    'No valid 2FA code found. Please request a new code': [
        'Er is geen geldige verificatiecode. Vraag een nieuwe code aan.',
        'Aucun code de vérification valide. Demandez un nouveau code.',
    ],
    'Invalid 2FA code': [
        'De verificatiecode klopt niet.',
        'Le code de vérification est incorrect.',
    ],
    'New email address is required': [
        'Vul een nieuw e-mailadres in.',
        'Saisissez une nouvelle adresse e-mail.',
    ],
    'New email must be different from current email': [
        'Het nieuwe e-mailadres moet anders zijn dan het huidige.',
        'La nouvelle adresse e-mail doit être différente de l’actuelle.',
    ],
    'If the email exists, a reset link has been sent': [
        'Als dit e-mailadres bij ons bekend is, is er een link verstuurd om je wachtwoord opnieuw in te stellen.',
        'Si cette adresse e-mail existe, un lien de réinitialisation a été envoyé.',
    ],
    'Invalid or expired reset token': [
        'De link om je wachtwoord opnieuw in te stellen is ongeldig of verlopen. Vraag een nieuwe aan.',
        'Le lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.',
    ],
    'Invalid reset token': [
        'De link om je wachtwoord opnieuw in te stellen is ongeldig of verlopen. Vraag een nieuwe aan.',
        'Le lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.',
    ],
    'Enter a valid recovery email address': [
        'Vul een geldig herstel-e-mailadres in.',
        'Saisissez une adresse e-mail de récupération valide.',
    ],
    'Recovery email must be different from your sign-in email': [
        'Je herstel-e-mailadres moet anders zijn dan het adres waarmee je inlogt.',
        'L’adresse de récupération doit être différente de votre adresse de connexion.',
    ],
    'Current password is required': [
        'Vul je huidige wachtwoord in.',
        'Saisissez votre mot de passe actuel.',
    ],
    'Current password is incorrect': [
        'Je huidige wachtwoord klopt niet.',
        'Votre mot de passe actuel est incorrect.',
    ],
    'Request a recovery email verification code first': [
        'Vraag eerst een verificatiecode aan voor je herstel-e-mailadres.',
        'Demandez d’abord un code de vérification pour l’adresse de récupération.',
    ],
    'Recovery email verification code has expired. Request a new code': [
        'De verificatiecode is verlopen. Vraag een nieuwe aan.',
        'Le code de vérification a expiré. Demandez-en un nouveau.',
    ],
    'Too many incorrect codes. Request a new verification code': [
        'Te veel verkeerde codes. Vraag een nieuwe verificatiecode aan.',
        'Trop de codes incorrects. Demandez un nouveau code de vérification.',
    ],
    'Invalid recovery email verification code': [
        'De verificatiecode klopt niet.',
        'Le code de vérification est incorrect.',
    ],
    'A verification code has been sent to the recovery email address': [
        'Er is een verificatiecode naar je herstel-e-mailadres gestuurd.',
        'Un code de vérification a été envoyé à l’adresse de récupération.',
    ],
    'Verification code has expired': [
        'De verificatiecode is verlopen.',
        'Le code de vérification a expiré.',
    ],
    'Invalid verification code': [
        'De verificatiecode klopt niet.',
        'Le code de vérification est incorrect.',
    ],
    'Invalid code format. Must be 6 digits': [
        'De code moet uit 6 cijfers bestaan.',
        'Le code doit comporter 6 chiffres.',
    ],
    'No valid verification code found. Please request a new one': [
        'Er is geen geldige verificatiecode. Vraag een nieuwe aan.',
        'Aucun code de vérification valide. Demandez-en un nouveau.',
    ],
    'Too many failed attempts. Please request a new code': [
        'Te veel mislukte pogingen. Vraag een nieuwe code aan.',
        'Trop de tentatives échouées. Demandez un nouveau code.',
    ],
    'Too many attempts. Please wait a while and try again': [
        'Te veel pogingen. Wacht even en probeer het later opnieuw.',
        'Trop de tentatives. Patientez un peu puis réessayez.',
    ],
    'Too many attempts. Code blocked': [
        'Te veel pogingen. De code is geblokkeerd.',
        'Trop de tentatives. Le code est bloqué.',
    ],
    'Please wait before requesting a new code': [
        'Wacht even voordat je een nieuwe code aanvraagt.',
        'Patientez avant de demander un nouveau code.',
    ],
    'No code to resend. Please request a new code': [
        'Er is geen code om opnieuw te versturen. Vraag een nieuwe aan.',
        'Aucun code à renvoyer. Demandez-en un nouveau.',
    ],
    'Code resend not available yet': [
        'Je kunt de code nog niet opnieuw laten versturen.',
        'Le renvoi du code n’est pas encore possible.',
    ],
    'Too many resend attempts': [
        'De code is te vaak opnieuw verstuurd.',
        'Le code a été renvoyé trop de fois.',
    ],
    'Maximum resend attempts exceeded. Please try again later': [
        'De code is te vaak opnieuw verstuurd. Probeer het later opnieuw.',
        'Le code a été renvoyé trop de fois. Réessayez plus tard.',
    ],
    'Not authorized': [
        'Je hebt hier geen toestemming voor.',
        'Vous n’avez pas l’autorisation de faire cela.',
    ],
    'Admin access required': [
        'Alleen beheerders kunnen dit.',
        'Réservé aux administrateurs.',
    ],
    'Admin or moderator access required': [
        'Alleen beheerders en moderators kunnen dit.',
        'Réservé aux administrateurs et modérateurs.',
    ],
    'Animal not found': [
        'Dier niet gevonden.',
        'Animal introuvable.',
    ],
    'Public animal not found': [
        'Dit dier is niet openbaar of bestaat niet meer.',
        'Cet animal n’est pas public ou n’existe plus.',
    ],
    'One or both animals not found': [
        'Een of beide dieren zijn niet gevonden.',
        'Un des animaux ou les deux sont introuvables.',
    ],
    'Could not find one or both animals, or you do not own them': [
        'Een of beide dieren zijn niet gevonden of niet van jou.',
        'Un des animaux ou les deux sont introuvables ou ne vous appartiennent pas.',
    ],
    'Animal not found or you do not have permission to view it': [
        'Dit dier is niet gevonden of je mag het niet bekijken.',
        'Animal introuvable, ou vous n’êtes pas autorisé à le voir.',
    ],
    'Animal not found or you do not have permission to view its logs': [
        'Dit dier is niet gevonden of je mag het niet bekijken.',
        'Animal introuvable, ou vous n’êtes pas autorisé à le voir.',
    ],
    'Animal not found or you do not have permission to edit it': [
        'Dit dier is niet gevonden of je mag het niet aanpassen.',
        'Animal introuvable, ou vous n’êtes pas autorisé à le modifier.',
    ],
    'Animal not found or you do not have permission to delete it': [
        'Dit dier is niet gevonden of je mag het niet verwijderen.',
        'Animal introuvable, ou vous n’êtes pas autorisé à le supprimer.',
    ],
    'Animal not found or access denied': [
        'Dit dier is niet gevonden of je hebt er geen toegang toe.',
        'Animal introuvable ou accès refusé.',
    ],
    'Animal not found or does not belong to user': [
        'Dit dier is niet gevonden of niet van jou.',
        'Cet animal est introuvable ou ne vous appartient pas.',
    ],
    'Animal not found or user does not own this animal': [
        'Dit dier is niet gevonden of niet van jou.',
        'Cet animal est introuvable ou ne vous appartient pas.',
    ],
    'Animal not found or does not own this animal': [
        'Dit dier is niet gevonden of niet van jou.',
        'Cet animal est introuvable ou ne vous appartient pas.',
    ],
    'Animal not found or you do not own this animal': [
        'Dit dier is niet gevonden of niet van jou.',
        'Cet animal est introuvable ou ne vous appartient pas.',
    ],
    'Animal not found or you are not the owner': [
        'Dit dier is niet gevonden of niet van jou.',
        'Cet animal est introuvable ou ne vous appartient pas.',
    ],
    'Animal not found or you are not the current owner': [
        'Dit dier is niet gevonden of niet van jou.',
        'Cet animal est introuvable ou ne vous appartient pas.',
    ],
    'Some animals were not found or you are not the owner': [
        'Een aantal dieren is niet gevonden of niet van jou.',
        'Certains animaux sont introuvables ou ne vous appartiennent pas.',
    ],
    'Feeding quantity must be a positive number': [
        'De hoeveelheid voer moet groter zijn dan 0.',
        'La quantité de nourriture doit être supérieure à 0.',
    ],
    'Parents must be the same species': [
        'De ouders moeten dezelfde diersoort zijn.',
        'Les parents doivent être de la même espèce.',
    ],
    'Name is required': [
        'Vul een naam in.',
        'Saisissez un nom.',
    ],
    'Species is required': [
        'Kies een diersoort.',
        'Choisissez une espèce.',
    ],
    'Species name is required': [
        'Vul de naam van de diersoort in.',
        'Saisissez le nom de l’espèce.',
    ],
    'Species already exists': [
        'Deze diersoort bestaat al.',
        'Cette espèce existe déjà.',
    ],
    'Name and category are required': [
        'Vul een naam en een categorie in.',
        'Saisissez un nom et une catégorie.',
    ],
    'One of these animals has a pending transfer request. Withdraw it before merging': [
        'Voor een van deze dieren staat nog een overdrachtsverzoek open. Trek dat eerst in voordat je ze samenvoegt.',
        'Une demande de transfert est en attente pour l’un de ces animaux. Retirez-la avant de les fusionner.',
    ],
    'This animal was transferred to you by someone else and cannot be removed by merging. Keep this one instead': [
        'Dit dier is door iemand anders aan je overgedragen en kan niet door samenvoegen worden verwijderd. Houd juist dit dier.',
        'Cet animal vous a été transféré par une autre personne et ne peut pas être supprimé par fusion. Conservez plutôt celui-ci.',
    ],
    'These animals have changed in the meantime. Compare them again': [
        'Deze dieren zijn intussen gewijzigd. Vergelijk ze opnieuw.',
        'Ces animaux ont été modifiés entre-temps. Comparez-les à nouveau.',
    ],
    'Failed to compare animals': [
        'Het vergelijken van de dieren is mislukt.',
        'La comparaison des animaux a échoué.',
    ],
    'These animals are recorded as parent and offspring, so they cannot be merged': [
        'Deze dieren staan geregistreerd als ouder en nakomeling en kunnen daarom niet worden samengevoegd.',
        'Ces animaux sont enregistrés comme parent et petit ; ils ne peuvent donc pas être fusionnés.',
    ],
    'This animal has a pending transfer request. Withdraw it before deleting': [
        'Voor dit dier staat nog een overdrachtsverzoek open. Trek dat eerst in voordat je het dier verwijdert.',
        'Une demande de transfert est en attente pour cet animal. Retirez-la avant de le supprimer.',
    ],
    'Not authorized to recall this animal': [
        'Je mag dit dier niet terughalen.',
        'Vous n’êtes pas autorisé à récupérer cet animal.',
    ],
    'Original owner profile not found': [
        'Het profiel van de oorspronkelijke eigenaar is niet gevonden.',
        'Le profil du propriétaire d’origine est introuvable.',
    ],
    'You cannot hide animals you own. Use delete instead': [
        'Je kunt je eigen dieren niet verbergen. Verwijder het dier in plaats daarvan.',
        'Vous ne pouvez pas masquer vos propres animaux. Supprimez l’animal à la place.',
    ],
    'You do not have view-only access to this animal': [
        'Je hebt geen leestoegang tot dit dier.',
        'Vous n’avez pas d’accès en lecture seule à cet animal.',
    ],
    'Social media URL too long': [
        'De link naar je sociale media is te lang.',
        'Le lien vers votre réseau social est trop long.',
    ],
    'Litter not found': [
        'Nest niet gevonden.',
        'Portée introuvable.',
    ],
    'Not your litter': [
        'Dit nest is niet van jou.',
        'Cette portée ne vous appartient pas.',
    ],
    'Litter not found or access denied': [
        'Dit nest is niet gevonden of je hebt er geen toegang toe.',
        'Portée introuvable ou accès refusé.',
    ],
    'Litter not found or does not belong to user': [
        'Dit nest is niet gevonden of niet van jou.',
        'Cette portée est introuvable ou ne vous appartient pas.',
    ],
    'Litter not found or user does not own this litter': [
        'Dit nest is niet gevonden of niet van jou.',
        'Cette portée est introuvable ou ne vous appartient pas.',
    ],
    'Maximum of 5 images per litter': [
        'Je kunt maximaal 5 afbeeldingen per nest toevoegen.',
        'Vous pouvez ajouter au maximum 5 images par portée.',
    ],
    'Image too large (maximum 500 KB). Please pick a smaller image or crop it first': [
        'De afbeelding is te groot (maximaal 500 KB). Kies een kleinere of snijd hem eerst bij.',
        'L’image est trop volumineuse (500 Ko maximum). Choisissez-en une plus petite ou recadrez-la.',
    ],
    'Invalid image file': [
        'Dit is geen geldige afbeelding.',
        'Ce fichier n’est pas une image valide.',
    ],
    'No image file provided': [
        'Kies een afbeelding.',
        'Choisissez une image.',
    ],
    'Image not found': [
        'Afbeelding niet gevonden.',
        'Image introuvable.',
    ],
    'No file uploaded': [
        'Kies een bestand.',
        'Choisissez un fichier.',
    ],
    'File upload error': [
        'Het uploaden van het bestand is mislukt.',
        'L’envoi du fichier a échoué.',
    ],
    'Upload failed': [
        'Het uploaden is mislukt.',
        'L’envoi a échoué.',
    ],
    'Upload to storage failed': [
        'Het uploaden is mislukt.',
        'L’envoi a échoué.',
    ],
    'Document upload failed': [
        'Het uploaden van het document is mislukt.',
        'L’envoi du document a échoué.',
    ],
    'Document upload to storage failed': [
        'Het uploaden van het document is mislukt.',
        'L’envoi du document a échoué.',
    ],
    'Uploaded file exceeds 5MB limit. Please compress the image or choose a smaller file': [
        'Het bestand is groter dan 5 MB. Verklein de afbeelding of kies een kleiner bestand.',
        'Le fichier dépasse 5 Mo. Compressez l’image ou choisissez un fichier plus petit.',
    ],
    'Unsupported file type. Only PNG and JPEG images are allowed': [
        'Dit bestandstype kan niet. Gebruik een PNG- of JPEG-afbeelding.',
        'Type de fichier non pris en charge. Utilisez une image PNG ou JPEG.',
    ],
    'Files must be 5 MB or smaller': [
        'Bestanden mogen maximaal 5 MB zijn.',
        'Les fichiers ne doivent pas dépasser 5 Mo.',
    ],
    'Could not read the uploaded file': [
        'Het bestand kan niet worden gelezen.',
        'Impossible de lire le fichier.',
    ],
    'That file does not look like a valid image or PDF': [
        'Dit is geen geldige afbeelding of pdf.',
        'Ce fichier n’est pas une image ou un PDF valide.',
    ],
    'Private file storage is not set up yet, so files cannot be attached': [
        'Je kunt nog geen bestanden toevoegen: de opslag is nog niet ingesteld.',
        'Impossible de joindre des fichiers : le stockage n’est pas encore configuré.',
    ],
    'Attachment not found': [
        'Bijlage niet gevonden.',
        'Pièce jointe introuvable.',
    ],
    'The stored file could not be found': [
        'Het opgeslagen bestand is niet gevonden.',
        'Le fichier enregistré est introuvable.',
    ],
    'This older attachment is not stored privately. Please re-attach it': [
        'Deze oudere bijlage is niet privé opgeslagen. Voeg hem opnieuw toe.',
        'Cette ancienne pièce jointe n’est pas stockée de façon privée. Ajoutez-la de nouveau.',
    ],
    'Transaction not found': [
        'Transactie niet gevonden.',
        'Transaction introuvable.',
    ],
    'Transaction not found or access denied': [
        'Deze transactie is niet gevonden of je hebt er geen toegang toe.',
        'Transaction introuvable ou accès refusé.',
    ],
    'Invalid price. Must be 0 or greater': [
        'De prijs moet 0 of hoger zijn.',
        'Le prix doit être égal ou supérieur à 0.',
    ],
    'Price must be a valid, non-negative number': [
        'De prijs moet 0 of hoger zijn.',
        'Le prix doit être égal ou supérieur à 0.',
    ],
    'Amount must be a positive number': [
        'Het bedrag moet hoger zijn dan 0.',
        'Le montant doit être supérieur à 0.',
    ],
    'Amount must be greater than 0': [
        'Het bedrag moet hoger zijn dan 0.',
        'Le montant doit être supérieur à 0.',
    ],
    'Date is required': [
        'Vul een datum in.',
        'Saisissez une date.',
    ],
    'Invalid date': [
        'Deze datum klopt niet.',
        'Cette date n’est pas valide.',
    ],
    'Invalid year': [
        'Dit jaar klopt niet.',
        'Cette année n’est pas valide.',
    ],
    'Category and description are required': [
        'Kies een categorie en vul een beschrijving in.',
        'Choisissez une catégorie et saisissez une description.',
    ],
    'Maximum 5 images allowed per report': [
        'Je kunt maximaal 5 afbeeldingen per melding toevoegen.',
        'Vous pouvez ajouter au maximum 5 images par signalement.',
    ],
    'Bug report not found': [
        'Melding niet gevonden.',
        'Signalement introuvable.',
    ],
    'Feedback text is required': [
        'Vul je feedback in.',
        'Saisissez votre commentaire.',
    ],
    'Text is required': [
        'Vul een tekst in.',
        'Saisissez un texte.',
    ],
    'Template not found': [
        'Sjabloon niet gevonden.',
        'Modèle introuvable.',
    ],
    'Maximum 100 collections allowed': [
        'Je kunt maximaal 100 collecties hebben.',
        'Vous pouvez avoir au maximum 100 collections.',
    ],
    'Maximum 100 general tasks allowed': [
        'Je kunt maximaal 100 algemene taken hebben.',
        'Vous pouvez avoir au maximum 100 tâches générales.',
    ],
    'Maximum 10 breeding lines allowed': [
        'Je kunt maximaal 10 foklijnen hebben.',
        'Vous pouvez avoir au maximum 10 lignées d’élevage.',
    ],
    'Contact not found': [
        'Contact niet gevonden.',
        'Contact introuvable.',
    ],
    'Contact must have at least one category': [
        'Kies minstens één categorie voor dit contact.',
        'Choisissez au moins une catégorie pour ce contact.',
    ],
    'At least one name (personal or breeder) is required': [
        'Vul minstens één naam in: een persoonlijke naam of een fokkersnaam.',
        'Saisissez au moins un nom : nom personnel ou nom d’élevage.',
    ],
    'Enclosure not found': [
        'Verblijf niet gevonden.',
        'Enclos introuvable.',
    ],
    'Enclosure name is required': [
        'Vul een naam voor het verblijf in.',
        'Saisissez un nom pour l’enclos.',
    ],
    'Task not found in this enclosure': [
        'Deze taak bestaat niet in dit verblijf.',
        'Cette tâche n’existe pas dans cet enclos.',
    ],
    'No enclosure is assigned to this animal': [
        'Dit dier heeft geen verblijf.',
        'Aucun enclos n’est attribué à cet animal.',
    ],
    'Assigned enclosure not found': [
        'Het verblijf van dit dier is niet gevonden.',
        'L’enclos de cet animal est introuvable.',
    ],
    'Name and type are required': [
        'Vul een naam en een type in.',
        'Saisissez un nom et un type.',
    ],
    'A room must have a parent building': [
        'Een kamer moet bij een gebouw horen.',
        'Une pièce doit appartenir à un bâtiment.',
    ],
    'Location not found': [
        'Locatie niet gevonden.',
        'Emplacement introuvable.',
    ],
    'Please fill in all required fields': [
        'Vul alle verplichte velden in.',
        'Remplissez tous les champs obligatoires.',
    ],
    'Please agree to all policy acknowledgements': [
        'Ga akkoord met alle voorwaarden.',
        'Acceptez toutes les conditions.',
    ],
    'Favorite not found': [
        'Favoriet niet gevonden.',
        'Favori introuvable.',
    ],
    'Cannot favorite yourself': [
        'Je kunt jezelf niet als favoriet toevoegen.',
        'Vous ne pouvez pas vous ajouter en favori.',
    ],
    'That dose is no longer pending': [
        'Deze dosis staat niet meer open.',
        'Cette dose n’est plus en attente.',
    ],
    'Cannot send message to yourself': [
        'Je kunt geen bericht naar jezelf sturen.',
        'Vous ne pouvez pas vous envoyer un message.',
    ],
    'You have disabled messages. Enable messages to send them': [
        'Je hebt berichten uitgezet. Zet ze aan om een bericht te sturen.',
        'Vous avez désactivé les messages. Activez-les pour en envoyer.',
    ],
    'This user has disabled messages': [
        'Deze gebruiker heeft berichten uitgezet.',
        'Cet utilisateur a désactivé les messages.',
    ],
    'Cannot send message to this user': [
        'Je kunt deze gebruiker geen bericht sturen.',
        'Vous ne pouvez pas envoyer de message à cet utilisateur.',
    ],
    'Message text or at least one image is required': [
        'Typ een bericht of voeg een afbeelding toe.',
        'Saisissez un message ou ajoutez une image.',
    ],
    'Message not found': [
        'Bericht niet gevonden.',
        'Message introuvable.',
    ],
    'Cannot block yourself': [
        'Je kunt jezelf niet blokkeren.',
        'Vous ne pouvez pas vous bloquer vous-même.',
    ],
    'Public profile not found': [
        'Openbaar profiel niet gevonden.',
        'Profil public introuvable.',
    ],
    'Notification not found': [
        'Melding niet gevonden.',
        'Notification introuvable.',
    ],
    'Notification already processed': [
        'Deze melding is al afgehandeld.',
        'Cette notification a déjà été traitée.',
    ],
    'Provide a breeder/user and/or an animal to search for': [
        'Vul een fokker of een dier in om te zoeken.',
        'Indiquez un éleveur ou un animal à rechercher.',
    ],
    'Creator not found': [
        'Fokker niet gevonden.',
        'Éleveur introuvable.',
    ],
    'Breeder not found': [
        'Fokker niet gevonden.',
        'Éleveur introuvable.',
    ],
    'You cannot rate yourself': [
        'Je kunt jezelf niet beoordelen.',
        'Vous ne pouvez pas vous évaluer vous-même.',
    ],
    'Score must be between 1 and 5': [
        'Geef een score van 1 tot en met 5.',
        'La note doit être comprise entre 1 et 5.',
    ],
    'User to be reported not found': [
        'De gebruiker die je wilt melden is niet gevonden.',
        'L’utilisateur à signaler est introuvable.',
    ],
    'Reported user not found': [
        'De gebruiker die je wilt melden is niet gevonden.',
        'L’utilisateur à signaler est introuvable.',
    ],
    'Animal to be reported not found': [
        'Het dier dat je wilt melden is niet gevonden.',
        'L’animal à signaler est introuvable.',
    ],
    'Not authorized to report this message': [
        'Je mag dit bericht niet melden.',
        'Vous n’êtes pas autorisé à signaler ce message.',
    ],
    'reason is required': [
        'Vul een reden in.',
        'Indiquez un motif.',
    ],
    'Invalid SimpleBreed profile URL or username': [
        'Deze SimpleBreed-link of gebruikersnaam klopt niet.',
        'Ce lien ou nom d’utilisateur SimpleBreed n’est pas valide.',
    ],
    'Could not parse the SimpleBreed profile page': [
        'Het SimpleBreed-profiel kan niet worden gelezen.',
        'Impossible de lire la page du profil SimpleBreed.',
    ],
    'No animals found on this SimpleBreed profile. The account may be private or empty': [
        'Er zijn geen dieren gevonden op dit SimpleBreed-profiel. Misschien is het account privé of leeg.',
        'Aucun animal trouvé sur ce profil SimpleBreed. Le compte est peut-être privé ou vide.',
    ],
    'No file uploaded. Attach a .json or .zip file as multipart field "file"': [
        'Kies een .json- of .zip-bestand.',
        'Choisissez un fichier .json ou .zip.',
    ],
    'Unsupported file type. Upload a .json, .zip, or .xlsx file': [
        'Dit bestandstype kan niet. Kies een .json-, .zip- of .xlsx-bestand.',
        'Type de fichier non pris en charge. Choisissez un fichier .json, .zip ou .xlsx.',
    ],
    'Top-level JSON must be an object with section keys (animals, litters, etc.)': [
        'Dit JSON-bestand heeft niet de juiste opbouw voor een import.',
        'Ce fichier JSON n’a pas la structure attendue pour une importation.',
    ],
    'No files uploaded. Attach animals and/or breedingrecords CSV files': [
        'Kies een CSV-bestand met dieren of fokgegevens.',
        'Choisissez un fichier CSV d’animaux ou de données d’élevage.',
    ],
    'No files uploaded. Attach animals and/or breedingpairs CSV files': [
        'Kies een CSV-bestand met dieren of koppels.',
        'Choisissez un fichier CSV d’animaux ou de couples.',
    ],
    'species is required when importing animals': [
        'Kies een diersoort voordat je dieren importeert.',
        'Choisissez une espèce avant d’importer des animaux.',
    ],
    'Export failed': [
        'Het exporteren is mislukt.',
        'L’exportation a échoué.',
    ],
    'Template export failed': [
        'Het downloaden van het sjabloon is mislukt.',
        'Le téléchargement du modèle a échoué.',
    ],
    'Supply item not found': [
        'Voorraadartikel niet gevonden.',
        'Article de stock introuvable.',
    ],
    'Choose a litter or an animal to use this supply for': [
        'Kies een nest of een dier waarvoor je dit gebruikt.',
        'Choisissez une portée ou un animal pour lequel utiliser cet article.',
    ],
    'Usage entry not found': [
        'Dit gebruik is niet gevonden.',
        'Cette utilisation est introuvable.',
    ],
    'This animal already has a pending transfer request': [
        'Voor dit dier staat al een overdrachtsverzoek open.',
        'Une demande de transfert est déjà en attente pour cet animal.',
    ],
    'Transfer not found': [
        'Overdracht niet gevonden.',
        'Transfert introuvable.',
    ],
    'You are not authorized to accept this transfer': [
        'Je mag deze overdracht niet accepteren.',
        'Vous n’êtes pas autorisé à accepter ce transfert.',
    ],
    'You are not authorized to decline this transfer': [
        'Je mag deze overdracht niet afwijzen.',
        'Vous n’êtes pas autorisé à refuser ce transfert.',
    ],
    'You are not authorized to withdraw this transfer': [
        'Je mag deze overdracht niet intrekken.',
        'Vous n’êtes pas autorisé à retirer ce transfert.',
    ],
    'Transfer has already been responded to': [
        'Deze overdracht is al beantwoord.',
        'Ce transfert a déjà reçu une réponse.',
    ],
    'Only pending transfers can be withdrawn': [
        'Je kunt alleen een overdracht intrekken die nog openstaat.',
        'Seuls les transferts en attente peuvent être retirés.',
    ],
    'This animal has no original breeder/owner to return to': [
        'Dit dier heeft geen oorspronkelijke fokker of eigenaar om naar terug te gaan.',
        'Cet animal n’a pas d’éleveur ou de propriétaire d’origine à qui le rendre.',
    ],
    'At least one animal must be provided': [
        'Kies minstens één dier.',
        'Choisissez au moins un animal.',
    ],
    'Recipient user not found': [
        'De ontvanger is niet gevonden.',
        'Destinataire introuvable.',
    ],
    'Sender cannot be the same as recipient': [
        'Je kunt een dier niet aan jezelf overdragen.',
        'Vous ne pouvez pas vous transférer un animal à vous-même.',
    ],
    'No pending transfers found in this batch': [
        'Er staan geen overdrachten meer open in deze groep.',
        'Aucun transfert en attente dans ce lot.',
    ],
    'At least one species is required': [
        'Kies minstens één diersoort.',
        'Choisissez au moins une espèce.',
    ],
    'Waitlist entry not found': [
        'Deze plek op de wachtlijst is niet gevonden.',
        'Cette inscription sur la liste d’attente est introuvable.',
    ],
    'Push notifications are not configured on this server': [
        'Pushberichten zijn niet ingesteld op de server.',
        'Les notifications push ne sont pas configurées sur le serveur.',
    ],
    "Enter a name and a date for the show": [
        "Vul een naam en een datum voor de show in.",
        "Indiquez un nom et une date pour l’exposition.",
    ],
    "The end date cannot be before the start date": [
        "De laatste dag kan niet vóór de eerste dag liggen.",
        "Le dernier jour ne peut pas être antérieur au premier.",
    ],
    "A show can last 31 days at most": [
        "Een show kan maximaal 31 dagen duren.",
        "Une exposition peut durer 31 jours au maximum.",
    ],
    "The entry deadline cannot be after the show": [
        "De laatste inschrijfdag kan niet na het begin van de show liggen.",
        "La fin des inscriptions ne peut pas être postérieure au début de l’exposition.",
    ],
    "Show not found": [
        "Deze show bestaat niet (meer).",
        "Cette exposition n’existe pas ou plus.",
    ],
    "Something went wrong while saving or loading the show": [
        "Er ging iets mis bij het opslaan of laden van de show.",
        "Une erreur est survenue lors de l’enregistrement ou du chargement de l’exposition.",
    ],
    "Show deleted": [
        "De show is verwijderd.",
        "L’exposition a été supprimée.",
    ],
    "Breeding line not found": [
        "Deze foklijn bestaat niet (meer).",
        "Cette lignée n’existe pas ou plus.",
    ],
    "The breeding line report could not be made": [
        "Het foklijnrapport kon niet worden gemaakt.",
        "Le bilan de lignée n’a pas pu être établi.",
    ],
    "Choose a male and a female": [
        "Kies een mannetje en een vrouwtje.",
        "Choisissez un mâle et une femelle.",
    ],
    "You can only use animals from your own records": [
        "Je kunt alleen dieren uit je eigen administratie gebruiken.",
        "Vous ne pouvez utiliser que les animaux de vos propres fiches.",
    ],
    "Both animals must be the same species": [
        "Beide dieren moeten van dezelfde diersoort zijn.",
        "Les deux animaux doivent être de la même espèce.",
    ],
    "You already saved this pair": [
        "Je hebt dit koppel al bewaard.",
        "Vous avez déjà enregistré ce couple.",
    ],
    "You can save up to 200 trial pairs. Delete some first": [
        "Je kunt maximaal 200 proefkoppels bewaren. Verwijder er eerst een paar.",
        "Vous pouvez enregistrer jusqu’à 200 couples à l’essai. Supprimez-en d’abord quelques-uns.",
    ],
    "Something went wrong with the trial pairs": [
        "Er ging iets mis met de proefkoppels.",
        "Un problème est survenu avec les couples à l’essai.",
    ],
    "Trial pair not found": [
        "Dit proefkoppel bestaat niet (meer).",
        "Ce couple à l’essai n’existe pas ou plus.",
    ],
    "Trial pair deleted": [
        "Proefkoppel verwijderd.",
        "Couple à l’essai supprimé.",
    ],
    "Too many or invalid pairs": [
        "Te veel of ongeldige koppels.",
        "Trop de couples ou couples non valides.",
    ],
    "This account is going to be deleted. Sign in again if you want to keep it": [
        "Dit account wordt verwijderd. Log opnieuw in als je het wilt houden.",
        "Ce compte va être supprimé. Reconnectez-vous si vous souhaitez le conserver.",
    ],
    "Failed to delete account": [
        "Het account kon niet worden verwijderd.",
        "Le compte n’a pas pu être supprimé.",
    ],
    'Network Error': [
        'Geen verbinding met de server. Controleer je internetverbinding.',
        'Impossible de joindre le serveur. Vérifiez votre connexion Internet.',
    ],
};

// Sentences with a variable part; {1} and {2} are the captured groups.
export const SERVER_MESSAGE_PATTERNS = [
    [/^Merged "(.+)" into "(.+)"$/, '"{1}" is samengevoegd met "{2}".', '« {1} » a été fusionné avec « {2} ».'],
    [/^Animal (\S+) already has a pending transfer request$/, 'Voor dier {1} staat al een overdrachtsverzoek open.', 'Une demande de transfert est déjà en attente pour l’animal {1}.'],
    [/^Cannot convert (.+) to the inventory unit (.+)\. Choose compatible units$/, '{1} kan niet worden omgerekend naar {2}, de eenheid van je voorraad. Kies eenheden die bij elkaar passen.', 'Impossible de convertir {1} en {2}, l’unité de votre stock. Choisissez des unités compatibles.'],
    [/^Collection name too long: (.+)$/, 'De naam van deze collectie is te lang: {1}', 'Le nom de cette collection est trop long : {1}'],
    [/^Could not parse file: (.+)$/, 'Het bestand kan niet worden gelezen: {1}', 'Impossible de lire le fichier : {1}'],
    [/^Failed to parse CSV: (.+)$/, 'Het CSV-bestand kan niet worden gelezen: {1}', 'Impossible de lire le fichier CSV : {1}'],
    [/^(.+) already has gestation and weaning values$/, '{1} heeft al waarden voor draagtijd en spenen.', '{1} a déjà des valeurs de gestation et de sevrage.'],
    [/^This dose has already been snoozed (\d+) times$/, 'Deze dosis is al {1} keer uitgesteld.', 'Cette dose a déjà été reportée {1} fois.'],
    [/^Please wait (\d+) more seconds before resending$/, 'Wacht nog {1} seconden voordat je de code opnieuw laat versturen.', 'Patientez encore {1} secondes avant de renvoyer le code.'],
    [/^Species "(.+)" already exists$/, 'De diersoort "{1}" bestaat al.', 'L’espèce « {1} » existe déjà.'],
    [/^Cannot have more than (\d+) custom fields$/, 'Je kunt maximaal {1} eigen velden hebben.', 'Vous pouvez avoir au maximum {1} champs personnalisés.'],
    [/^Custom field title '(.+)' exceeds 100 character limit$/, 'De titel "{1}" is te lang (maximaal 100 tekens).', 'Le titre « {1} » est trop long (100 caractères maximum).'],
    [/^Custom field '(.+)' value exceeds 2000 character limit$/, 'De tekst bij "{1}" is te lang (maximaal 2000 tekens).', 'Le texte de « {1} » est trop long (2000 caractères maximum).'],
    [/^Breeder info field '.+' exceeds 2000 character limit$/, 'Een van je profielteksten is te lang (maximaal 2000 tekens).', 'Un des textes de votre profil est trop long (2000 caractères maximum).'],
    [/^Cannot assign \w+ animals to an enclosure$/, 'Een dier met deze status kan niet in een verblijf worden geplaatst.', 'Un animal ayant ce statut ne peut pas être placé dans un enclos.'],
    // Axios' own text when the server sends no message
    [/^Request failed with status code (\d+)$/, 'De aanvraag is mislukt (code {1}).', 'La demande a échoué (code {1}).'],
];

// "Failed to fetch ...", "Internal server error": technical descriptions of a fault on the server.
export const SERVER_FAULT = [
    'Er ging iets mis op de server. Probeer het later opnieuw.',
    'Une erreur est survenue sur le serveur. Veuillez réessayer plus tard.',
];
