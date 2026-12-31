// Texts that are looked up by their exact English sentence. Loaded together with the locale file.
export default {
    // Messages from the backend, without the final full stop (see utils/serverMessage.js)
    server: {
        "Choose at least one part of the calendar": "Choisissez au moins un élément du calendrier.",
        "Choose at least one filter first": "Choisissez d’abord au moins un filtre.",
        "You have already saved this search": "Vous avez déjà enregistré cette recherche.",
        "You can save at most 10 searches": "Vous pouvez enregistrer 10 recherches au maximum.",
        "This search no longer exists": "Cette recherche n’existe plus.",
        "Fill in the name of the sitter": "Indiquez le nom de la personne qui garde vos animaux.",
        "Choose a first and a last day": "Choisissez un premier et un dernier jour.",
        "The last day is in the past": "Le dernier jour est déjà passé.",
        "A link can be used for at most 90 days": "Un lien peut être valable 90 jours au maximum.",
        "Choose at least one enclosure": "Choisissez au moins un enclos.",
        "This link no longer exists": "Ce lien n’existe plus.",
        "You can have at most 10 active links": "Vous pouvez avoir 10 liens actifs au maximum.",
        "This link has been stopped": "Ce lien a été arrêté.",
        "This link no longer works. Ask the owner of the animals for a new one": "Ce lien ne fonctionne plus. Demandez-en un nouveau au propriétaire des animaux.",
        "You can only tick things off on the day itself": "Vous pouvez seulement cocher le jour même.",
        "This task has been changed. Look at the list again": "Cette tâche a changé. Regardez à nouveau la liste.",
        "It is too early for this dose": "Il est trop tôt pour cette dose.",
        "Write a message first": "Écrivez d’abord un message.",
        "You have sent a lot of messages today. Call the owner if it is urgent": "Vous avez déjà envoyé beaucoup de messages aujourd’hui. Appelez le propriétaire si c’est urgent.",
        "Choose a CSV or Excel file":
            "Choisissez un fichier CSV ou Excel.",
        "No rows were found in this file. The first row must have the names of the columns":
            "Aucune ligne n’a été trouvée dans ce fichier. La première ligne doit contenir les noms des colonnes.",
        "This file is too large. The maximum is 5 MB":
            "Ce fichier est trop volumineux. Le maximum est de 5 Mo.",
        "The file could not be read":
            "Le fichier n’a pas pu être lu.",
        "The import could not be checked. Try again":
            "L’importation n’a pas pu être vérifiée. Réessayez.",
        "The import stopped halfway. You can start it again: animals that were already added are skipped":
            "L’importation s’est arrêtée en cours de route. Vous pouvez la relancer : les animaux déjà ajoutés sont ignorés.",
        "Login failed. Please check your email and password, and try again. If the user counter does not show a count, server might be down for maintenance":
            "La connexion a échoué. Vérifiez votre adresse e-mail et votre mot de passe, puis réessayez. Si le compteur d’utilisateurs n’affiche aucun nombre, le serveur est peut-être en maintenance.",
        "System is under maintenance. Please check back later":
            "Le système est en maintenance. Veuillez réessayer plus tard.",
        "Login blocked: This IP address has been banned from accessing your account":
            "Connexion bloquée : cette adresse IP n’a plus accès à votre compte.",
        "This IP address has been banned from creating accounts":
            "Cette adresse IP ne peut plus créer de compte.",
        "Invalid credentials: User not found":
            "Aucun compte ne correspond à ces identifiants.",
        "Invalid credentials: Password reset required":
            "Vous devez d’abord réinitialiser votre mot de passe.",
        "Invalid credentials: Password mismatch":
            "Le mot de passe est incorrect.",
        "Invalid email format":
            "Cette adresse e-mail n’est pas valide.",
        "User not found":
            "Utilisateur introuvable.",
        "User profile not found":
            "Profil utilisateur introuvable.",
        "Email, password, and personal name are required":
            "Saisissez votre adresse e-mail, votre mot de passe et votre nom.",
        "Email, password, and personal name are required for registration":
            "Saisissez votre adresse e-mail, votre mot de passe et votre nom.",
        "Email and verification code are required":
            "Saisissez votre adresse e-mail et le code de vérification.",
        "Email is required":
            "Saisissez votre adresse e-mail.",
        "Email and password are required for login":
            "Saisissez votre adresse e-mail et votre mot de passe.",
        "Email, token, and new password are required":
            "Des informations manquent. Rouvrez le lien reçu par e-mail et saisissez un nouveau mot de passe.",
        "No pending verification found for this email":
            "Aucune vérification en attente pour cette adresse e-mail.",
        "Email already in use":
            "Cette adresse e-mail est déjà utilisée.",
        "Email address is already in use":
            "Cette adresse e-mail est déjà utilisée.",
        "Email address is already in use by another account":
            "Cette adresse e-mail est déjà utilisée par un autre compte.",
        "Email already registered and verified":
            "Cette adresse e-mail est déjà enregistrée et vérifiée.",
        "Email already verified":
            "Cette adresse e-mail est déjà vérifiée.",
        "Enter the 6-digit verification code":
            "Saisissez le code de vérification à 6 chiffres.",
        "Failed to change password":
            "Impossible de modifier le mot de passe.",
        "Password must be at least 6 characters long":
            "Le mot de passe doit contenir au moins 6 caractères.",
        "Password is required":
            "Saisissez votre mot de passe.",
        "Password required":
            "Saisissez votre mot de passe.",
        "Invalid password":
            "Le mot de passe est incorrect.",
        "2FA not enabled for this account":
            "La vérification en deux étapes n’est pas activée pour ce compte.",
        "2FA code is required":
            "Saisissez le code de vérification.",
        "No valid 2FA code found. Please request a new code":
            "Aucun code de vérification valide. Demandez un nouveau code.",
        "Invalid 2FA code":
            "Le code de vérification est incorrect.",
        "New email address is required":
            "Saisissez une nouvelle adresse e-mail.",
        "New email must be different from current email":
            "La nouvelle adresse e-mail doit être différente de l’actuelle.",
        "If the email exists, a reset link has been sent":
            "Si cette adresse e-mail existe, un lien de réinitialisation a été envoyé.",
        "Invalid or expired reset token":
            "Le lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.",
        "Invalid reset token":
            "Le lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.",
        "Enter a valid recovery email address":
            "Saisissez une adresse e-mail de récupération valide.",
        "Recovery email must be different from your sign-in email":
            "L’adresse de récupération doit être différente de votre adresse de connexion.",
        "Current password is required":
            "Saisissez votre mot de passe actuel.",
        "Current password is incorrect":
            "Votre mot de passe actuel est incorrect.",
        "Request a recovery email verification code first":
            "Demandez d’abord un code de vérification pour l’adresse de récupération.",
        "Recovery email verification code has expired. Request a new code":
            "Le code de vérification a expiré. Demandez-en un nouveau.",
        "Too many incorrect codes. Request a new verification code":
            "Trop de codes incorrects. Demandez un nouveau code de vérification.",
        "Invalid recovery email verification code":
            "Le code de vérification est incorrect.",
        "A verification code has been sent to the recovery email address":
            "Un code de vérification a été envoyé à l’adresse de récupération.",
        "Verification code has expired":
            "Le code de vérification a expiré.",
        "Invalid verification code":
            "Le code de vérification est incorrect.",
        "Invalid code format. Must be 6 digits":
            "Le code doit comporter 6 chiffres.",
        "No valid verification code found. Please request a new one":
            "Aucun code de vérification valide. Demandez-en un nouveau.",
        "Too many failed attempts. Please request a new code":
            "Trop de tentatives échouées. Demandez un nouveau code.",
        "Too many attempts. Please wait a while and try again":
            "Trop de tentatives. Patientez un peu puis réessayez.",
        "Too many attempts. Code blocked":
            "Trop de tentatives. Le code est bloqué.",
        "Please wait before requesting a new code":
            "Patientez avant de demander un nouveau code.",
        "No code to resend. Please request a new code":
            "Aucun code à renvoyer. Demandez-en un nouveau.",
        "Code resend not available yet":
            "Le renvoi du code n’est pas encore possible.",
        "Too many resend attempts":
            "Le code a été renvoyé trop de fois.",
        "Maximum resend attempts exceeded. Please try again later":
            "Le code a été renvoyé trop de fois. Réessayez plus tard.",
        "Not authorized":
            "Vous n’avez pas l’autorisation de faire cela.",
        "Admin access required":
            "Réservé aux administrateurs.",
        "Admin or moderator access required":
            "Réservé aux administrateurs et modérateurs.",
        "Animal not found":
            "Animal introuvable.",
        "Public animal not found":
            "Cet animal n’est pas public ou n’existe plus.",
        "One or both animals not found":
            "Un des animaux ou les deux sont introuvables.",
        "Could not find one or both animals, or you do not own them":
            "Un des animaux ou les deux sont introuvables ou ne vous appartiennent pas.",
        "Animal not found or you do not have permission to view it":
            "Animal introuvable, ou vous n’êtes pas autorisé à le voir.",
        "Animal not found or you do not have permission to view its logs":
            "Animal introuvable, ou vous n’êtes pas autorisé à le voir.",
        "Animal not found or you do not have permission to edit it":
            "Animal introuvable, ou vous n’êtes pas autorisé à le modifier.",
        "Animal not found or you do not have permission to delete it":
            "Animal introuvable, ou vous n’êtes pas autorisé à le supprimer.",
        "Animal not found or access denied":
            "Animal introuvable ou accès refusé.",
        "Animal not found or does not belong to user":
            "Cet animal est introuvable ou ne vous appartient pas.",
        "Animal not found or user does not own this animal":
            "Cet animal est introuvable ou ne vous appartient pas.",
        "Animal not found or does not own this animal":
            "Cet animal est introuvable ou ne vous appartient pas.",
        "Animal not found or you do not own this animal":
            "Cet animal est introuvable ou ne vous appartient pas.",
        "Animal not found or you are not the owner":
            "Cet animal est introuvable ou ne vous appartient pas.",
        "Animal not found or you are not the current owner":
            "Cet animal est introuvable ou ne vous appartient pas.",
        "Some animals were not found or you are not the owner":
            "Certains animaux sont introuvables ou ne vous appartiennent pas.",
        "Feeding quantity must be a positive number":
            "La quantité de nourriture doit être supérieure à 0.",
        "Parents must be the same species":
            "Les parents doivent être de la même espèce.",
        "Name is required":
            "Saisissez un nom.",
        "Species is required":
            "Choisissez une espèce.",
        "Species name is required":
            "Saisissez le nom de l’espèce.",
        "Species already exists":
            "Cette espèce existe déjà.",
        "Name and category are required":
            "Saisissez un nom et une catégorie.",
        "One of these animals has a pending transfer request. Withdraw it before merging":
            "Une demande de transfert est en attente pour l’un de ces animaux. Retirez-la avant de les fusionner.",
        "This animal was transferred to you by someone else and cannot be removed by merging. Keep this one instead":
            "Cet animal vous a été transféré par une autre personne et ne peut pas être supprimé par fusion. Conservez plutôt celui-ci.",
        "These animals have changed in the meantime. Compare them again":
            "Ces animaux ont été modifiés entre-temps. Comparez-les à nouveau.",
        "Failed to compare animals":
            "La comparaison des animaux a échoué.",
        "These animals are recorded as parent and offspring, so they cannot be merged":
            "Ces animaux sont enregistrés comme parent et petit ; ils ne peuvent donc pas être fusionnés.",
        "This animal has a pending transfer request. Withdraw it before deleting":
            "Une demande de transfert est en attente pour cet animal. Retirez-la avant de le supprimer.",
        "You received this animal from someone else, so you cannot delete it. You can return it, pass it on or archive it":
            "Vous avez reçu cet animal de quelqu’un d’autre : vous ne pouvez pas le supprimer. Vous pouvez le rendre, le transmettre ou l’archiver.",
        "Transfer type is invalid":
            "Ce type de transfert n’existe pas.",
        "This animal has changed owner in the meantime":
            "Cet animal a changé de propriétaire entre-temps.",
        "Animal not found or you did not make its profile":
            "Animal introuvable, ou vous n’avez pas créé sa fiche.",
        "The current owner no longer has an account":
            "Le propriétaire actuel n’a plus de compte.",
        "The person you got this animal from no longer has an account":
            "La personne de qui vous avez reçu cet animal n’a plus de compte.",
        "You are not authorized to send a reminder for this transfer":
            "Vous ne pouvez pas envoyer de rappel pour ce transfert.",
        "You can send one reminder per day":
            "Vous pouvez envoyer un rappel par jour.",
        "Invalid transfer request":
            "Cette demande de transfert n’est pas valide.",
        "Internal server error while handling the transfer":
            "Une erreur est survenue lors du transfert. Veuillez réessayer plus tard.",
        "Not authorized to recall this animal":
            "Vous n’êtes pas autorisé à récupérer cet animal.",
        "Original owner profile not found":
            "Le profil du propriétaire d’origine est introuvable.",
        "You cannot hide animals you own. Use delete instead":
            "Vous ne pouvez pas masquer vos propres animaux. Supprimez l’animal à la place.",
        "You do not have view-only access to this animal":
            "Vous n’avez pas d’accès en lecture seule à cet animal.",
        "Social media URL too long":
            "Le lien vers votre réseau social est trop long.",
        "Litter not found":
            "Portée introuvable.",
        "Not your litter":
            "Cette portée ne vous appartient pas.",
        "Litter not found or access denied":
            "Portée introuvable ou accès refusé.",
        "Litter not found or does not belong to user":
            "Cette portée est introuvable ou ne vous appartient pas.",
        "Litter not found or user does not own this litter":
            "Cette portée est introuvable ou ne vous appartient pas.",
        "Maximum of 5 images per litter":
            "Vous pouvez ajouter au maximum 5 images par portée.",
        "Image too large (maximum 500 KB). Please pick a smaller image or crop it first":
            "L’image est trop volumineuse (500 Ko maximum). Choisissez-en une plus petite ou recadrez-la.",
        "Invalid image file":
            "Ce fichier n’est pas une image valide.",
        "No image file provided":
            "Choisissez une image.",
        "Image not found":
            "Image introuvable.",
        "No file uploaded":
            "Choisissez un fichier.",
        "File upload error":
            "L’envoi du fichier a échoué.",
        "Upload failed":
            "L’envoi a échoué.",
        "Upload to storage failed":
            "L’envoi a échoué.",
        "Document upload failed":
            "L’envoi du document a échoué.",
        "Document upload to storage failed":
            "L’envoi du document a échoué.",
        "Uploaded file exceeds 5MB limit. Please compress the image or choose a smaller file":
            "Le fichier dépasse 5 Mo. Compressez l’image ou choisissez un fichier plus petit.",
        "Unsupported file type. Only PNG and JPEG images are allowed":
            "Type de fichier non pris en charge. Utilisez une image PNG ou JPEG.",
        "Files must be 5 MB or smaller":
            "Les fichiers ne doivent pas dépasser 5 Mo.",
        "Could not read the uploaded file":
            "Impossible de lire le fichier.",
        "That file does not look like a valid image or PDF":
            "Ce fichier n’est pas une image ou un PDF valide.",
        "Private file storage is not set up yet, so files cannot be attached":
            "Impossible de joindre des fichiers : le stockage n’est pas encore configuré.",
        "Attachment not found":
            "Pièce jointe introuvable.",
        "The stored file could not be found":
            "Le fichier enregistré est introuvable.",
        "This older attachment is not stored privately. Please re-attach it":
            "Cette ancienne pièce jointe n’est pas stockée de façon privée. Ajoutez-la de nouveau.",
        "Transaction not found":
            "Transaction introuvable.",
        "Transaction not found or access denied":
            "Transaction introuvable ou accès refusé.",
        "Invalid price. Must be 0 or greater":
            "Le prix doit être égal ou supérieur à 0.",
        "Price must be a valid, non-negative number":
            "Le prix doit être égal ou supérieur à 0.",
        "Amount must be a positive number":
            "Le montant doit être supérieur à 0.",
        "Amount must be greater than 0":
            "Le montant doit être supérieur à 0.",
        "Date is required":
            "Saisissez une date.",
        "Invalid date":
            "Cette date n’est pas valide.",
        "Invalid year":
            "Cette année n’est pas valide.",
        "Category and description are required":
            "Choisissez une catégorie et saisissez une description.",
        "Maximum 5 images allowed per report":
            "Vous pouvez ajouter au maximum 5 images par signalement.",
        "Bug report not found":
            "Signalement introuvable.",
        "Feedback text is required":
            "Saisissez votre commentaire.",
        "Text is required":
            "Saisissez un texte.",
        "Template not found":
            "Ce modèle est introuvable.",
        "Maximum 100 collections allowed":
            "Vous pouvez avoir au maximum 100 collections.",
        "Maximum 100 general tasks allowed":
            "Vous pouvez avoir au maximum 100 tâches générales.",
        "Maximum 10 breeding lines allowed":
            "Vous pouvez avoir au maximum 10 lignées d’élevage.",
        "Contact not found":
            "Contact introuvable.",
        "Contact must have at least one category":
            "Choisissez au moins une catégorie pour ce contact.",
        "At least one name (personal or breeder) is required":
            "Saisissez au moins un nom : nom personnel ou nom d’élevage.",
        "Enclosure not found":
            "Enclos introuvable.",
        "Enclosure name is required":
            "Saisissez un nom pour l’enclos.",
        "Task not found in this enclosure":
            "Cette tâche n’existe pas dans cet enclos.",
        "No enclosure is assigned to this animal":
            "Aucun enclos n’est attribué à cet animal.",
        "Assigned enclosure not found":
            "L’enclos de cet animal est introuvable.",
        "Name and type are required":
            "Saisissez un nom et un type.",
        "A room must have a parent building":
            "Une pièce doit appartenir à un bâtiment.",
        "Location not found":
            "Emplacement introuvable.",
        "Please fill in all required fields":
            "Remplissez tous les champs obligatoires.",
        "Please agree to all policy acknowledgements":
            "Acceptez toutes les conditions.",
        "Favorite not found":
            "Favori introuvable.",
        "Cannot favorite yourself":
            "Vous ne pouvez pas vous ajouter en favori.",
        "That dose is no longer pending":
            "Cette dose n’est plus en attente.",
        "Cannot send message to yourself":
            "Vous ne pouvez pas vous envoyer un message.",
        "You have disabled messages. Enable messages to send them":
            "Vous avez désactivé les messages. Activez-les pour en envoyer.",
        "This user has disabled messages":
            "Cet utilisateur a désactivé les messages.",
        "Cannot send message to this user":
            "Vous ne pouvez pas envoyer de message à cet utilisateur.",
        "Message text or at least one image is required":
            "Saisissez un message ou ajoutez une image.",
        "Message not found":
            "Message introuvable.",
        "Cannot block yourself":
            "Vous ne pouvez pas vous bloquer vous-même.",
        "Public profile not found":
            "Profil public introuvable.",
        "Notification not found":
            "Notification introuvable.",
        "Notification already processed":
            "Cette notification a déjà été traitée.",
        "Provide a breeder/user and/or an animal to search for":
            "Indiquez un éleveur ou un animal à rechercher.",
        "Creator not found":
            "Éleveur introuvable.",
        "Breeder not found":
            "Éleveur introuvable.",
        "You cannot rate yourself":
            "Vous ne pouvez pas vous évaluer vous-même.",
        "Score must be between 1 and 5":
            "La note doit être comprise entre 1 et 5.",
        "User to be reported not found":
            "L’utilisateur à signaler est introuvable.",
        "Reported user not found":
            "L’utilisateur à signaler est introuvable.",
        "Animal to be reported not found":
            "L’animal à signaler est introuvable.",
        "Not authorized to report this message":
            "Vous n’êtes pas autorisé à signaler ce message.",
        "reason is required":
            "Indiquez un motif.",
        "Invalid SimpleBreed profile URL or username":
            "Ce lien ou nom d’utilisateur SimpleBreed n’est pas valide.",
        "Could not parse the SimpleBreed profile page":
            "Impossible de lire la page du profil SimpleBreed.",
        "No animals found on this SimpleBreed profile. The account may be private or empty":
            "Aucun animal trouvé sur ce profil SimpleBreed. Le compte est peut-être privé ou vide.",
        "No file uploaded. Attach a .json or .zip file as multipart field \"file\"":
            "Choisissez un fichier .json ou .zip.",
        "Unsupported file type. Upload a .json, .zip, or .xlsx file":
            "Type de fichier non pris en charge. Choisissez un fichier .json, .zip ou .xlsx.",
        "Top-level JSON must be an object with section keys (animals, litters, etc.)":
            "Ce fichier JSON n’a pas la structure attendue pour une importation.",
        "No files uploaded. Attach animals and/or breedingrecords CSV files":
            "Choisissez un fichier CSV d’animaux ou de données d’élevage.",
        "No files uploaded. Attach animals and/or breedingpairs CSV files":
            "Choisissez un fichier CSV d’animaux ou de couples.",
        "species is required when importing animals":
            "Choisissez une espèce avant d’importer des animaux.",
        "Export failed":
            "L’exportation a échoué.",
        "Template export failed":
            "Le téléchargement du modèle a échoué.",
        "Supply item not found":
            "Article de stock introuvable.",
        "Choose a litter or an animal to use this supply for":
            "Choisissez une portée ou un animal pour lequel utiliser cet article.",
        "Usage entry not found":
            "Cette utilisation est introuvable.",
        "The share must be a whole number from 1 to 100":
            "La part doit être un nombre entier de 1 à 100.",
        "To give the whole animal away, use a transfer":
            "Pour donner l’animal entier, utilisez le transfert.",
        "This person does not have such a large share":
            "Cette personne ne possède pas une part aussi importante.",
        "This contract is not valid":
            "Ce contrat n’est pas valide.",
        "Choose only one agreement about breeding":
            "Choisissez un seul accord sur la reproduction.",
        "Your own text is too long":
            "Votre propre texte est trop long.",
        "Tick at least one agreement or write your own text":
            "Cochez au moins un accord ou écrivez votre propre texte.",
        "Contract not found":
            "Ce contrat est introuvable.",
        "Give the template a name":
            "Donnez un nom au modèle.",
        "You can save up to 50 templates. Delete some first":
            "Vous pouvez enregistrer jusqu’à 50 modèles. Supprimez-en d’abord quelques-uns.",
        "A contract goes with this animal. Read it first; then you can agree. Do you not see the contract? Update the app":
            "Un contrat accompagne cet animal. Lisez-le d’abord ; vous pourrez ensuite l’accepter. Vous ne voyez pas le contrat ? Mettez l’application à jour.",
        "The other owners have to agree first":
            "Les autres propriétaires doivent d’abord donner leur accord.",
        "The shares of this animal have changed in the meantime":
            "Les parts de cet animal ont changé entre-temps.",
        "This animal is shared with someone else. Stop sharing it first":
            "Cet animal est partagé avec quelqu’un d’autre. Arrêtez d’abord le partage.",
        "This animal is shared with someone else. Stop sharing it first, or keep this one instead":
            "Cet animal est partagé avec quelqu’un d’autre. Arrêtez d’abord le partage, ou conservez plutôt celui-ci.",
        "This animal is not shared any more":
            "Cet animal n’est plus partagé.",
        "Fill in a valid amount and date":
            "Indiquez un montant et une date valides.",
        "There is nothing left to settle with this person":
            "Il n’y a plus rien à régler avec cette personne.",
        "Something went wrong. Please try again":
            "Une erreur est survenue. Veuillez réessayer.",
        "This animal already has a pending transfer request":
            "Une demande de transfert est déjà en attente pour cet animal.",
        "Transfer not found":
            "Transfert introuvable.",
        "You are not authorized to accept this transfer":
            "Vous n’êtes pas autorisé à accepter ce transfert.",
        "You are not authorized to decline this transfer":
            "Vous n’êtes pas autorisé à refuser ce transfert.",
        "You are not authorized to withdraw this transfer":
            "Vous n’êtes pas autorisé à retirer ce transfert.",
        "Transfer has already been responded to":
            "Ce transfert a déjà reçu une réponse.",
        "Only pending transfers can be withdrawn":
            "Seuls les transferts en attente peuvent être retirés.",
        "This animal has no original breeder/owner to return to":
            "Cet animal n’a pas d’éleveur ou de propriétaire d’origine à qui le rendre.",
        "At least one animal must be provided":
            "Choisissez au moins un animal.",
        "Recipient user not found":
            "Destinataire introuvable.",
        "Sender cannot be the same as recipient":
            "Vous ne pouvez pas vous transférer un animal à vous-même.",
        "No pending transfers found in this batch":
            "Aucun transfert en attente dans ce lot.",
        "At least one species is required":
            "Choisissez au moins une espèce.",
        "Waitlist entry not found":
            "Cette inscription sur la liste d’attente est introuvable.",
        "Push notifications are not configured on this server":
            "Les notifications push ne sont pas configurées sur le serveur.",
        "Enter a name and a date for the show":
            "Indiquez un nom et une date pour l’exposition.",
        "The end date cannot be before the start date":
            "Le dernier jour ne peut pas être antérieur au premier.",
        "A show can last 31 days at most":
            "Une exposition peut durer 31 jours au maximum.",
        "The entry deadline cannot be after the show":
            "La fin des inscriptions ne peut pas être postérieure au début de l’exposition.",
        "Show not found":
            "Cette exposition n’existe pas ou plus.",
        "Something went wrong while saving or loading the show":
            "Une erreur est survenue lors de l’enregistrement ou du chargement de l’exposition.",
        "Show deleted":
            "L’exposition a été supprimée.",
        "Breeding line not found":
            "Cette lignée n’existe pas ou plus.",
        "The list could not be loaded":
            "La liste n’a pas pu être chargée.",
        "Choose a reason and at least one animal":
            "Choisissez un motif et au moins un animal.",
        "The reason could not be saved":
            "Le motif n’a pas pu être enregistré.",
        "The breeding line report could not be made":
            "Le bilan de lignée n’a pas pu être établi.",
        "Choose a male and a female":
            "Choisissez un mâle et une femelle.",
        "You can only use animals from your own records":
            "Vous ne pouvez utiliser que les animaux de vos propres fiches.",
        "Both animals must be the same species":
            "Les deux animaux doivent être de la même espèce.",
        "You already saved this pair":
            "Vous avez déjà enregistré ce couple.",
        "You can save up to 200 trial pairs. Delete some first":
            "Vous pouvez enregistrer jusqu’à 200 couples à l’essai. Supprimez-en d’abord quelques-uns.",
        "Something went wrong with the trial pairs":
            "Un problème est survenu avec les couples à l’essai.",
        "Trial pair not found":
            "Ce couple à l’essai n’existe pas ou plus.",
        "Trial pair deleted":
            "Couple à l’essai supprimé.",
        "Too many or invalid pairs":
            "Trop de couples ou couples non valides.",
        "This account is going to be deleted. Sign in again if you want to keep it":
            "Ce compte va être supprimé. Reconnectez-vous si vous souhaitez le conserver.",
        "Failed to delete account":
            "Le compte n’a pas pu être supprimé.",
        "Network Error":
            "Impossible de joindre le serveur. Vérifiez votre connexion Internet.",
    },
    // Sentences with a variable part, in the order of SERVER_PATTERNS
    serverPatterns: [
        "« {1} » a été fusionné avec « {2} ».",
        "Une demande de transfert est déjà en attente pour l’animal {1}.",
        "Impossible de convertir {1} en {2}, l’unité de votre stock. Choisissez des unités compatibles.",
        "Le nom de cette collection est trop long : {1}",
        "Impossible de lire le fichier : {1}",
        "Impossible de lire le fichier CSV : {1}",
        "{1} a déjà des valeurs de gestation et de sevrage.",
        "Cette dose a déjà été reportée {1} fois.",
        "Patientez encore {1} secondes avant de renvoyer le code.",
        "L’espèce « {1} » existe déjà.",
        "Vous pouvez avoir au maximum {1} champs personnalisés.",
        "Le titre « {1} » est trop long (100 caractères maximum).",
        "Le texte de « {1} » est trop long (2000 caractères maximum).",
        "Un des textes de votre profil est trop long (2000 caractères maximum).",
        "Un animal ayant ce statut ne peut pas être placé dans un enclos.",
        "La demande a échoué (code {1}).",
    ],
    serverFault: "Une erreur est survenue sur le serveur. Veuillez réessayer plus tard.",
    // Explanations of genes (see geneText.js); names of varieties and morphs stay English
    genes: {
        "Multiple alleles controlling base color with complex dominance. e.g. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)":
            "Plusieurs allèles déterminent la couleur de base, avec une dominance complexe. Ex. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)",
        "Recessive. Turns black pigment brown. e.g. Chocolate (b/b), Cinnamon (b/b + Agouti)":
            "Récessif. Rend le pigment noir brun. Ex. Chocolate (b/b), Cinnamon (b/b + Agouti)",
        "Recessive. Dilutes pigment. e.g. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)":
            "Récessif. Dilue le pigment. Ex. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)",
        "Recessive. Dilutes pigment. e.g. Blue (d/d on black), Blue Agouti (d/d on agouti)":
            "Récessif. Dilue le pigment. Ex. Blue (d/d sur black), Blue Agouti (d/d sur agouti)",
        "Recessive. Controls pigment expression. e.g. Recessive Red (e/e)":
            "Récessif. Contrôle l'expression du pigment. Ex. Recessive Red (e/e)",
        "Recessive. Dilutes black pigment to a blue-grey (leaden) colour, independent of the D locus.":
            "Récessif. Dilue le pigment noir en gris-bleu (plombé), indépendamment du locus D.",
        "Recessive. Dilutes pigment with pink eyes. e.g. Dove (p/p on black), Argente (p/p on agouti)":
            "Récessif. Dilue le pigment et donne des yeux roses. Ex. Dove (p/p sur black), Argente (p/p sur agouti)",
        "Recessive. White spotting patterns. e.g. Pied (s/s), Hereford (s/s+), Dutch (s/s+). The + represents polygenic modifiers that affect spotting pattern specifics.":
            "Récessif. Panachures blanches. Ex. Pied (s/s), Hereford (s/s+), Dutch (s/s+). Le + représente des modificateurs polygéniques qui influencent les détails du motif.",
        "Recessive. White belt of spotting across the back, often joining the belly spot to circle the body. e.g. Belted (bt/bt). Separate gene from Pied (S locus) • Adamts20, chr15. Het Bt/bt is usually solid, occasionally a belly spot.":
            "Récessif. Ceinture blanche sur le dos, rejoignant souvent la tache ventrale pour entourer le corps. Ex. Belted (bt/bt). Gène distinct de Pied (locus S) • Adamts20, chr15. Het Bt/bt est généralement uni, avec parfois une tache ventrale.",
        "Dominant darkening modifier. Contributes to Sable when combined with Tan (at/-)":
            "Modificateur dominant qui assombrit. Contribue à Sable en combinaison avec Tan (at/-)",
        "Dominant. White spotting patterns. e.g. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)":
            "Dominant. Panachures blanches. Ex. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)",
        "Dominant. White facial/body patches. e.g. Splashed (Spl/-). Tricolor = Splashed + Pied":
            "Dominant. Taches blanches sur la face et le corps. Ex. Splashed (Spl/-). Tricolor = Splashed + Pied",
        "Recessive. Intermingled white hairs. e.g. Roan (rn/rn - evenly intermingled white hairs), Merle (rn/rn - intermingled white hairs + solid patches of original color)":
            "Récessif. Poils blancs entremêlés. Ex. Roan (rn/rn - poils blancs répartis uniformément), Merle (rn/rn - poils blancs entremêlés + taches unies de la couleur d'origine)",
        "Recessive. Silvering/ticking on coat. e.g. Pearl, Silvered. Not to be confused with the separate \"Silver\" phenotype (a/a d/d p/p).":
            "Récessif. Argenture/ticking du pelage. Ex. Pearl, Silvered. À ne pas confondre avec le phénotype distinct « Silver » (a/a d/d p/p).",
        "Sex-linked brindle • X-linked dominant gene. Females (Mobr/mobr) express brindling due to mosaic X-inactivation; Mobr/Mobr does not occur (always lethal). Males (Mobr/Y) also express it with copper deficiency but only survive ~2 weeks, so they can never sire offspring.":
            "Brindle lié au sexe • gène dominant lié à l'X. Les femelles (Mobr/mobr) expriment le brindle par inactivation en mosaïque de l'X ; Mobr/Mobr n'existe pas (toujours létal). Les mâles (Mobr/Y) l'expriment aussi, avec une carence en cuivre, mais ne survivent que ~2 semaines et ne peuvent donc jamais se reproduire.",
        "Controls base coat length. Go/Go (wildtype) is shorthaired; go is the recessive longhair mutation. e.g. Shorthair (Go/-), Longhair (go/go)":
            "Contrôle la longueur de base du pelage. Go/Go (type sauvage) est à poil court ; go est la mutation récessive poil long. Ex. Shorthair (Go/-), Longhair (go/go)",
        "Dominant. Curly coat. e.g. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)":
            "Dominant. Pelage bouclé. Ex. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)",
        "High-sheen silky coat. Satin is recessive; only sa/sa shows the satin phenotype.":
            "Pelage soyeux très brillant. Satin est récessif ; seul sa/sa montre le phénotype satin.",
        "Whorls/rosettes in coat. Also called Abyssinian. Recessive; rst/rst shows rosette phenotype.":
            "Épis/rosettes dans le pelage. Aussi appelé Abyssinian. Récessif ; rst/rst montre le phénotype rosette.",
        "Recessive. Short fuzzy coat (fz/fz). Combined with other coat genes (e.g. Satin, Astrex) it creates unique textures.":
            "Récessif. Pelage court et duveteux (fz/fz). Combiné à d'autres gènes de pelage (ex. Satin, Astrex), il crée des textures uniques.",
        "Causes hairlessness. Dominant gene; Nu/- removes all coat expression, overriding other coat genes.":
            "Provoque l'absence de poils. Gène dominant ; Nu/- supprime toute expression du pelage et prime sur les autres gènes de pelage.",
        "Incomplete genotype (a/-). Actual genotype could be a/a or a/ae.":
            "Génotype incomplet (a/-). Le génotype réel peut être a/a ou a/ae.",
        "Pied (with modifiers)":
            "Pied (avec modificateurs)",
        "Likely off-white to white.":
            "Probablement blanc cassé à blanc.",
        "Likely off-white to white, depending on modifiers.":
            "Probablement blanc cassé à blanc, selon les modificateurs.",
        "Likely creamish to white, depending on modifiers.":
            "Probablement crème à blanc, selon les modificateurs.",
        "Select A-locus (use a/a for self) for full phenotype calculation":
            "Sélectionnez le locus A (a/a pour self) pour un calcul complet du phénotype",
        "This gene combination does not affect phenotype":
            "Cette combinaison de gènes n'influence pas le phénotype",
        "s+ indicates polygenic modifiers affecting the spotting pattern (e.g., Hereford, Dutch).":
            "s+ indique des modificateurs polygéniques influençant le motif des taches (ex. Hereford, Dutch).",
        "Possibly lethal depending on line":
            "Potentiellement létal selon la lignée",
        "Leaden looks like Blue; tan belly can stay richer.":
            "Leaden ressemble à Blue ; le ventre tan peut rester plus soutenu.",
        "Leaden might mask recessive red.":
            "Leaden peut masquer Recessive Red.",
        "Ay, Avy and e/e can look identical so which are present can only be determined by genotype.":
            "Ay, Avy et e/e peuvent avoir le même aspect ; seul le génotype permet de savoir lesquels sont présents.",
        "Often called sable in the hobby.":
            "Souvent appelé sable dans le milieu.",
        "Often called Brindle Sable in the hobby.":
            "Souvent appelé Brindle Sable dans le milieu.",
        "Belly may appear tan, cream or fox due to Aw.":
            "Le ventre peut paraître tan, crème ou fox à cause de Aw.",
        "Recessive. pi/pi = Piebald.":
            "Récessif. pi/pi = Piebald.",
        "Recessive. cl/cl = Clown. Cl + Cry combo = \"Crypton\"; Cl + Mig combo = \"Mixer\".":
            "Récessif. cl/cl = Clown. Combinaison Cl + Cry = « Crypton » ; combinaison Cl + Mig = « Mixer ».",
        "Recessive. gs/gs = Genetic Stripe.":
            "Récessif. gs/gs = Genetic Stripe.",
        "Recessive. ax/ax = Axanthic. Real-world Axanthic has several distinct lines (VPI, TSK, Joppa, etc.); simplified here as one locus.":
            "Récessif. ax/ax = Axanthic. En réalité, Axanthic compte plusieurs lignées distinctes (VPI, TSK, Joppa, etc.) ; simplifié ici en un seul locus.",
        "Recessive. hy/hy = Hypomelanistic (\"Hypo\"/\"Ghost\").":
            "Récessif. hy/hy = Hypomelanistic (« Hypo »/« Ghost »).",
        "Recessive. cml/cml = Caramel.":
            "Récessif. cml/cml = Caramel.",
        "Recessive. dg/dg = Desert Ghost.":
            "Récessif. dg/dg = Desert Ghost.",
        "Recessive. sun/sun = Sunset.":
            "Récessif. sun/sun = Sunset.",
        "Recessive. rax/rax = Red Axanthic. A distinct, non-complementary line from standard Axanthic.":
            "Récessif. rax/rax = Red Axanthic. Une lignée distincte, non complémentaire de l'Axanthic standard.",
        "Recessive. tof/tof = Toffee.":
            "Récessif. tof/tof = Toffee.",
        "Recessive. lav/lav = Lavender Albino. A distinct, non-complementary line from Albino/Candy.":
            "Récessif. lav/lav = Lavender Albino. Une lignée distincte, non complémentaire de Albino/Candy.",
        "Recessive. ult/ult = Ultramel. A distinct hypo/albino-adjacent line.":
            "Récessif. ult/ult = Ultramel. Une lignée distincte, proche de hypo/albino.",
        "Recessive. leo/leo = Leopard.":
            "Récessif. leo/leo = Leopard.",
        "Recessive. cry/cry = Cryptic (striped neck, missing eye stripes). Cry + Cl combo = \"Crypton\".":
            "Récessif. cry/cry = Cryptic (cou rayé, bandes oculaires absentes). Combinaison Cry + Cl = « Crypton ».",
        "Recessive. mig/mig = Migraine, a distinct line from Cryptic. Mig + Cl combo = \"Mixer\".":
            "Récessif. mig/mig = Migraine, une lignée distincte de Cryptic. Combinaison Mig + Cl = « Mixer ».",
        "Recessive. vnt/vnt = Vanta (reduced pattern, darker appearance). Resembles Zebra but is genetically distinct.":
            "Récessif. vnt/vnt = Vanta (motif réduit, aspect plus sombre). Ressemble à Zebra mais est génétiquement distinct.",
        "Recessive. zbr/zbr = Zebra (reduced pattern, darker appearance). Distinct from Vanta.":
            "Récessif. zbr/zbr = Zebra (motif réduit, aspect plus sombre). Distinct de Vanta.",
        "Recessive. shr/shr = Sahara (a bright morph that gets better looking/brighter with age). Similar to Desert Ghost but kept as its own locus.":
            "Récessif. shr/shr = Sahara (un morph clair qui devient plus beau/plus vif avec l'âge). Proche de Desert Ghost mais conservé comme locus à part.",
        "Recessive. rbw/rbw = Rainbow (\"a type of albino\" with orange/purple tones). Modeled as its own standalone locus, separate from Albino/Candy.":
            "Récessif. rbw/rbw = Rainbow (« un type d'albinos » aux tons orange/violets). Modélisé comme un locus autonome, séparé d'Albino/Candy.",
        "Recessive. pnt/pnt = Paint (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Récessif. pnt/pnt = Paint (morph sombre, forte rayure dorsale, alien heads pixélisées, blushing intense).",
        "Recessive. snt/snt = Sentinel (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Récessif. snt/snt = Sentinel (morph sombre, forte rayure dorsale, alien heads pixélisées, blushing intense).",
        "Recessive. spd/spd = Speckled (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Récessif. spd/spd = Speckled (morph sombre, forte rayure dorsale, alien heads pixélisées, blushing intense).",
        "Incomplete Dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.":
            "Dominance incomplète. Pas/pas = Pastel, Pas/Pas = Super Pastel.",
        "Incomplete Dominant. En/en = Enchi, En/En = Super Enchi. En + Jol combo = \"Enchi Jolt\".":
            "Dominance incomplète. En/en = Enchi, En/En = Super Enchi. Combinaison En + Jol = « Enchi Jolt ».",
        "Incomplete Dominant. Fi/fi = Fire, Fi/Fi = Black Fire.":
            "Dominance incomplète. Fi/fi = Fire, Fi/Fi = Black Fire.",
        "Incomplete Dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab combo = \"Saar Sable\"; Bon + Cho combo = \"Bongo Saar\".":
            "Dominance incomplète. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Combinaison Cho + Sab = « Saar Sable » ; combinaison Bon + Cho = « Bongo Saar ».",
        "Incomplete Dominant. Van/van = Vanilla, Van/Van = Super Vanilla.":
            "Dominance incomplète. Van/van = Vanilla, Van/Van = Super Vanilla.",
        "Incomplete Dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk combo = \"Puma\".":
            "Dominance incomplète. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Combinaison Yb + Spk = « Puma ».",
        "Incomplete Dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — visually similar to Yellow Belly but genetically distinct. Grv + Yb combo = \"Highway\".":
            "Dominance incomplète. Grv/grv = Gravel, Grv/Grv = Super Gravel — visuellement proche de Yellow Belly mais génétiquement distinct. Combinaison Grv + Yb = « Highway ».",
        "Incomplete Dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus combo = \"The Diamond\".":
            "Dominance incomplète. Spc/spc = Special, Spc/Spc = Super Special. Combinaison Spc + Rus = « The Diamond ».",
        "Incomplete Dominant. Ob/ob = Orange Belly (intense flaming/blushing, related to Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd combo = \"Ob Redhead\".":
            "Dominance incomplète. Ob/ob = Orange Belly (flaming/blushing intense, apparenté à Yellow Belly), Ob/Ob = Super Orange Belly. Combinaison Ob + Rhd = « Ob Redhead ».",
        "Incomplete Dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha combo = \"Opal Diamond\"; Rus + Hon combo = \"Cassandra\".":
            "Dominance incomplète. Rus/rus = Russo, Rus/Rus = Super Russo. Combinaison Rus + Pha = « Opal Diamond » ; combinaison Rus + Hon = « Cassandra ».",
        "Incomplete Dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb combo = \"Super Stripe\".":
            "Dominance incomplète. Spe/spe = Specter, Spe/Spe = Super Specter. Combinaison Spe + Yb = « Super Stripe ».",
        "Incomplete Dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj combo = \"Mystic Potion\".":
            "Dominance incomplète. Mys/mys = Mystic, Mys/Mys = Super Mystic. Combinaison Mys + Moj = « Mystic Potion ».",
        "Incomplete Dominant. Chn/chn = Chino, Chn/Chn = Super Chino (described as looking like a brighter Phantom).":
            "Dominance incomplète. Chn/chn = Chino, Chn/Chn = Super Chino (décrit comme un Phantom plus clair).",
        "Incomplete Dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus combo = \"Cassandra\"; Hon + Pha combo = \"Leche\"; Hon + Moj combo = \"Mohoney\".":
            "Dominance incomplète. Hon/hon = Honey, Hon/Hon = Super Honey. Combinaison Hon + Rus = « Cassandra » ; combinaison Hon + Pha = « Leche » ; combinaison Hon + Moj = « Mohoney ».",
        "Incomplete Dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tends to dominate the look of most other morphs it's combined with.":
            "Dominance incomplète. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tend à dominer l'aspect de la plupart des morphs avec lesquels il est combiné.",
        "Incomplete Dominant. Sch/sch = Scaleless Head (missing scales between the eyes, divided anal scale, reduced pattern); Sch/Sch = Scaleless (full-body scaleless).":
            "Dominance incomplète. Sch/sch = Scaleless Head (écailles absentes entre les yeux, écaille anale divisée, motif réduit) ; Sch/Sch = Scaleless (sans écailles sur tout le corps).",
        "Incomplete Dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.":
            "Dominance incomplète. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.",
        "Incomplete Dominant. Asp/asp = Asphalt (looks almost normal except extensive flaming), Asp/Asp = Super Asphalt.":
            "Dominance incomplète. Asp/asp = Asphalt (aspect presque normal, hormis un flaming étendu), Asp/Asp = Super Asphalt.",
        "Incomplete Dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor combo = \"Jolt Lori\"; Jol + Raz combo = \"Jolt Razor\"; En + Jol combo = \"Enchi Jolt\".":
            "Dominance incomplète. Jol/jol = Jolt, Jol/Jol = Super Jolt. Combinaison Jol + Lor = « Jolt Lori » ; combinaison Jol + Raz = « Jolt Razor » ; combinaison En + Jol = « Enchi Jolt ».",
        "Incomplete Dominant. Lor/lor = Lori (genetic black back, increased pigmentation, darker look), Lor/Lor = Super Lori. Lor + Raz combo = \"Lori Razor\".":
            "Dominance incomplète. Lor/lor = Lori (dos noir génétique, pigmentation accrue, aspect plus sombre), Lor/Lor = Super Lori. Combinaison Lor + Raz = « Lori Razor ».",
        "Incomplete Dominant. Raz/raz = Razor (high contrast, black background, gold/rust patterning), Raz/Raz = Super Razor.":
            "Dominance incomplète. Raz/raz = Razor (contraste élevé, fond noir, motif doré/rouille), Raz/Raz = Super Razor.",
        "Incomplete Dominant. Bon/bon = Bongo (black back, slightly darker overall color, reduced alien heads), Bon/Bon = Super Bongo. Bon + Cho combo = \"Bongo Saar\".":
            "Dominance incomplète. Bon/bon = Bongo (dos noir, couleur générale légèrement plus sombre, alien heads réduites), Bon/Bon = Super Bongo. Combinaison Bon + Cho = « Bongo Saar ».",
        "Incomplete Dominant. Huf/huf = Huffman (genetic black back, increased pigmentation, overall darker look), Huf/Huf = Super Huffman. Huf + Jol combo = \"Huffman Jolt\"; Huf + Lor combo = \"Huffman Lori\".":
            "Dominance incomplète. Huf/huf = Huffman (dos noir génétique, pigmentation accrue, aspect général plus sombre), Huf/Huf = Super Huffman. Combinaison Huf + Jol = « Huffman Jolt » ; combinaison Huf + Lor = « Huffman Lori ».",
        "Incomplete Dominant. Cyp/cyp = Cypress (orange, chocolate brown tones, completely striped back), Cyp/Cyp = Super Cypress. Cyp + Cho combo = \"Cypress Saar\"; Cyp + Bh combo = \"Black Head Cypress\"; Cyp + Wke combo = \"Cypress Wookie\".":
            "Dominance incomplète. Cyp/cyp = Cypress (orange, tons brun chocolat, dos entièrement rayé), Cyp/Cyp = Super Cypress. Combinaison Cyp + Cho = « Cypress Saar » ; combinaison Cyp + Bh = « Black Head Cypress » ; combinaison Cyp + Wke = « Cypress Wookie ».",
        "Incomplete Dominant. Gra/gra = Granite (orange behind the head, striped neck, dots behind the head), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas combo = \"Soul Reaper\".":
            "Dominance incomplète. Gra/gra = Granite (orange derrière la tête, cou rayé, points derrière la tête), Gra/Gra = Super Granite. Combinaison Gra + Wom + Les + Nov + Pas = « Soul Reaper ».",
        "Incomplete Dominant. Jav/jav = Java (darker, more pigmented animals with a busy pattern), Jav/Jav = Super Java.":
            "Dominance incomplète. Jav/jav = Java (plus sombre, animaux plus pigmentés au motif chargé), Jav/Jav = Super Java.",
        "Incomplete Dominant. Bld/bld = Blade (significantly reduced pattern, no impact on overall color), Bld/Bld = Super Blade.":
            "Dominance incomplète. Bld/bld = Blade (motif fortement réduit, sans effet sur la couleur générale), Bld/Bld = Super Blade.",
        "Dominant, with a distinct Super form. Cal/cal = Calico (genetic black back, white speckling especially combined with Pastel), Cal/Cal = Super Calico.":
            "Dominant, avec une forme Super distincte. Cal/cal = Calico (dos noir génétique, mouchetures blanches, surtout avec Pastel), Cal/Cal = Super Calico.",
        "Dominant, with a distinct Super form. Dst/dst = Desert, Dst/Dst = Super Desert. Genetically distinct from Desert Ghost despite the similar name.":
            "Dominant, avec une forme Super distincte. Dst/dst = Desert, Dst/Dst = Super Desert. Génétiquement distinct de Desert Ghost malgré le nom similaire.",
        "Incomplete Dominant. Dsc/dsc = Disco (subtle Fire-like appearance, less bright than Fire), Dsc/Dsc = Super Disco.":
            "Dominance incomplète. Dsc/dsc = Disco (aspect subtil proche de Fire, moins vif que Fire), Dsc/Dsc = Super Disco.",
        "Incomplete Dominant. Bh/bh = Black Head (dark appearance; reduces the neurological \"wobble\" in severe Spider-complex combinations), Bh/Bh = Super Black Head.":
            "Dominance incomplète. Bh/bh = Black Head (aspect sombre ; réduit le « wobble » neurologique dans les combinaisons sévères du complexe Spider), Bh/Bh = Super Black Head.",
        "Incomplete Dominant. Spk/spk = Spark (near-indistinguishable from Yellow Belly but with more flames and a yellow checkerboard belly pattern), Spk/Spk = Super Spark. Spk + Yb combo = \"Puma\".":
            "Dominance incomplète. Spk/spk = Spark (presque impossible à distinguer de Yellow Belly, mais avec plus de flammes et un motif ventral en damier jaune), Spk/Spk = Super Spark. Combinaison Spk + Yb = « Puma ».",
        "Incomplete Dominant. Jag/jag = Jaguar (bright golden tone, reduced pattern), Jag/Jag = Super Jaguar.":
            "Dominance incomplète. Jag/jag = Jaguar (ton doré vif, motif réduit), Jag/Jag = Super Jaguar.",
        "Dominant, with a distinct Super form (\"Kalabash Reduction Gene\"). Krg/krg = Krg, Krg/Krg = Super Krg.":
            "Dominant, avec une forme Super distincte (« Kalabash Reduction Gene »). Krg/krg = Krg, Krg/Krg = Super Krg.",
        "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.":
            "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.",
        "Incomplete Dominant. Dot/dot = Dot (typical Granite-like appearance), Dot/Dot = Super Dot.":
            "Dominance incomplète. Dot/dot = Dot (aspect typique proche de Granite), Dot/Dot = Super Dot.",
        "Dominant, with a distinct Super form. Web/web = Web (golden color, reduced pattern), Web/Web = Super Web.":
            "Dominant, avec une forme Super distincte. Web/web = Web (couleur dorée, motif réduit), Web/Web = Super Web.",
        "Dominant, with a distinct Super form. Acd/acd = Acid (a granite-like morph), Acd/Acd = Super Acid.":
            "Dominant, avec une forme Super distincte. Acd/acd = Acid (un morph de type granite), Acd/Acd = Super Acid.",
        "Incomplete Dominant. Bng/bng = Bang (brighter orange, Orange-Dream-like appearance), Bng/Bng = Super Bang.":
            "Dominance incomplète. Bng/bng = Bang (orange plus vif, aspect proche d'Orange Dream), Bng/Bng = Super Bang.",
        "Dominant, with a distinct Super form. Caf/caf = Cafe (darker animal, white flames, high contrast), Caf/Caf = Super Cafe.":
            "Dominant, avec une forme Super distincte. Caf/caf = Cafe (animal plus sombre, flammes blanches, contraste élevé), Caf/Caf = Super Cafe.",
        "Incomplete Dominant. Gob/gob = Gobi (reduced, bright morph), Gob/Gob = Super Gobi.":
            "Dominance incomplète. Gob/gob = Gobi (réduit, morph vif), Gob/Gob = Super Gobi.",
        "Incomplete Dominant. Grm/grm = Grim (Granite-like, orange behind the head, striped neck, dots behind the head), Grm/Grm = Super Grim (aka \"Grim Reaper\").":
            "Dominance incomplète. Grm/grm = Grim (proche de Granite, orange derrière la tête, cou rayé, points derrière la tête), Grm/Grm = Super Grim (alias « Grim Reaper »).",
        "Incomplete Dominant. Jed/jed = Jedi (striped appearance, more reduced, excessive flames), Jed/Jed = Super Jedi.":
            "Dominance incomplète. Jed/jed = Jedi (aspect rayé, plus réduit, flammes abondantes), Jed/Jed = Super Jedi.",
        "Dominant, with a distinct Super form. Nov/nov = Nova (darker morph, reduced alien heads, white speckles in the flames), Nov/Nov = Super Nova.":
            "Dominant, avec une forme Super distincte. Nov/nov = Nova (morph plus sombre, alien heads réduites, mouchetures blanches dans les flammes), Nov/Nov = Super Nova.",
        "Dominant. Bad/bad = Black Adder (genetic black back), Bad/Bad = Super Black Adder.":
            "Dominant. Bad/bad = Black Adder (dos noir génétique), Bad/Bad = Super Black Adder.",
        "Dominant. Bgo/bgo = Bingo (Y-shaped marking behind the head, significant tail/neck stripe, irregular body patterning), Bgo/Bgo = Super Bingo.":
            "Dominant. Bgo/bgo = Bingo (marque en Y derrière la tête, rayure marquée sur la queue/le cou, motif corporel irrégulier), Bgo/Bgo = Super Bingo.",
        "Dominant. Blz/blz = Blaze (a highlighter gene that makes most combos brighter), Blz/Blz = Super Blaze.":
            "Dominant. Blz/blz = Blaze (un gène « highlighter » qui rend la plupart des combinaisons plus vives), Blz/Blz = Super Blaze.",
        "Incomplete Dominant. Blt/blt = Blitz (broken-up alien heads that swirl around like a hurricane), Blt/Blt = Super Blitz.":
            "Dominance incomplète. Blt/blt = Blitz (alien heads morcelées qui tourbillonnent comme un ouragan), Blt/Blt = Super Blitz.",
        "Incomplete Dominant. Crm/crm = Creme (significantly reduced appearance, clean sides, striped back), Crm/Crm = Super Creme.":
            "Dominance incomplète. Crm/crm = Creme (aspect fortement réduit, flancs nets, dos rayé), Crm/Crm = Super Creme.",
        "Incomplete Dominant. Gnx/gnx = Genex (a highlighter gene mostly used in piebald combinations), Gnx/Gnx = Super Genex.":
            "Dominance incomplète. Gnx/gnx = Genex (un gène « highlighter » surtout utilisé dans les combinaisons Piebald), Gnx/Gnx = Super Genex.",
        "Dominant, with a distinct Super form. Nya/nya = Nyala (darker appearance, intensive flaming, dorsal stripe, faded orange color at the start of the neck), Nya/Nya = Super Nyala.":
            "Dominant, avec une forme Super distincte. Nya/nya = Nyala (aspect plus sombre, flaming intense, rayure dorsale, orange estompé à la base du cou), Nya/Nya = Super Nyala.",
        "Incomplete Dominant. Orb/orb = Orbit (granite-type morph, orange right behind the head, striped neck, dots behind the head), Orb/Orb = Super Orbit.":
            "Dominance incomplète. Orb/orb = Orbit (morph de type granite, orange juste derrière la tête, cou rayé, points derrière la tête), Orb/Orb = Super Orbit.",
        "Incomplete Dominant. Pxl/pxl = Pixel (granite-type morph, orange right behind the head, striped neck, dots behind the head), Pxl/Pxl = Super Pixel.":
            "Dominance incomplète. Pxl/pxl = Pixel (morph de type granite, orange juste derrière la tête, cou rayé, points derrière la tête), Pxl/Pxl = Super Pixel.",
        "Incomplete Dominant. Qke/qke = Quake (genetic black back, increased pigmentation, overall darker look), Qke/Qke = Super Quake.":
            "Dominance incomplète. Qke/qke = Quake (dos noir génétique, pigmentation accrue, aspect général plus sombre), Qke/Qke = Super Quake.",
        "Incomplete Dominant. Sat/sat = Satin (black back, additional spotting, overall darker appearance), Sat/Sat = Super Satin.":
            "Dominance incomplète. Sat/sat = Satin (dos noir, taches supplémentaires, aspect général plus sombre), Sat/Sat = Super Satin.",
        "Incomplete Dominant. Hur/hur = Hurricane (increased pigmentation, disturbed alien heads, swirls resembling a hurricane), Hur/Hur = Super Hurricane (aka \"Hayabusa\").":
            "Dominance incomplète. Hur/hur = Hurricane (pigmentation accrue, alien heads perturbées, tourbillons rappelant un ouragan), Hur/Hur = Super Hurricane (alias « Hayabusa »).",
        "Incomplete Dominant. Cpr/cpr = Copper (similar in appearance to Mahogany, granite-like alien heads, darker appearance), Cpr/Cpr = Super Copper.":
            "Dominance incomplète. Cpr/cpr = Copper (aspect proche de Mahogany, alien heads de type granite, aspect plus sombre), Cpr/Cpr = Super Copper.",
        "Incomplete Dominant. Fsn/fsn = Fusion (a highlighter gene), Fsn/Fsn = Super Fusion.":
            "Dominance incomplète. Fsn/fsn = Fusion (un gène « highlighter »), Fsn/Fsn = Super Fusion.",
        "Incomplete Dominant. Ksm/ksm = Kosmos (extreme Granite-like morph, orange behind the head, striped neck, dots behind the head, extreme pigmentation in the alien heads), Ksm/Ksm = Super Kosmos.":
            "Dominance incomplète. Ksm/ksm = Kosmos (morph extrême de type Granite, orange derrière la tête, cou rayé, points derrière la tête, pigmentation extrême dans les alien heads), Ksm/Ksm = Super Kosmos.",
        "Incomplete Dominant. Rpr/rpr = Reaper (granite-type morph, orange behind the head, striped neck, dots behind the head), Rpr/Rpr = Super Reaper.":
            "Dominance incomplète. Rpr/rpr = Reaper (morph de type granite, orange derrière la tête, cou rayé, points derrière la tête), Rpr/Rpr = Super Reaper.",
        "Dominant, with a distinct Super form. Stc/stc = Static (a granite-like morph), Stc/Stc = Super Static.":
            "Dominant, avec une forme Super distincte. Stc/stc = Static (un morph de type granite), Stc/Stc = Super Static.",
        "Incomplete Dominant. Trj/trj = Trojan (alien heads, intense orange color), Trj/Trj = Super Trojan.":
            "Dominance incomplète. Trj/trj = Trojan (alien heads, couleur orange intense), Trj/Trj = Super Trojan.",
        "Incomplete Dominant. Wke/wke = Wookie (dark appearance, reduced alien heads, smaller size, intense flaming), Wke/Wke = Super Wookie.":
            "Dominance incomplète. Wke/wke = Wookie (aspect sombre, alien heads réduites, taille plus petite, flaming intense), Wke/Wke = Super Wookie.",
        "Incomplete Dominant. Zwd/zwd = Zuwadi (striped neck, dots behind the head, pixilated alien heads), Zwd/Zwd = Super Zuwadi.":
            "Dominance incomplète. Zwd/zwd = Zuwadi (cou rayé, points derrière la tête, alien heads pixélisées), Zwd/Zwd = Super Zuwadi.",
        "Incomplete Dominant. Mar/mar = Mario (golden colour, sharp flames, white lining around flames), Mar/Mar = Super Mario.":
            "Dominance incomplète. Mar/mar = Mario (couleur dorée, flammes nettes, contour blanc autour des flammes), Mar/Mar = Super Mario.",
        "Incomplete Dominant. Pch/pch = Peach (more orange appearance, reduction of the alien heads), Pch/Pch = Super Peach.":
            "Dominance incomplète. Pch/pch = Peach (aspect plus orangé, réduction des alien heads), Pch/Pch = Super Peach.",
        "Incomplete Dominant. Rvn/rvn = Raven (black back, additional spotting, overall darker appearance), Rvn/Rvn = Super Raven.":
            "Dominance incomplète. Rvn/rvn = Raven (dos noir, taches supplémentaires, aspect général plus sombre), Rvn/Rvn = Super Raven.",
        "Dominant. Sgr/sgr = Sugar (genetic black back, white speckling on the sides especially combined with Pastel), Sgr/Sgr = Super Sugar.":
            "Dominant. Sgr/sgr = Sugar (dos noir génétique, mouchetures blanches sur les flancs, surtout avec Pastel), Sgr/Sgr = Super Sugar.",
        "Incomplete Dominant. Vdo/vdo = Vudoo (striped neck, dots behind the head, pixilated alien heads), Vdo/Vdo = Super Vudoo.":
            "Dominance incomplète. Vdo/vdo = Vudoo (cou rayé, points derrière la tête, alien heads pixélisées), Vdo/Vdo = Super Vudoo.",
        "Incomplete Dominant. Mos/mos = Mosaic (dorsal stripe, brighter appearance, alien heads outlined with dark black and white lined flames), Mos/Mos = Super Mosaic.":
            "Dominance incomplète. Mos/mos = Mosaic (rayure dorsale, aspect plus vif, alien heads cernées de noir profond et flammes bordées de blanc), Mos/Mos = Super Mosaic.",
        "Dominant, with a distinct Super form. Rgn/rgn = Red Gene (darker orange look, often pops up in Black Head combos), Rgn/Rgn = Super Red Gene.":
            "Dominant, avec une forme Super distincte. Rgn/rgn = Red Gene (aspect orange plus foncé, apparaît souvent dans les combinaisons Black Head), Rgn/Rgn = Super Red Gene.",
        "Incomplete Dominant. Rhd/rhd = Redhead (high contrast, black background, gold/rust patterning, white lines around alien heads, granite-like neck pattern), Rhd/Rhd = Super Redhead.":
            "Dominance incomplète. Rhd/rhd = Redhead (contraste élevé, fond noir, motif doré/rouille, lignes blanches autour des alien heads, motif du cou de type granite), Rhd/Rhd = Super Redhead.",
        "Incomplete Dominant. Stk/stk = Striker (stretched out alien heads), Stk/Stk = Super Striker.":
            "Dominance incomplète. Stk/stk = Striker (alien heads étirées), Stk/Stk = Super Striker.",
        "Incomplete Dominant. Tar/tar = Taronja (reduced pattern, black back, intense orange color), Tar/Tar = Super Taronja.":
            "Dominance incomplète. Tar/tar = Taronja (motif réduit, dos noir, couleur orange intense), Tar/Tar = Super Taronja.",
        "Incomplete Dominant. Mck/mck = Mckenzie (brighter look, typical Fire headstamp), Mck/Mck = Super Mckenzie.":
            "Dominance incomplète. Mck/mck = Mckenzie (aspect plus vif, marque de tête typique de Fire), Mck/Mck = Super Mckenzie.",
        "Dominant, with a distinct Super form. Stg/stg = Stranger (dark appearance, large white pixilated alien heads, dorsal stripe), Stg/Stg = Super Stranger.":
            "Dominant, avec une forme Super distincte. Stg/stg = Stranger (aspect sombre, grandes alien heads blanches pixélisées, rayure dorsale), Stg/Stg = Super Stranger.",
        "Incomplete Dominant. Nny/nny = Nanny (a granite type morph), Nny/Nny = Super Nanny.":
            "Dominance incomplète. Nny/nny = Nanny (un morph de type granite), Nny/Nny = Super Nanny.",
        "Incomplete Dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Part of a \"Black Eyed Leucistic\" complex, distinct from this engine's Blue-Eyed Leucistic BEL complex (Lesser/Mojave/Butter/Phantom/Het Daddy).":
            "Dominance incomplète. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Fait partie d'un complexe « Black Eyed Leucistic », distinct du complexe BEL Blue-Eyed Leucistic de ce calculateur (Lesser/Mojave/Butter/Phantom/Het Daddy).",
        "Incomplete Dominant, 5th member of the BEL complex (with Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.":
            "Dominance incomplète, 5e membre du complexe BEL (avec Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.",
        "Incomplete Dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.":
            "Dominance incomplète. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.",
        "Incomplete Dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.":
            "Dominance incomplète. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.",
        "Incomplete Dominant. Wom/wom = Woma, Wom/Wom = Super Woma.":
            "Dominance incomplète. Wom/wom = Woma, Wom/Wom = Super Woma.",
        "Incomplete Dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab combo = \"Saar Sable\".":
            "Dominance incomplète. Sab/sab = Sable, Sab/Sab = Super Sable. Combinaison Cho + Sab = « Saar Sable ».",
        "Incomplete Dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.":
            "Dominance incomplète. Od/od = Orange Dream, Od/Od = Super Orange Dream.",
        "Incomplete Dominant, homozygous lethal. Cha/cha = Champagne. Cha/Cha is not viable and excluded from combinations.":
            "Dominance incomplète, létal à l'état homozygote. Cha/cha = Champagne. Cha/Cha n'est pas viable et est exclu des combinaisons.",
        "Dominant. Sp/sp = Spider; Sp/Sp shows the same phenotype (no distinct homozygous form). Associated with a neurological \"wobble\" condition.":
            "Dominant. Sp/sp = Spider ; Sp/Sp montre le même phénotype (pas de forme homozygote distincte). Associé à un trouble neurologique (« wobble »).",
        "Incomplete Dominant, member of the BEL complex (with Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Dominance incomplète, membre du complexe BEL (avec Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. La combinaison avec un autre membre BEL donne le nom commun « Blue-Eyed Leucistic ».",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name. Hon + Moj combo = \"Mohoney\".":
            "Dominance incomplète, membre du complexe BEL (avec Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. La combinaison avec un autre membre BEL donne le nom commun « Blue-Eyed Leucistic ». Combinaison Hon + Moj = « Mohoney ».",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Dominance incomplète, membre du complexe BEL (avec Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. La combinaison avec un autre membre BEL donne le nom commun « Blue-Eyed Leucistic ».",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha combo = \"Opal Diamond\"; Hon + Pha combo = \"Leche\".":
            "Dominance incomplète, membre du complexe BEL (avec Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Combinaison Rus + Pha = « Opal Diamond » ; combinaison Hon + Pha = « Leche ».",
        "True multi-allelic locus — Cinnamon and Black Pastel are different alleles of the same gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (neither super form).":
            "Véritable locus multi-allélique — Cinnamon et Black Pastel sont des allèles différents du même gène. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (aucune des deux super formes).",
        "True multi-allelic locus — Albino and Candy are different alleles of the same recessive gene. A single copy of either allele (Alb/n or Cdy/n) is an invisible carrier, not a visible trait. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.":
            "Véritable locus multi-allélique — Albino et Candy sont des allèles différents du même gène récessif. Une seule copie de l'un ou l'autre allèle (Alb/n ou Cdy/n) donne un porteur invisible, pas un trait visible. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.",
        "True multi-allelic locus — Lace and GHI are different alleles of the same gene, both visible with a single copy. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.":
            "Véritable locus multi-allélique — Lace et GHI sont des allèles différents du même gène, tous deux visibles avec une seule copie. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.",
        "Incomplete Dominant. Ban/ban = Banana, Ban/Ban = Super Banana.":
            "Dominance incomplète. Ban/ban = Banana, Ban/Ban = Super Banana.",
        "Incomplete Dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.":
            "Dominance incomplète. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.",
        "A/- = Agouti, a/a = Black.":
            "A/- = Agouti, a/a = Black.",
        "Recessive. b/b = Chocolate (Black base) or Black Eyed Argente (Agouti base).":
            "Récessif. b/b = Chocolate (base Black) ou Black Eyed Argente (base Agouti).",
        "Recessive. d/d = Blue (Black base) or Opal (Agouti base).":
            "Récessif. d/d = Blue (base Black) ou Opal (base Agouti).",
        "Recessive. p/p = Dove (Black base) or Argente (Agouti base).":
            "Récessif. p/p = Dove (base Black) ou Argente (base Agouti).",
        "Recessive, fully epistatic for color. c/c = Albino regardless of other color loci (still shows pattern/coat suffixes).":
            "Récessif, entièrement épistatique pour la couleur. c/c = Albino quels que soient les autres locus de couleur (montre toujours les suffixes de motif/pelage).",
        "Recessive. di/di prefixes \"Dilute \" onto the computed color (e.g. Dilute Platinum). Does not affect Albino.":
            "Récessif. di/di ajoute le préfixe « Dilute » à la couleur calculée (ex. Dilute Platinum). Sans effet sur Albino.",
        "Recessive, own independent color mutation — overrides b/d/p entirely. dg/dg = Dark Grey (Black base) or Dark Grey Agouti (Agouti base).":
            "Récessif, mutation de couleur indépendante — prime entièrement sur b/d/p. dg/dg = Dark Grey (base Black) ou Dark Grey Agouti (base Agouti).",
        "Recessive. u/u = Umbrous (suffix).":
            "Récessif. u/u = Umbrous (suffixe).",
        "Dominant. Mo/mo or Mo/Mo = Mottled. Mo/Mo is viable (just more mottling).":
            "Dominant. Mo/mo ou Mo/Mo = Mottled. Mo/Mo est viable (simplement plus de mottling).",
        "Dominant, homozygous lethal. Mi/mi = Ruby Eyed Mottled. Distinct gene from Mo — together they produce \"Double (Ruby Eyed) Mottled\".":
            "Dominant, létal à l'état homozygote. Mi/mi = Ruby Eyed Mottled. Gène distinct de Mo — ensemble, ils donnent « Double (Ruby Eyed) Mottled ».",
        "Dominant, homozygous lethal. Si/si = Platinum, overrides A/B/D/P base color (still combines with Dilute prefix and pattern/coat suffixes).":
            "Dominant, létal à l'état homozygote. Si/si = Platinum, overrides A/B/D/P base color (se combine toujours avec le préfixe Dilute et les suffixes de motif/pelage).",
        "Recessive coat texture. rx/rx = Rex.":
            "Texture de pelage récessive. rx/rx = Rex.",
        "Recessive coat texture. sa/sa = Satin.":
            "Texture de pelage récessive. sa/sa = Satin.",
        "Recessive coat texture. wa/wa = Wavy.":
            "Texture de pelage récessive. wa/wa = Wavy.",
        "Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.":
            "Ds/Ds est affiché comme Black Eyed White. Certains éleveurs le signalent comme létal sans gène modificateur ; le génotype est donc contesté.",
        "Sapphire combined with Dominant Spot is not yet confirmed by all sources.":
            "Sapphire combiné à Dominant Spot n'est pas encore confirmé par toutes les sources.",
        "Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.":
            "Récessif. d/d = Sapphire, un agouti gris-bleu. Observé pour la première fois en 2019.",
        "Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).":
            "Dominant. Ds/ds = Dominant Spot (taches blanches, couleur surtout le long de la raie dorsale). Ds/Ds = Black Eyed White (contesté).",
        "Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese présent mais non visible — nécessite un allèle C restrictif (ch, cm ou c)",
        "Homozygous Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese homozygote présent mais non visible — nécessite un allèle C restrictif (ch, cm ou c)",
        "A/- = Agouti, a/a = Black":
            "A/- = Agouti, a/a = Black",
        "b/b = Chocolate (Black) or Chocolate Agouti":
            "b/b = Chocolate (Black) ou Chocolate Agouti",
        "Dominant, hypostatic to C-locus. Be/be or Be/Be = \"Black Eyed\" prefix on the base phenotype (Be + c/c = Ivory instead).":
            "Dominant, hypostatique au locus C. Be/be ou Be/Be = préfixe « Black Eyed » sur le phénotype de base (Be + c/c = Ivory à la place).",
        "Requires restrictive C to express. Bu/bu = Burmese, Bu/Bu = Sable":
            "Nécessite un allèle C restrictif pour s'exprimer. Bu/bu = Burmese, Bu/Bu = Sable",
        "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese":
            "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese",
        "d/d = Russian Blue (Black) or Russian Blue Agouti":
            "d/d = Russian Blue (Black) ou Russian Blue Agouti",
        "g/g = American Blue (Black) or Opal (Agouti)":
            "g/g = American Blue (Black) ou Opal (Agouti)",
        "m/m = Mink (Black) or Cinnamon (Agouti). Required for Pearl/Merle to express.":
            "m/m = Mink (Black) ou Cinnamon (Agouti). Nécessaire pour que Pearl/Merle s'exprime.",
        "Recessive, separate locus from Mink (M). mo/mo is visually identical to Mink/Cinnamon but does not complement with M — a non-carrier at M paired with mo/mo still shows Mink/Cinnamon.":
            "Récessif, locus distinct de Mink (M). mo/mo est visuellement identique à Mink/Cinnamon mais n'est pas complémentaire de M — un non-porteur en M avec mo/mo montre quand même Mink/Cinnamon.",
        "p/p = Champagne (Black) or Amber (Agouti)":
            "p/p = Champagne (Black) ou Amber (Agouti)",
        "Pe/pe appends Pearl when m/m present. Pe/Pe is lethal.":
            "Pe/pe ajoute Pearl si m/m est présent. Pe/Pe est létal.",
        "r/r = Beige (Black) or Topaz (Agouti)":
            "r/r = Beige (Black) ou Topaz (Agouti)",
        "Me/me appends Merle when m/m present. Me/Me appends Extreme Merle (not lethal, per AFRMA).":
            "Me/me ajoute Merle si m/m est présent. Me/Me ajoute Extreme Merle (non létal, selon l'AFRMA).",
        "Dominant. Dal/dal = Dalmatian. Dal/Dal is lethal.":
            "Dominant. Dal/dal = Dalmatian. Dal/Dal est létal.",
        "Dominant. Dw/dw or Dw/Dw = Downunder; combines with certain H-locus genotypes for a specific compound name.":
            "Dominant. Dw/dw ou Dw/Dw = Downunder ; se combine avec certains génotypes du locus H pour donner un nom composé spécifique.",
        "Multi-allele. H/H = Self (no marking), h/h = Hooded. Hre/Hre (Double Essex) is assumed homozygous lethal.":
            "Allèles multiples. H/H = Self (sans marquage), h/h = Hooded. Hre/Hre (Double Essex) est supposé létal à l'état homozygote.",
        "Recessive, separate from H-locus. hs/hs combines with the H-locus genotype to produce a specific pattern name.":
            "Récessif, distinct du locus H. hs/hs se combine avec le génotype du locus H pour donner un nom de motif spécifique.",
        "Dominant. Ma/ma = Marble. Ma/Ma is possibly lethal/problematic.":
            "Dominant. Ma/ma = Marble. Ma/Ma est potentiellement létal/problématique.",
        "Recessive. ro/ro = Roan (progressive white hairs).":
            "Récessif. ro/ro = Roan (poils blancs progressifs).",
        "Recessive. sf/sf = Snowflake, simply appended to whatever marking phenotype already exists.":
            "Récessif. sf/sf = Snowflake, simplement ajouté au phénotype de marquage déjà présent.",
        "Recessive. wh/wh = Whiteside (both white flanks).":
            "Récessif. wh/wh = Whiteside (les deux flancs blancs).",
        "Dominant. Ws/w = White Spot. Ws/Ws is lethal.":
            "Dominant. Ws/w = White Spot. Ws/Ws est létal.",
        "Dominant. Re/re = Rex, Re/Re = Double Rex.":
            "Dominant. Re/re = Rex, Re/Re = Double Rex.",
        "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Official genetic code unknown.":
            "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Code génétique officiel inconnu.",
        "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is suspected lethal in utero.":
            "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm est soupçonné d'être létal in utero.",
        "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu carries a very high risk of deformities.":
            "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu comporte un risque très élevé de malformations.",
        "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stronger expression). Longer, softer/silkier coat.":
            "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (expression plus forte). Pelage plus long, plus doux/soyeux.",
        "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (distinct stronger expression). Fine, lustrous/satin-like coat.":
            "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (expression nettement plus forte). Pelage fin, lustré/satiné.",
        "Recessive. hr/hr = Hairless (Rhino, no coat).":
            "Récessif. hr/hr = Hairless (Rhino, sans pelage).",
        "Recessive. hrl/hrl = Harley (patchy coat). Official genetic code unknown.":
            "Récessif. hrl/hrl = Harley (pelage irrégulier). Code génétique officiel inconnu.",
        "Recessive. sa/sa = Satin (shiny coat).":
            "Récessif. sa/sa = Satin (pelage brillant).",
        "Recessive. nz/nz = Angora (long coat). New Zealand lines only.":
            "Récessif. nz/nz = Angora (pelage long). Lignées néo-zélandaises uniquement.",
        "Recessive. fz/fz = Fuzz (Nude).":
            "Récessif. fz/fz = Fuzz (Nude).",
        "Recessive. pw/pw = Werewolf (Patchwork).":
            "Récessif. pw/pw = Werewolf (Patchwork).",
        "Recessive. du/du = Dumbo (low-set ears).":
            "Récessif. du/du = Dumbo (oreilles implantées bas).",
        "Recessive. dr/dr = Dwarf (small body size).":
            "Récessif. dr/dr = Dwarf (petite taille).",
        "Dominant, tailless. Mx/mx = Manx. Mx/Mx is homozygous lethal.":
            "Dominant, sans queue. Mx/mx = Manx. Mx/Mx est létal à l'état homozygote.",
        "Some lines are white-bellied agouti (Aw) instead of agouti tan (A/at) • Aw/Aw chinchillas breed true.":
            "Certaines lignées sont white-bellied agouti (Aw) au lieu d'agouti tan (A/at) • les chinchillas Aw/Aw se reproduisent fidèlement.",
        "White-bellied agouti (Aw): agouti top with a white/cream/tan belly. Unstandardized; Aw/A, Aw/at, Aw/a and Aw/ae look the same.":
            "White-bellied agouti (Aw) : dessus agouti avec un ventre blanc/crème/tan. Non standardisé ; Aw/A, Aw/at, Aw/a et Aw/ae ont le même aspect.",
        "Kit selection markers necessary":
            "Sélection sur les marquages Kit nécessaire",
        "Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.":
            "Blue n'est pas confirmé : les sources divergent sur sa nature (dilution (d), non-agouti (a) ou gène de type umbrous). Traité ici comme une dilution récessive.",
        "Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.":
            "Le symbole du locus Cinnamon varie selon les sources (b, c, p). Les petits ont des yeux rubis qui foncent avec l'âge, sauf en combinaison avec un gène de panachure.",
        "Husky carriers (H/h) can already show a slightly lightened coat.":
            "Les porteurs de Husky (H/h) peuvent déjà avoir un pelage légèrement éclairci.",
        "Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.":
            "Dominant Spot : l'homozygote (Ds/Ds) est traité comme létal, mais les sources divergent.",
        "Ds/Ds is treated as lethal; sources disagree on the homozygous effect.":
            "Ds/Ds est traité comme létal ; les sources divergent sur l'effet homozygote.",
        "Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).":
            "Husky + Whiteface est décrit comme un Dark Eared White (oreilles et base des poils grises).",
        "Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.":
            "Platinum s'éclaircit jusqu'au blanc avec l'âge. Son génotype varie selon les sources.",
        "Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.":
            "Récessif. d/d = Blue (Lilac avec Cinnamon). L'identité du gène n'est pas confirmée d'une source à l'autre.",
        "Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.":
            "Récessif. b/b = Cinnamon, un agouti plus clair et crémeux. Les petits ont des yeux rubis qui foncent avec l'âge.",
        "Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.":
            "Whiteface récessif. h/h = Husky (face pâle, dos éclairci). H/h est déjà légèrement éclairci.",
        "Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.":
            "Dominant, létal à l'état homozygote. Wf/wf = face pâle avec un dos à peine éclairci. Donne des blancs en combinaison avec Husky ou Pied.",
        "Recessive. s/s = irregular colour patches with sharp edges.":
            "Récessif. s/s = taches de couleur irrégulières aux bords nets.",
        "Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.":
            "Dominant, taches aux bords flous. Ds/Ds est traité comme létal (les sources divergent). Ds/ds avec s/s = Snowbear.",
        "Recessive. d/d = Sapphire (Agouti base) or Russian Blue (Black base).":
            "Récessif. d/d = Sapphire (base Agouti) ou Russian Blue (base Black).",
        "Recessive. p/p = Yellow Agouti (Agouti base) or Dove (Black base).":
            "Récessif. p/p = Yellow Agouti (base Agouti) ou Dove (base Black).",
        "Recessive. m/m = Brown (Agouti base) or Chocolate (Black base).":
            "Récessif. m/m = Brown (base Agouti) ou Chocolate (base Black).",
        "Dominant. Ma/ma or Ma/Ma overrides the base color entirely with its own named series (Mandarin, Camel, Pink Eyed Mandarin, etc.), regardless of A/a.":
            "Dominant. Ma/ma ou Ma/Ma remplace entièrement la couleur de base par sa propre série de noms (Mandarin, Camel, Pink Eyed Mandarin, etc.), quel que soit A/a.",
        "Dominant. Pe/pe or Pe/Pe = \" Pearl\" suffix onto the base color.":
            "Dominant. Pe/pe ou Pe/Pe = suffixe « Pearl » ajouté à la couleur de base.",
        "Dominant. Me/me or Me/Me = \" Merle\" suffix onto the base color.":
            "Dominant. Me/me ou Me/Me = suffixe « Merle » ajouté à la couleur de base.",
        "Dominant, dosage-independent. U/u or U/U = \" Umbrous\" suffix.":
            "Dominant, indépendant du dosage. U/u ou U/U = suffixe « Umbrous ».",
        "Dominant, homozygous lethal, hybrid/shared gene with Campbells. Mi/mi = \" Ruby Eyed Mottled\" suffix.":
            "Dominant, létal à l'état homozygote, gène hybride/partagé avec le hamster de Campbell. Mi/mi = suffixe « Ruby Eyed Mottled ».",
        "Recessive. s/s = \" Pied\" suffix.":
            "Récessif. s/s = suffixe « Pied ».",
        "Incomplete dominant, homozygous lethal, hybrid/shared gene with Syrian Hamster. Wh/wh = \" Imperial\" suffix.":
            "Dominance incomplète, létal à l'état homozygote, gène hybride/partagé avec le hamster syrien. Wh/wh = suffixe « Imperial ».",
        "Super Satin (Sa/Sa) carries a high risk of health complications.":
            "Super Satin (Sa/Sa) comporte un risque élevé de complications de santé.",
        "A/- = (Golden) Agouti, a/a = Black":
            "A/- = (Golden) Agouti, a/a = Black",
        "Recessive. b/b = Rust (Agouti) or Chocolate (Black).":
            "Récessif. b/b = Rust (Agouti) ou Chocolate (Black).",
        "Recessive, epistatic. cd/cd = Dark-Eared White regardless of base (Red Eyed White with p/p).":
            "Récessif, épistatique. cd/cd = Dark-Eared White quelle que soit la base (Red Eyed White avec p/p).",
        "Recessive. ce/ce = Extreme Dilute Black (Black) or Extreme Dilute Golden (Agouti).":
            "Récessif. ce/ce = Extreme Dilute Black (Black) ou Extreme Dilute Golden (Agouti).",
        "Recessive. d/d = Blue (Black) or Golden Dilute (Agouti).":
            "Récessif. d/d = Blue (Black) ou Golden Dilute (Agouti).",
        "Recessive. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).":
            "Récessif. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).",
        "Recessive, epistatic. e/e = Black Eyed Cream regardless of A-locus base.":
            "Récessif, épistatique. e/e = Black Eyed Cream quelle que soit la base du locus A.",
        "Recessive. p/p = Cinnamon (Agouti) or Dove (Black).":
            "Récessif. p/p = Cinnamon (Agouti) ou Dove (Black).",
        "Incomplete Dominant. Sg/sg = Silver Grey (Agouti, dosage-independent) or Dingy Black (Black). Sg/Sg = Silver Black (Black) — dosage matters on Black/Cream bases only.":
            "Dominance incomplète. Sg/sg = Silver Grey (Agouti, indépendant du dosage) ou Dingy Black (Black). Sg/Sg = Silver Black (Black) — le dosage ne compte que sur les bases Black/Cream.",
        "Incomplete Dominant, homozygous lethal. Lg/lg = Light Grey (Agouti) or Dingy Black (Black).":
            "Dominance incomplète, létal à l'état homozygote. Lg/lg = Light Grey (Agouti) ou Dingy Black (Black).",
        "Dominant. U/u = U/U = Umbrous (same name regardless of dosage) — Mahogany (Black) or Golden Umbrous (Agouti).":
            "Dominant. U/u = U/U = Umbrous (même nom quel que soit le dosage) — Mahogany (Black) ou Golden Umbrous (Agouti).",
        "Dominant. Ba/ba = Ba/Ba = Banded (same name regardless of dosage). Folds into Tricolor with To/to.":
            "Dominant. Ba/ba = Ba/Ba = Banded (même nom quel que soit le dosage). Devient Tricolor avec To/to.",
        "Incomplete Dominant, homozygous lethal in utero. Ds/ds = Dominant Spot. Folds into Tricolor with To/to.":
            "Dominance incomplète, létal in utero à l'état homozygote. Ds/ds = Dominant Spot. Devient Tricolor avec To/to.",
        "Incomplete Dominant, homozygous lethal. Wh/wh = Roan (on e/e base) or White Bellied (on other bases).":
            "Dominance incomplète, létal à l'état homozygote. Wh/wh = Roan (sur base e/e) ou White Bellied (sur les autres bases).",
        "Recessive. s/s = Pied. Folds into Tricolor with To/to.":
            "Récessif. s/s = Pied. Devient Tricolor avec To/to.",
        "Recessive. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled with To/to).":
            "Récessif. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled avec To/to).",
        "Recessive. hr/hr = Hairless.":
            "Récessif. hr/hr = Hairless.",
        "Recessive. l/l = Longhair. l/l + rx/rx = Longhair Rex.":
            "Récessif. l/l = Longhair. l/l + rx/rx = Longhair Rex.",
        "Recessive. rx/rx = Rex. l/l + rx/rx = Longhair Rex.":
            "Récessif. rx/rx = Rex. l/l + rx/rx = Longhair Rex.",
        "Incomplete Dominant, not lethal but homozygote is high-risk. Sa/sa = Satin. Sa/Sa = Super Satin (high risk of complications).":
            "Dominance incomplète, non létal mais l'homozygote est à haut risque. Sa/sa = Satin. Sa/Sa = Super Satin (risque élevé de complications).",
        "Sex-linked (X-linked) Dominant. Males (To/Y) and homozygous females (To/To) share the \"solid\" name; heterozygous females (To/to) show a \"Tortoiseshell\" variant.":
            "Dominant lié au sexe (lié à l'X). Les mâles (To/Y) et les femelles homozygotes (To/To) partagent le nom « uni » ; les femelles hétérozygotes (To/to) montrent une variante « Tortoiseshell ».",
        "A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.":
            "A/- = Agouti (pelage tiqueté, ventre blanc), a/a = couleur unie, ex. Black.",
        "Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.":
            "Plusieurs allèles : C (pleine couleur) > chm (colorpoint) > chh (Himalayan). chm/chm sur Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.",
        "Recessive. d/d lightens the colour; on Black it gives Blue.":
            "Récessif. d/d éclaircit la couleur ; sur Black, cela donne Blue.",
        "Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.":
            "Plusieurs allèles : E > e > ef. e/e = moins de noir et plus de jaune (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, qui s'éclaircit avec l'âge.",
        "Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).":
            "Récessif. g/g supprime presque tout le jaune (Grey Agouti, Slate). L'AGS appelle ce gène underwhite dense (uw[d]).",
        "Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.":
            "Récessif. p/p = yeux roses ou rubis et pelage plus clair, ex. Argente Golden ou Lilac.",
        "Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.":
            "Dominant, létal à l'état homozygote. Sp/ns = Spotted, ns/ns = sans taches.",
        "With one chm or chh allele this colour is usually paler; the AGS puts \"Light\" in front of the name.":
            "Avec un allèle chm ou chh, cette couleur est généralement plus pâle ; l'AGS ajoute alors « Light » devant le nom.",
        "The AGS calls this combination Light Colorpoint Silver Nutmeg.":
            "L'AGS appelle cette combinaison Light Colorpoint Silver Nutmeg.",
        "The AGS calls this combination Silver Schimmel.":
            "L'AGS appelle cette combinaison Silver Schimmel.",
        "The AGS calls this combination Red-Eyed Silver Schimmel.":
            "L'AGS appelle cette combinaison Red-Eyed Silver Schimmel.",
        "The AGS calls this spotted combination Champagne.":
            "L'AGS appelle cette combinaison tachetée Champagne.",
        "The AGS calls this spotted combination Honey Cream.":
            "L'AGS appelle cette combinaison tachetée Honey Cream.",
        "The AGS calls this spotted combination Strawberry Cream.":
            "L'AGS appelle cette combinaison tachetée Strawberry Cream.",
        "Schimmel gerbils are born coloured; the colour fades with age.":
            "Les gerbilles Schimmel naissent colorées ; la couleur s'éclaircit avec l'âge.",
        "There is no generally accepted name for the dilute (d/d) version of this colour.":
            "Il n'existe pas de nom généralement accepté pour la version diluée (d/d) de cette couleur.",
        "Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.":
            "Évitez d'accoupler deux gerbilles tachetées : les petits Sp/Sp meurent avant la naissance.",
        "Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.":
            "Récessif. b/b = Cinnamon, un brun jaunâtre plus clair avec des oreilles roses.",
        "Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.":
            "Récessif. p/p = Argente, un pelage jaune sable avec des yeux roses. Avec b/b ou r/r = Silver Fawn.",
        "Recessive. r/r = red eyes and a lighter coat.":
            "Récessif. r/r = yeux rouges et pelage plus clair.",
        "Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.":
            "Dominant. W/w = Headspot, W/W = Pied, parfois entièrement blanc.",
        "Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.":
            "Ruby Eye Dilution et Cinnamon se ressemblent ; les yeux rouges permettent de les distinguer.",
        "This combination has no official name yet.":
            "Cette combinaison n'a pas encore de nom officiel.",
        "Health: \"scanning\" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.":
            "Santé : du « scanning » (balancement de la tête) et une cécité partielle ont été signalés chez des animaux à la fois Cinnamon et Argente.",
        "Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.":
            "Les porteurs de Cinnamon (B/b) peuvent déjà avoir un pelage et des oreilles légèrement plus clairs.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.":
            "W/W va du panaché au blanc complet, ce que le génotype ne permet pas de prédire. Un animal entièrement blanc s'appelle Platinum.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.":
            "W/W va du panaché au blanc complet, ce que le génotype ne permet pas de prédire. Un animal entièrement blanc s'appelle High White.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.":
            "W/W va du panaché au blanc complet, ce que le génotype ne permet pas de prédire. Un animal entièrement blanc s'appelle Pink Eyed White.",
    },
};
