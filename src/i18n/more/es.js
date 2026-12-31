// Texts that are looked up by their exact English sentence. Loaded together with the locale file.
export default {
    // Messages from the backend, without the final full stop (see utils/serverMessage.js)
    server: {
        "Choose at least one part of the calendar":
            "Elige al menos una parte del calendario.",
        "Choose at least one filter first":
            "Elige primero al menos un filtro.",
        "You have already saved this search":
            "Ya has guardado esta búsqueda.",
        "You can save at most 10 searches":
            "Puedes guardar un máximo de 10 búsquedas.",
        "This search no longer exists":
            "Esta búsqueda ya no existe.",
        "Fill in the name of the sitter":
            "Escribe el nombre del cuidador.",
        "Choose a first and a last day":
            "Elige un primer y un último día.",
        "The last day is in the past":
            "El último día ya ha pasado.",
        "A link can be used for at most 90 days":
            "Un enlace puede usarse un máximo de 90 días.",
        "Choose at least one enclosure":
            "Elige al menos un recinto.",
        "This link no longer exists":
            "Este enlace ya no existe.",
        "You can have at most 10 active links":
            "Puedes tener un máximo de 10 enlaces activos.",
        "This link has been stopped":
            "Este enlace se ha detenido.",
        "This link no longer works. Ask the owner of the animals for a new one":
            "Este enlace ya no funciona. Pide uno nuevo al propietario de los animales.",
        "You can only tick things off on the day itself":
            "Solo puedes marcar cosas el mismo día.",
        "This task has been changed. Look at the list again":
            "Esta tarea ha cambiado. Vuelve a mirar la lista.",
        "It is too early for this dose":
            "Es demasiado pronto para esta dosis.",
        "Write a message first":
            "Escribe primero un mensaje.",
        "You have sent a lot of messages today. Call the owner if it is urgent":
            "Hoy has enviado muchos mensajes. Llama al propietario si es urgente.",
        "Choose a CSV or Excel file":
            "Elegir un archivo CSV o Excel.",
        "No rows were found in this file. The first row must have the names of the columns":
            "No se encontraron filas en este archivo. La primera fila debe tener los nombres de las columnas.",
        "This file is too large. The maximum is 5 MB":
            "Este archivo es demasiado grande. El máximo es 5 MB.",
        "The file could not be read":
            "No se pudo leer el archivo.",
        "The import could not be checked. Try again":
            "No se pudo comprobar la importación. Inténtalo de nuevo.",
        "The import stopped halfway. You can start it again: animals that were already added are skipped":
            "La importación se detuvo a medias. Puedes empezar de nuevo: los animales ya añadidos se omiten.",
        "Login failed. Please check your email and password, and try again. If the user counter does not show a count, server might be down for maintenance":
            "No se pudo iniciar sesión. Comprueba tu correo y contraseña e inténtalo de nuevo. Si el contador de usuarios no muestra ningún número, puede que el servidor esté en mantenimiento.",
        "System is under maintenance. Please check back later":
            "El sistema está en mantenimiento. Vuelve más tarde.",
        "Login blocked: This IP address has been banned from accessing your account":
            "Inicio de sesión bloqueado: esta dirección IP no puede acceder a tu cuenta.",
        "This IP address has been banned from creating accounts":
            "Esta dirección IP no puede crear cuentas.",
        "Invalid credentials: User not found":
            "Datos incorrectos: usuario no encontrado.",
        "Invalid credentials: Password reset required":
            "Datos incorrectos: hay que restablecer la contraseña.",
        "Invalid credentials: Password mismatch":
            "Datos incorrectos: la contraseña no coincide.",
        "Invalid email format":
            "Correo electrónico no válido.",
        "User not found":
            "Usuario no encontrado.",
        "User profile not found":
            "Perfil de usuario no encontrado.",
        "Email, password, and personal name are required":
            "Hacen falta correo, contraseña y nombre personal.",
        "Email, password, and personal name are required for registration":
            "Para registrarte hacen falta correo, contraseña y nombre personal.",
        "Email and verification code are required":
            "Hacen falta el correo y el código de verificación.",
        "Email is required":
            "Falta el correo electrónico.",
        "Email and password are required for login":
            "Para iniciar sesión hacen falta correo y contraseña.",
        "Email, token, and new password are required":
            "Hacen falta el correo, el código y la contraseña nueva.",
        "No pending verification found for this email":
            "No hay ninguna verificación pendiente para este correo.",
        "Email already in use":
            "Este correo ya está en uso.",
        "Email address is already in use":
            "Esta dirección de correo ya está en uso.",
        "Email address is already in use by another account":
            "Otra cuenta ya usa esta dirección de correo.",
        "Email already registered and verified":
            "Este correo ya está registrado y verificado.",
        "Email already verified":
            "Este correo ya está verificado.",
        "Enter the 6-digit verification code":
            "Escribe el código de verificación de 6 cifras.",
        "Failed to change password":
            "No se pudo cambiar la contraseña.",
        "Password must be at least 6 characters long":
            "La contraseña debe tener al menos 6 caracteres.",
        "Password is required":
            "Falta la contraseña.",
        "Password required":
            "Contraseña obligatoria.",
        "Invalid password":
            "Contraseña incorrecta.",
        "2FA not enabled for this account":
            "Esta cuenta no tiene activada la verificación en dos pasos.",
        "2FA code is required":
            "Falta el código de verificación en dos pasos.",
        "No valid 2FA code found. Please request a new code":
            "No hay un código válido. Pide uno nuevo.",
        "Invalid 2FA code":
            "Código de verificación en dos pasos incorrecto.",
        "New email address is required":
            "Falta el correo nuevo.",
        "New email must be different from current email":
            "El correo nuevo debe ser distinto del actual.",
        "If the email exists, a reset link has been sent":
            "Si el correo existe, se ha enviado un enlace para restablecer la contraseña.",
        "Invalid or expired reset token":
            "El enlace para restablecer no es válido o ha caducado.",
        "Invalid reset token":
            "El enlace para restablecer no es válido.",
        "Enter a valid recovery email address":
            "Escribe un correo de recuperación válido.",
        "Recovery email must be different from your sign-in email":
            "El correo de recuperación debe ser distinto del de inicio de sesión.",
        "Current password is required":
            "Falta la contraseña actual.",
        "Current password is incorrect":
            "La contraseña actual es incorrecta.",
        "Request a recovery email verification code first":
            "Pide primero un código para el correo de recuperación.",
        "Recovery email verification code has expired. Request a new code":
            "El código del correo de recuperación ha caducado. Pide uno nuevo.",
        "Too many incorrect codes. Request a new verification code":
            "Demasiados códigos incorrectos. Pide uno nuevo.",
        "Invalid recovery email verification code":
            "Código del correo de recuperación incorrecto.",
        "A verification code has been sent to the recovery email address":
            "Se ha enviado un código al correo de recuperación.",
        "Verification code has expired":
            "El código de verificación ha caducado.",
        "Invalid verification code":
            "Código de verificación incorrecto.",
        "Invalid code format. Must be 6 digits":
            "Formato de código no válido. Deben ser 6 cifras.",
        "No valid verification code found. Please request a new one":
            "No hay un código de verificación válido. Pide uno nuevo.",
        "Too many failed attempts. Please request a new code":
            "Demasiados intentos fallidos. Pide un código nuevo.",
        "Too many attempts. Please wait a while and try again":
            "Demasiados intentos. Espera un rato e inténtalo de nuevo.",
        "Too many attempts. Code blocked":
            "Demasiados intentos. Código bloqueado.",
        "Please wait before requesting a new code":
            "Espera antes de pedir un código nuevo.",
        "No code to resend. Please request a new code":
            "No hay código que reenviar. Pide uno nuevo.",
        "Code resend not available yet":
            "Aún no se puede reenviar el código.",
        "Too many resend attempts":
            "Demasiados reenvíos.",
        "Maximum resend attempts exceeded. Please try again later":
            "Has superado el máximo de reenvíos. Inténtalo más tarde.",
        "Not authorized":
            "Sin autorización.",
        "Admin access required":
            "Se necesita acceso de administrador.",
        "Admin or moderator access required":
            "Se necesita acceso de administrador o moderador.",
        "Animal not found":
            "Animal no encontrado.",
        "Public animal not found":
            "Animal público no encontrado.",
        "One or both animals not found":
            "No se encontró uno o ambos animales.",
        "Could not find one or both animals, or you do not own them":
            "No se encontró uno o ambos animales, o no son tuyos.",
        "Animal not found or you do not have permission to view it":
            "Animal no encontrado o sin permiso para verlo.",
        "Animal not found or you do not have permission to view its logs":
            "Animal no encontrado o sin permiso para ver su historial.",
        "Animal not found or you do not have permission to edit it":
            "Animal no encontrado o sin permiso para editarlo.",
        "Animal not found or you do not have permission to delete it":
            "Animal no encontrado o sin permiso para eliminarlo.",
        "Animal not found or access denied":
            "Animal no encontrado o acceso denegado.",
        "Animal not found or does not belong to user":
            "Animal no encontrado o no es del usuario.",
        "Animal not found or user does not own this animal":
            "Animal no encontrado o el usuario no es su propietario.",
        "Animal not found or does not own this animal":
            "Animal no encontrado o no es propietario de este animal.",
        "Animal not found or you do not own this animal":
            "Animal no encontrado o no es tuyo.",
        "Animal not found or you are not the owner":
            "Animal no encontrado o no eres el propietario.",
        "Animal not found or you are not the current owner":
            "Animal no encontrado o no eres el propietario actual.",
        "Some animals were not found or you are not the owner":
            "No se encontraron algunos animales o no son tuyos.",
        "Feeding quantity must be a positive number":
            "La cantidad de comida debe ser un número positivo.",
        "Parents must be the same species":
            "Los padres deben ser de la misma especie.",
        "Name is required":
            "Falta el nombre.",
        "Species is required":
            "Falta la especie.",
        "Species name is required":
            "Falta el nombre de la especie.",
        "Species already exists":
            "La especie ya existe.",
        "Name and category are required":
            "Faltan el nombre y la categoría.",
        "One of these animals has a pending transfer request. Withdraw it before merging":
            "Uno de estos animales tiene una solicitud de traspaso pendiente. Retírala antes de unirlos.",
        "This animal was transferred to you by someone else and cannot be removed by merging. Keep this one instead":
            "Otra persona te traspasó este animal, así que no se puede quitar al unir. Conserva este en su lugar.",
        "These animals have changed in the meantime. Compare them again":
            "Estos animales han cambiado mientras tanto. Compáralos de nuevo.",
        "Failed to compare animals":
            "No se pudieron comparar los animales.",
        "These animals are recorded as parent and offspring, so they cannot be merged":
            "Estos animales constan como progenitor y cría, así que no se pueden unir.",
        "This animal has a pending transfer request. Withdraw it before deleting":
            "Este animal tiene una solicitud de traspaso pendiente. Retírala antes de eliminarlo.",
        "You received this animal from someone else, so you cannot delete it. You can return it, pass it on or archive it":
            "Recibiste este animal de otra persona, así que no puedes eliminarlo. Puedes devolverlo, traspasarlo o archivarlo.",
        "Transfer type is invalid":
            "El tipo de traspaso no es válido.",
        "This animal has changed owner in the meantime":
            "Este animal ha cambiado de propietario mientras tanto.",
        "Animal not found or you did not make its profile":
            "Animal no encontrado o no creaste tú su perfil.",
        "The current owner no longer has an account":
            "El propietario actual ya no tiene cuenta.",
        "The person you got this animal from no longer has an account":
            "La persona que te dio este animal ya no tiene cuenta.",
        "You are not authorized to send a reminder for this transfer":
            "No puedes enviar un recordatorio de este traspaso.",
        "You can send one reminder per day":
            "Puedes enviar un recordatorio al día.",
        "Invalid transfer request":
            "Solicitud de traspaso no válida.",
        "Internal server error while handling the transfer":
            "Error interno del servidor al gestionar el traspaso.",
        "Not authorized to recall this animal":
            "No puedes reclamar este animal.",
        "Original owner profile not found":
            "No se encontró el perfil del propietario original.",
        "You cannot hide animals you own. Use delete instead":
            "No puedes ocultar animales tuyos. Usa eliminar.",
        "You do not have view-only access to this animal":
            "No tienes acceso de solo lectura a este animal.",
        "Social media URL too long":
            "La URL de la red social es demasiado larga.",
        "Litter not found":
            "Camada no encontrada.",
        "Not your litter":
            "Esta camada no es tuya.",
        "Litter not found or access denied":
            "Camada no encontrada o acceso denegado.",
        "Litter not found or does not belong to user":
            "Camada no encontrada o no es del usuario.",
        "Litter not found or user does not own this litter":
            "Camada no encontrada o el usuario no es su propietario.",
        "Maximum of 5 images per litter":
            "Máximo 5 imágenes por camada.",
        "Image too large (maximum 500 KB). Please pick a smaller image or crop it first":
            "Imagen demasiado grande (máximo 500 KB). Elige una más pequeña o recórtala antes.",
        "Invalid image file":
            "Archivo de imagen no válido.",
        "No image file provided":
            "No se envió ninguna imagen.",
        "Image not found":
            "Imagen no encontrada.",
        "No file uploaded":
            "No se subió ningún archivo.",
        "File upload error":
            "Error al subir el archivo.",
        "Upload failed":
            "Error al subir.",
        "Upload to storage failed":
            "Error al subir al almacenamiento.",
        "Document upload failed":
            "Error al subir el documento.",
        "Document upload to storage failed":
            "Error al subir el documento al almacenamiento.",
        "Uploaded file exceeds 5MB limit. Please compress the image or choose a smaller file":
            "El archivo supera los 5 MB. Comprime la imagen o elige un archivo más pequeño.",
        "Unsupported file type. Only PNG and JPEG images are allowed":
            "Tipo de archivo no compatible. Solo se permiten imágenes PNG y JPEG.",
        "Files must be 5 MB or smaller":
            "Los archivos deben pesar 5 MB o menos.",
        "Could not read the uploaded file":
            "No se pudo leer el archivo subido.",
        "That file does not look like a valid image or PDF":
            "Ese archivo no parece una imagen o un PDF válido.",
        "Private file storage is not set up yet, so files cannot be attached":
            "El almacenamiento privado aún no está configurado, así que no se pueden adjuntar archivos.",
        "Attachment not found":
            "Archivo adjunto no encontrado.",
        "The stored file could not be found":
            "No se encontró el archivo guardado.",
        "This older attachment is not stored privately. Please re-attach it":
            "Este adjunto antiguo no está guardado en privado. Vuelve a adjuntarlo.",
        "Transaction not found":
            "Transacción no encontrada.",
        "Transaction not found or access denied":
            "Transacción no encontrada o acceso denegado.",
        "Invalid price. Must be 0 or greater":
            "Precio no válido. Debe ser 0 o más.",
        "Price must be a valid, non-negative number":
            "El precio debe ser un número válido, no negativo.",
        "Amount must be a positive number":
            "El importe debe ser un número positivo.",
        "Amount must be greater than 0":
            "El importe debe ser mayor que 0.",
        "Date is required":
            "Falta la fecha.",
        "Invalid date":
            "Fecha no válida.",
        "Invalid year":
            "Año no válido.",
        "Category and description are required":
            "Faltan la categoría y la descripción.",
        "Maximum 5 images allowed per report":
            "Máximo 5 imágenes por informe.",
        "Bug report not found":
            "Informe de error no encontrado.",
        "Feedback text is required":
            "Falta el texto del comentario.",
        "Text is required":
            "Falta el texto.",
        "Template not found":
            "Plantilla no encontrada.",
        "Maximum 100 collections allowed":
            "Se permiten 100 colecciones como máximo.",
        "Maximum 100 general tasks allowed":
            "Se permiten 100 tareas generales como máximo.",
        "Maximum 10 breeding lines allowed":
            "Se permiten 10 líneas de cría como máximo.",
        "Contact not found":
            "Contacto no encontrado.",
        "Contact must have at least one category":
            "El contacto debe tener al menos una categoría.",
        "At least one name (personal or breeder) is required":
            "Falta al menos un nombre (personal o de criador).",
        "Enclosure not found":
            "Recinto no encontrado.",
        "Enclosure name is required":
            "Falta el nombre del recinto.",
        "Task not found in this enclosure":
            "Tarea no encontrada en este recinto.",
        "No enclosure is assigned to this animal":
            "Este animal no tiene recinto asignado.",
        "Assigned enclosure not found":
            "Recinto asignado no encontrado.",
        "Name and type are required":
            "Faltan el nombre y el tipo.",
        "A room must have a parent building":
            "Una habitación debe pertenecer a un edificio.",
        "Location not found":
            "Ubicación no encontrada.",
        "Please fill in all required fields":
            "Rellena todos los campos obligatorios.",
        "Please agree to all policy acknowledgements":
            "Marca todas las confirmaciones.",
        "Favorite not found":
            "Favorito no encontrado.",
        "Cannot favorite yourself":
            "No puedes marcarte como favorito.",
        "That dose is no longer pending":
            "Esa dosis ya no está pendiente.",
        "Cannot send message to yourself":
            "No puedes enviarte mensajes.",
        "You have disabled messages. Enable messages to send them":
            "Has desactivado los mensajes. Actívalos para poder enviar.",
        "This user has disabled messages":
            "Este usuario ha desactivado los mensajes.",
        "Cannot send message to this user":
            "No puedes enviar mensajes a este usuario.",
        "Message text or at least one image is required":
            "Falta el texto del mensaje o al menos una imagen.",
        "Message not found":
            "Mensaje no encontrado.",
        "Cannot block yourself":
            "No puedes bloquearte.",
        "Public profile not found":
            "Perfil público no encontrado.",
        "Notification not found":
            "Notificación no encontrada.",
        "Notification already processed":
            "La notificación ya se ha procesado.",
        "Provide a breeder/user and/or an animal to search for":
            "Indica un criador/usuario y/o un animal que buscar.",
        "Creator not found":
            "Creador no encontrado.",
        "Breeder not found":
            "Criador no encontrado.",
        "You cannot rate yourself":
            "No puedes valorarte.",
        "Score must be between 1 and 5":
            "La puntuación debe estar entre 1 y 5.",
        "User to be reported not found":
            "Usuario por denunciar no encontrado.",
        "Reported user not found":
            "Usuario denunciado no encontrado.",
        "Animal to be reported not found":
            "Animal por denunciar no encontrado.",
        "Not authorized to report this message":
            "No puedes denunciar este mensaje.",
        "reason is required":
            "Falta el motivo.",
        "Invalid SimpleBreed profile URL or username":
            "URL o nombre de usuario de SimpleBreed no válido.",
        "Could not parse the SimpleBreed profile page":
            "No se pudo leer la página del perfil de SimpleBreed.",
        "No animals found on this SimpleBreed profile. The account may be private or empty":
            "No se encontraron animales en este perfil de SimpleBreed. La cuenta puede ser privada o estar vacía.",
        "No file uploaded. Attach a .json or .zip file as multipart field \"file\"":
            "No se subió ningún archivo. Adjunta un .json o .zip en el campo “file”.",
        "Unsupported file type. Upload a .json, .zip, or .xlsx file":
            "Tipo de archivo no compatible. Sube un archivo .json, .zip o .xlsx.",
        "Top-level JSON must be an object with section keys (animals, litters, etc.)":
            "El JSON debe ser un objeto con secciones (animals, litters, etc.).",
        "No files uploaded. Attach animals and/or breedingrecords CSV files":
            "No se subieron archivos. Adjunta CSV de animals y/o breedingrecords.",
        "No files uploaded. Attach animals and/or breedingpairs CSV files":
            "No se subieron archivos. Adjunta CSV de animals y/o breedingpairs.",
        "species is required when importing animals":
            "La especie es obligatoria al importar animales.",
        "Export failed":
            "Error al exportar.",
        "Template export failed":
            "Error al exportar la plantilla.",
        "Supply item not found":
            "Suministro no encontrado.",
        "Choose a litter or an animal to use this supply for":
            "Elige una camada o un animal para usar este suministro.",
        "Usage entry not found":
            "Registro de uso no encontrado.",
        "The share must be a whole number from 1 to 100":
            "La parte debe ser un número entero de 1 a 100.",
        "To give the whole animal away, use a transfer":
            "Para dar el animal entero, usa un traspaso.",
        "This person does not have such a large share":
            "Esta persona no tiene una parte tan grande.",
        "This contract is not valid":
            "Este contrato no es válido.",
        "Choose only one agreement about breeding":
            "Elige solo un acuerdo sobre la cría.",
        "Your own text is too long":
            "Tu propio texto es demasiado largo.",
        "Tick at least one agreement or write your own text":
            "Marca al menos un acuerdo o escribe tu propio texto.",
        "Contract not found":
            "Contrato no encontrado.",
        "Give the template a name":
            "Pon un nombre a la plantilla.",
        "You can save up to 50 templates. Delete some first":
            "Puedes guardar hasta 50 plantillas. Elimina alguna antes.",
        "A contract goes with this animal. Read it first; then you can agree. Do you not see the contract? Update the app":
            "Este animal lleva un contrato. Léelo primero y después podrás aceptar. ¿No ves el contrato? Actualiza la aplicación.",
        "The other owners have to agree first":
            "Los demás propietarios deben aceptar antes.",
        "The shares of this animal have changed in the meantime":
            "Las partes de este animal han cambiado mientras tanto.",
        "This animal is shared with someone else. Stop sharing it first":
            "Este animal se comparte con otra persona. Deja de compartirlo antes.",
        "This animal is shared with someone else. Stop sharing it first, or keep this one instead":
            "Este animal se comparte con otra persona. Deja de compartirlo antes o conserva este en su lugar.",
        "This animal is not shared any more":
            "Este animal ya no se comparte.",
        "Fill in a valid amount and date":
            "Escribe un importe y una fecha válidos.",
        "There is nothing left to settle with this person":
            "Ya no queda nada por saldar con esta persona.",
        "Something went wrong. Please try again":
            "Algo salió mal. Inténtalo de nuevo.",
        "This animal already has a pending transfer request":
            "Este animal ya tiene una solicitud de traspaso pendiente.",
        "Transfer not found":
            "Traspaso no encontrado.",
        "You are not authorized to accept this transfer":
            "No puedes aceptar este traspaso.",
        "You are not authorized to decline this transfer":
            "No puedes rechazar este traspaso.",
        "You are not authorized to withdraw this transfer":
            "No puedes retirar este traspaso.",
        "Transfer has already been responded to":
            "Este traspaso ya tiene respuesta.",
        "Only pending transfers can be withdrawn":
            "Solo se pueden retirar traspasos pendientes.",
        "This animal has no original breeder/owner to return to":
            "Este animal no tiene criador/propietario original al que volver.",
        "At least one animal must be provided":
            "Hay que indicar al menos un animal.",
        "Recipient user not found":
            "Usuario destinatario no encontrado.",
        "Sender cannot be the same as recipient":
            "El remitente y el destinatario no pueden ser el mismo.",
        "No pending transfers found in this batch":
            "No hay traspasos pendientes en este grupo.",
        "At least one species is required":
            "Falta al menos una especie.",
        "Waitlist entry not found":
            "Entrada de la lista de espera no encontrada.",
        "Push notifications are not configured on this server":
            "Las notificaciones push no están configuradas en este servidor.",
        "Enter a name and a date for the show":
            "Escribe el nombre y la fecha de la exposición.",
        "The end date cannot be before the start date":
            "La fecha final no puede ser anterior a la inicial.",
        "A show can last 31 days at most":
            "Una exposición puede durar 31 días como máximo.",
        "The entry deadline cannot be after the show":
            "El plazo de inscripción no puede ser posterior a la exposición.",
        "Show not found":
            "Exposición no encontrada.",
        "Something went wrong while saving or loading the show":
            "Algo salió mal al guardar o cargar la exposición.",
        "Show deleted":
            "Exposición eliminada.",
        "Breeding line not found":
            "Línea de cría no encontrada.",
        "The list could not be loaded":
            "No se pudo cargar la lista.",
        "Choose a reason and at least one animal":
            "Elige un motivo y al menos un animal.",
        "The reason could not be saved":
            "No se pudo guardar el motivo.",
        "The breeding line report could not be made":
            "No se pudo crear el informe de la línea de cría.",
        "Choose a male and a female":
            "Elige un macho y una hembra.",
        "You can only use animals from your own records":
            "Solo puedes usar animales de tus propios registros.",
        "Both animals must be the same species":
            "Ambos animales deben ser de la misma especie.",
        "You already saved this pair":
            "Ya has guardado esta pareja.",
        "You can save up to 200 trial pairs. Delete some first":
            "Puedes guardar hasta 200 parejas de prueba. Elimina alguna antes.",
        "Something went wrong with the trial pairs":
            "Algo salió mal con las parejas de prueba.",
        "Trial pair not found":
            "Pareja de prueba no encontrada.",
        "Trial pair deleted":
            "Pareja de prueba eliminada.",
        "Too many or invalid pairs":
            "Demasiadas parejas o parejas no válidas.",
        "This account is going to be deleted. Sign in again if you want to keep it":
            "Esta cuenta se va a eliminar. Inicia sesión de nuevo si quieres conservarla.",
        "Failed to delete account":
            "No se pudo eliminar la cuenta.",
        "Network Error":
            "Error de red.",
    },
    // Same order as SERVER_PATTERNS in i18n/serverPatterns.js
    serverPatterns: [
        "“{1}” se ha unido a “{2}”.",
        "El animal {1} ya tiene una solicitud de traspaso pendiente.",
        "{1} no se puede convertir a {2}, la unidad de tus existencias. Elige unidades compatibles.",
        "El nombre de esta colección es demasiado largo: {1}",
        "No se pudo leer el archivo: {1}",
        "No se pudo leer el archivo CSV: {1}",
        "{1} ya tiene valores de gestación y destete.",
        "Esta dosis ya se ha pospuesto {1} veces.",
        "Espera {1} segundos más antes de volver a enviar el código.",
        "La especie “{1}” ya existe.",
        "Puedes tener como máximo {1} campos propios.",
        "El título “{1}” es demasiado largo (máximo 100 caracteres).",
        "El texto de “{1}” es demasiado largo (máximo 2000 caracteres).",
        "Uno de los textos de tu perfil es demasiado largo (máximo 2000 caracteres).",
        "Un animal con este estado no se puede asignar a un recinto.",
        "La solicitud ha fallado (código {1}).",
    ],
    serverFault: "Algo salió mal en el servidor. Inténtalo de nuevo más tarde.",
    // Explanations of genes (see geneText.js); names of varieties and morphs stay English
    genes: {
        "Multiple alleles controlling base color with complex dominance. e.g. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)":
            "Varios alelos que controlan el color base con dominancia compleja. P. ej. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)",
        "Recessive. Turns black pigment brown. e.g. Chocolate (b/b), Cinnamon (b/b + Agouti)":
            "Recesivo. Vuelve marrón el pigmento negro. P. ej. Chocolate (b/b), Cinnamon (b/b + Agouti)",
        "Recessive. Dilutes pigment. e.g. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)":
            "Recesivo. Diluye el pigmento. P. ej. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)",
        "Recessive. Dilutes pigment. e.g. Blue (d/d on black), Blue Agouti (d/d on agouti)":
            "Recesivo. Diluye el pigmento. P. ej. Blue (d/d sobre negro), Blue Agouti (d/d sobre agouti)",
        "Recessive. Controls pigment expression. e.g. Recessive Red (e/e)":
            "Recesivo. Controla la expresión del pigmento. P. ej. Recessive Red (e/e)",
        "Recessive. Dilutes black pigment to a blue-grey (leaden) colour, independent of the D locus.":
            "Recesivo. Diluye el pigmento negro a un gris azulado (leaden), independiente del locus D.",
        "Recessive. Dilutes pigment with pink eyes. e.g. Dove (p/p on black), Argente (p/p on agouti)":
            "Recesivo. Diluye el pigmento, con ojos rosas. P. ej. Dove (p/p sobre negro), Argente (p/p sobre agouti)",
        "Recessive. White spotting patterns. e.g. Pied (s/s), Hereford (s/s+), Dutch (s/s+). The + represents polygenic modifiers that affect spotting pattern specifics.":
            "Recesivo. Patrones de manchas blancas. P. ej. Pied (s/s), Hereford (s/s+), Dutch (s/s+). El + indica modificadores poligénicos que influyen en los detalles del patrón.",
        "Recessive. White belt of spotting across the back, often joining the belly spot to circle the body. e.g. Belted (bt/bt). Separate gene from Pied (S locus) • Adamts20, chr15. Het Bt/bt is usually solid, occasionally a belly spot.":
            "Recesivo. Banda blanca que cruza el dorso y a menudo se une a la mancha del vientre rodeando el cuerpo. P. ej. Belted (bt/bt). Es un gen distinto de Pied (locus S) • Adamts20, chr15. El heterocigoto Bt/bt suele ser liso, a veces con una mancha en el vientre.",
        "Dominant darkening modifier. Contributes to Sable when combined with Tan (at/-)":
            "Modificador dominante que oscurece. Contribuye a Sable combinado con Tan (at/-)",
        "Dominant. White spotting patterns. e.g. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)":
            "Dominante. Patrones de manchas blancas. P. ej. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)",
        "Dominant. White facial/body patches. e.g. Splashed (Spl/-). Tricolor = Splashed + Pied":
            "Dominante. Manchas blancas en la cara y el cuerpo. P. ej. Splashed (Spl/-). Tricolor = Splashed + Pied",
        "Recessive. Intermingled white hairs. e.g. Roan (rn/rn - evenly intermingled white hairs), Merle (rn/rn - intermingled white hairs + solid patches of original color)":
            "Recesivo. Pelos blancos entremezclados. P. ej. Roan (rn/rn, pelos blancos mezclados por igual), Merle (rn/rn, pelos blancos mezclados + manchas lisas del color original)",
        "Recessive. Silvering/ticking on coat. e.g. Pearl, Silvered. Not to be confused with the separate \"Silver\" phenotype (a/a d/d p/p).":
            "Recesivo. Plateado/ticking en el pelaje. P. ej. Pearl, Silvered. No confundir con el fenotipo aparte “Silver” (a/a d/d p/p).",
        "Sex-linked brindle • X-linked dominant gene. Females (Mobr/mobr) express brindling due to mosaic X-inactivation; Mobr/Mobr does not occur (always lethal). Males (Mobr/Y) also express it with copper deficiency but only survive ~2 weeks, so they can never sire offspring.":
            "Brindle ligado al sexo • gen dominante en el cromosoma X. Las hembras (Mobr/mobr) muestran el atigrado por la inactivación en mosaico del X; Mobr/Mobr no existe (siempre letal). Los machos (Mobr/Y) también lo muestran, con falta de cobre, pero solo viven unas 2 semanas y nunca pueden tener crías.",
        "Controls base coat length. Go/Go (wildtype) is shorthaired; go is the recessive longhair mutation. e.g. Shorthair (Go/-), Longhair (go/go)":
            "Controla el largo del pelo. Go/Go (tipo salvaje) es de pelo corto; go es la mutación recesiva de pelo largo. P. ej. Shorthair (Go/-), Longhair (go/go)",
        "Dominant. Curly coat. e.g. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)":
            "Dominante. Pelo rizado. P. ej. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)",
        "High-sheen silky coat. Satin is recessive; only sa/sa shows the satin phenotype.":
            "Pelo sedoso muy brillante. Satin es recesivo; solo sa/sa muestra el fenotipo satin.",
        "Whorls/rosettes in coat. Also called Abyssinian. Recessive; rst/rst shows rosette phenotype.":
            "Remolinos/rosetas en el pelaje. También llamado Abyssinian. Recesivo; rst/rst muestra el fenotipo rosette.",
        "Recessive. Short fuzzy coat (fz/fz). Combined with other coat genes (e.g. Satin, Astrex) it creates unique textures.":
            "Recesivo. Pelo corto y rizado (fz/fz). Combinado con otros genes del pelaje (p. ej. Satin, Astrex) crea texturas únicas.",
        "Causes hairlessness. Dominant gene; Nu/- removes all coat expression, overriding other coat genes.":
            "Causa falta de pelo. Gen dominante; Nu/- elimina todo el pelaje y anula los demás genes del pelo.",
        "Incomplete genotype (a/-). Actual genotype could be a/a or a/ae.":
            "Genotipo incompleto (a/-). El real puede ser a/a o a/ae.",
        "Pied (with modifiers)":
            "Pied (con modificadores)",
        "Likely off-white to white.":
            "Probablemente de blanco roto a blanco.",
        "Likely off-white to white, depending on modifiers.":
            "Probablemente de blanco roto a blanco, según los modificadores.",
        "Likely creamish to white, depending on modifiers.":
            "Probablemente de crema a blanco, según los modificadores.",
        "Select A-locus (use a/a for self) for full phenotype calculation":
            "Elige el locus A (a/a para self) para calcular el fenotipo completo",
        "This gene combination does not affect phenotype":
            "Esta combinación de genes no influye en el fenotipo",
        "s+ indicates polygenic modifiers affecting the spotting pattern (e.g., Hereford, Dutch).":
            "s+ indica modificadores poligénicos que influyen en el patrón de manchas (p. ej., Hereford, Dutch).",
        "Possibly lethal depending on line":
            "Posiblemente letal según la línea",
        "Leaden looks like Blue; tan belly can stay richer.":
            "Leaden se parece a Blue; el vientre tan puede quedar más intenso.",
        "Leaden might mask recessive red.":
            "Leaden puede ocultar el recessive red.",
        "Ay, Avy and e/e can look identical so which are present can only be determined by genotype.":
            "Ay, Avy y e/e pueden verse iguales, así que solo el genotipo dice cuáles están presentes.",
        "Often called sable in the hobby.":
            "Entre aficionados se llama a menudo sable.",
        "Often called Brindle Sable in the hobby.":
            "Entre aficionados se llama a menudo Brindle Sable.",
        "Belly may appear tan, cream or fox due to Aw.":
            "El vientre puede verse tan, crema o fox por Aw.",
        "Recessive. pi/pi = Piebald.":
            "Recesivo. pi/pi = Piebald.",
        "Recessive. cl/cl = Clown. Cl + Cry combo = \"Crypton\"; Cl + Mig combo = \"Mixer\".":
            "Recesivo. cl/cl = Clown. combinación Cl + Cry = “Crypton”; combinación Cl + Mig = “Mixer”.",
        "Recessive. gs/gs = Genetic Stripe.":
            "Recesivo. gs/gs = Genetic Stripe.",
        "Recessive. ax/ax = Axanthic. Real-world Axanthic has several distinct lines (VPI, TSK, Joppa, etc.); simplified here as one locus.":
            "Recesivo. ax/ax = Axanthic. En la realidad hay varias líneas Axanthic distintas (VPI, TSK, Joppa, etc.); aquí se simplifica como un solo locus.",
        "Recessive. hy/hy = Hypomelanistic (\"Hypo\"/\"Ghost\").":
            "Recesivo. hy/hy = Hypomelanistic (“Hypo”/“Ghost”).",
        "Recessive. cml/cml = Caramel.":
            "Recesivo. cml/cml = Caramel.",
        "Recessive. dg/dg = Desert Ghost.":
            "Recesivo. dg/dg = Desert Ghost.",
        "Recessive. sun/sun = Sunset.":
            "Recesivo. sun/sun = Sunset.",
        "Recessive. rax/rax = Red Axanthic. A distinct, non-complementary line from standard Axanthic.":
            "Recesivo. rax/rax = Red Axanthic. Línea distinta y no complementaria del Axanthic normal.",
        "Recessive. tof/tof = Toffee.":
            "Recesivo. tof/tof = Toffee.",
        "Recessive. lav/lav = Lavender Albino. A distinct, non-complementary line from Albino/Candy.":
            "Recesivo. lav/lav = Lavender Albino. Línea distinta y no complementaria de Albino/Candy.",
        "Recessive. ult/ult = Ultramel. A distinct hypo/albino-adjacent line.":
            "Recesivo. ult/ult = Ultramel. Línea distinta, cercana a hypo/albino.",
        "Recessive. leo/leo = Leopard.":
            "Recesivo. leo/leo = Leopard.",
        "Recessive. cry/cry = Cryptic (striped neck, missing eye stripes). Cry + Cl combo = \"Crypton\".":
            "Recesivo. cry/cry = Cryptic (cuello rayado, sin rayas en los ojos). combinación Cry + Cl = “Crypton”.",
        "Recessive. mig/mig = Migraine, a distinct line from Cryptic. Mig + Cl combo = \"Mixer\".":
            "Recesivo. mig/mig = Migraine, línea distinta de Cryptic. combinación Mig + Cl = “Mixer”.",
        "Recessive. vnt/vnt = Vanta (reduced pattern, darker appearance). Resembles Zebra but is genetically distinct.":
            "Recesivo. vnt/vnt = Vanta (patrón reducido, aspecto más oscuro). Se parece a Zebra, pero es genéticamente distinto.",
        "Recessive. zbr/zbr = Zebra (reduced pattern, darker appearance). Distinct from Vanta.":
            "Recesivo. zbr/zbr = Zebra (patrón reducido, aspecto más oscuro). Distinto de Vanta.",
        "Recessive. shr/shr = Sahara (a bright morph that gets better looking/brighter with age). Similar to Desert Ghost but kept as its own locus.":
            "Recesivo. shr/shr = Sahara (morfo claro que gana belleza y luminosidad con la edad). Parecido a Desert Ghost, pero se trata como locus propio.",
        "Recessive. rbw/rbw = Rainbow (\"a type of albino\" with orange/purple tones). Modeled as its own standalone locus, separate from Albino/Candy.":
            "Recesivo. rbw/rbw = Rainbow (“un tipo de albino” con tonos naranja/morado). Se trata como locus propio, separado de Albino/Candy.",
        "Recessive. pnt/pnt = Paint (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recesivo. pnt/pnt = Paint (morfo oscuro, raya dorsal marcada, alien heads pixeladas, blushing intenso).",
        "Recessive. snt/snt = Sentinel (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recesivo. snt/snt = Sentinel (morfo oscuro, raya dorsal marcada, alien heads pixeladas, blushing intenso).",
        "Recessive. spd/spd = Speckled (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recesivo. spd/spd = Speckled (morfo oscuro, raya dorsal marcada, alien heads pixeladas, blushing intenso).",
        "Incomplete Dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.":
            "Dominante incompleto. Pas/pas = Pastel, Pas/Pas = Super Pastel.",
        "Incomplete Dominant. En/en = Enchi, En/En = Super Enchi. En + Jol combo = \"Enchi Jolt\".":
            "Dominante incompleto. En/en = Enchi, En/En = Super Enchi. combinación En + Jol = “Enchi Jolt”.",
        "Incomplete Dominant. Fi/fi = Fire, Fi/Fi = Black Fire.":
            "Dominante incompleto. Fi/fi = Fire, Fi/Fi = Black Fire.",
        "Incomplete Dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab combo = \"Saar Sable\"; Bon + Cho combo = \"Bongo Saar\".":
            "Dominante incompleto. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. combinación Cho + Sab = “Saar Sable”; combinación Bon + Cho = “Bongo Saar”.",
        "Incomplete Dominant. Van/van = Vanilla, Van/Van = Super Vanilla.":
            "Dominante incompleto. Van/van = Vanilla, Van/Van = Super Vanilla.",
        "Incomplete Dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk combo = \"Puma\".":
            "Dominante incompleto. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. combinación Yb + Spk = “Puma”.",
        "Incomplete Dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — visually similar to Yellow Belly but genetically distinct. Grv + Yb combo = \"Highway\".":
            "Dominante incompleto. Grv/grv = Gravel, Grv/Grv = Super Gravel: visualmente parecido a Yellow Belly, pero genéticamente distinto. combinación Grv + Yb = “Highway”.",
        "Incomplete Dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus combo = \"The Diamond\".":
            "Dominante incompleto. Spc/spc = Special, Spc/Spc = Super Special. combinación Spc + Rus = “The Diamond”.",
        "Incomplete Dominant. Ob/ob = Orange Belly (intense flaming/blushing, related to Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd combo = \"Ob Redhead\".":
            "Dominante incompleto. Ob/ob = Orange Belly (flaming/blushing intenso, relacionado con Yellow Belly), Ob/Ob = Super Orange Belly. combinación Ob + Rhd = “Ob Redhead”.",
        "Incomplete Dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha combo = \"Opal Diamond\"; Rus + Hon combo = \"Cassandra\".":
            "Dominante incompleto. Rus/rus = Russo, Rus/Rus = Super Russo. combinación Rus + Pha = “Opal Diamond”; combinación Rus + Hon = “Cassandra”.",
        "Incomplete Dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb combo = \"Super Stripe\".":
            "Dominante incompleto. Spe/spe = Specter, Spe/Spe = Super Specter. combinación Spe + Yb = “Super Stripe”.",
        "Incomplete Dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj combo = \"Mystic Potion\".":
            "Dominante incompleto. Mys/mys = Mystic, Mys/Mys = Super Mystic. combinación Mys + Moj = “Mystic Potion”.",
        "Incomplete Dominant. Chn/chn = Chino, Chn/Chn = Super Chino (described as looking like a brighter Phantom).":
            "Dominante incompleto. Chn/chn = Chino, Chn/Chn = Super Chino (se describe como un Phantom más claro).",
        "Incomplete Dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus combo = \"Cassandra\"; Hon + Pha combo = \"Leche\"; Hon + Moj combo = \"Mohoney\".":
            "Dominante incompleto. Hon/hon = Honey, Hon/Hon = Super Honey. combinación Hon + Rus = “Cassandra”; combinación Hon + Pha = “Leche”; combinación Hon + Moj = “Mohoney”.",
        "Incomplete Dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tends to dominate the look of most other morphs it's combined with.":
            "Dominante incompleto. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Suele dominar el aspecto de casi todos los morfos con los que se combina.",
        "Incomplete Dominant. Sch/sch = Scaleless Head (missing scales between the eyes, divided anal scale, reduced pattern); Sch/Sch = Scaleless (full-body scaleless).":
            "Dominante incompleto. Sch/sch = Scaleless Head (sin escamas entre los ojos, escama anal dividida, patrón reducido); Sch/Sch = Scaleless (sin escamas en todo el cuerpo).",
        "Incomplete Dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.":
            "Dominante incompleto. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.",
        "Incomplete Dominant. Asp/asp = Asphalt (looks almost normal except extensive flaming), Asp/Asp = Super Asphalt.":
            "Dominante incompleto. Asp/asp = Asphalt (aspecto casi normal, salvo mucho flaming), Asp/Asp = Super Asphalt.",
        "Incomplete Dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor combo = \"Jolt Lori\"; Jol + Raz combo = \"Jolt Razor\"; En + Jol combo = \"Enchi Jolt\".":
            "Dominante incompleto. Jol/jol = Jolt, Jol/Jol = Super Jolt. combinación Jol + Lor = “Jolt Lori”; combinación Jol + Raz = “Jolt Razor”; combinación En + Jol = “Enchi Jolt”.",
        "Incomplete Dominant. Lor/lor = Lori (genetic black back, increased pigmentation, darker look), Lor/Lor = Super Lori. Lor + Raz combo = \"Lori Razor\".":
            "Dominante incompleto. Lor/lor = Lori (dorso negro genético, más pigmentación, aspecto más oscuro), Lor/Lor = Super Lori. combinación Lor + Raz = “Lori Razor”.",
        "Incomplete Dominant. Raz/raz = Razor (high contrast, black background, gold/rust patterning), Raz/Raz = Super Razor.":
            "Dominante incompleto. Raz/raz = Razor (alto contraste, fondo negro, patrón dorado/óxido), Raz/Raz = Super Razor.",
        "Incomplete Dominant. Bon/bon = Bongo (black back, slightly darker overall color, reduced alien heads), Bon/Bon = Super Bongo. Bon + Cho combo = \"Bongo Saar\".":
            "Dominante incompleto. Bon/bon = Bongo (dorso negro, color general algo más oscuro, alien heads reducidas), Bon/Bon = Super Bongo. combinación Bon + Cho = “Bongo Saar”.",
        "Incomplete Dominant. Huf/huf = Huffman (genetic black back, increased pigmentation, overall darker look), Huf/Huf = Super Huffman. Huf + Jol combo = \"Huffman Jolt\"; Huf + Lor combo = \"Huffman Lori\".":
            "Dominante incompleto. Huf/huf = Huffman (dorso negro genético, más pigmentación, aspecto general más oscuro), Huf/Huf = Super Huffman. combinación Huf + Jol = “Huffman Jolt”; combinación Huf + Lor = “Huffman Lori”.",
        "Incomplete Dominant. Cyp/cyp = Cypress (orange, chocolate brown tones, completely striped back), Cyp/Cyp = Super Cypress. Cyp + Cho combo = \"Cypress Saar\"; Cyp + Bh combo = \"Black Head Cypress\"; Cyp + Wke combo = \"Cypress Wookie\".":
            "Dominante incompleto. Cyp/cyp = Cypress (tonos naranja y chocolate, dorso totalmente rayado), Cyp/Cyp = Super Cypress. combinación Cyp + Cho = “Cypress Saar”; combinación Cyp + Bh = “Black Head Cypress”; combinación Cyp + Wke = “Cypress Wookie”.",
        "Incomplete Dominant. Gra/gra = Granite (orange behind the head, striped neck, dots behind the head), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas combo = \"Soul Reaper\".":
            "Dominante incompleto. Gra/gra = Granite (naranja tras la cabeza, cuello rayado, puntos tras la cabeza), Gra/Gra = Super Granite. combinación Gra + Wom + Les + Nov + Pas = “Soul Reaper”.",
        "Incomplete Dominant. Jav/jav = Java (darker, more pigmented animals with a busy pattern), Jav/Jav = Super Java.":
            "Dominante incompleto. Jav/jav = Java (animales más oscuros y pigmentados, con un patrón cargado), Jav/Jav = Super Java.",
        "Incomplete Dominant. Bld/bld = Blade (significantly reduced pattern, no impact on overall color), Bld/Bld = Super Blade.":
            "Dominante incompleto. Bld/bld = Blade (patrón muy reducido, sin efecto en el color general), Bld/Bld = Super Blade.",
        "Dominant, with a distinct Super form. Cal/cal = Calico (genetic black back, white speckling especially combined with Pastel), Cal/Cal = Super Calico.":
            "Dominante, con una forma Super distinta. Cal/cal = Calico (dorso negro genético, moteado blanco sobre todo con Pastel), Cal/Cal = Super Calico.",
        "Dominant, with a distinct Super form. Dst/dst = Desert, Dst/Dst = Super Desert. Genetically distinct from Desert Ghost despite the similar name.":
            "Dominante, con una forma Super distinta. Dst/dst = Desert, Dst/Dst = Super Desert. Genéticamente distinto de Desert Ghost, pese al nombre parecido.",
        "Incomplete Dominant. Dsc/dsc = Disco (subtle Fire-like appearance, less bright than Fire), Dsc/Dsc = Super Disco.":
            "Dominante incompleto. Dsc/dsc = Disco (aspecto sutil tipo Fire, menos claro que Fire), Dsc/Dsc = Super Disco.",
        "Incomplete Dominant. Bh/bh = Black Head (dark appearance; reduces the neurological \"wobble\" in severe Spider-complex combinations), Bh/Bh = Super Black Head.":
            "Dominante incompleto. Bh/bh = Black Head (aspecto oscuro; reduce el “wobble” neurológico en combinaciones graves del complejo Spider), Bh/Bh = Super Black Head.",
        "Incomplete Dominant. Spk/spk = Spark (near-indistinguishable from Yellow Belly but with more flames and a yellow checkerboard belly pattern), Spk/Spk = Super Spark. Spk + Yb combo = \"Puma\".":
            "Dominante incompleto. Spk/spk = Spark (casi igual a Yellow Belly, pero con más flames y vientre ajedrezado amarillo), Spk/Spk = Super Spark. combinación Spk + Yb = “Puma”.",
        "Incomplete Dominant. Jag/jag = Jaguar (bright golden tone, reduced pattern), Jag/Jag = Super Jaguar.":
            "Dominante incompleto. Jag/jag = Jaguar (tono dorado claro, patrón reducido), Jag/Jag = Super Jaguar.",
        "Dominant, with a distinct Super form (\"Kalabash Reduction Gene\"). Krg/krg = Krg, Krg/Krg = Super Krg.":
            "Dominante, con una forma Super distinta (“Kalabash Reduction Gene”). Krg/krg = Krg, Krg/Krg = Super Krg.",
        "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.":
            "Dominante. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.",
        "Incomplete Dominant. Dot/dot = Dot (typical Granite-like appearance), Dot/Dot = Super Dot.":
            "Dominante incompleto. Dot/dot = Dot (aspecto típico tipo Granite), Dot/Dot = Super Dot.",
        "Dominant, with a distinct Super form. Web/web = Web (golden color, reduced pattern), Web/Web = Super Web.":
            "Dominante, con una forma Super distinta. Web/web = Web (color dorado, patrón reducido), Web/Web = Super Web.",
        "Dominant, with a distinct Super form. Acd/acd = Acid (a granite-like morph), Acd/Acd = Super Acid.":
            "Dominante, con una forma Super distinta. Acd/acd = Acid (morfo tipo granite), Acd/Acd = Super Acid.",
        "Incomplete Dominant. Bng/bng = Bang (brighter orange, Orange-Dream-like appearance), Bng/Bng = Super Bang.":
            "Dominante incompleto. Bng/bng = Bang (naranja más vivo, aspecto tipo Orange Dream), Bng/Bng = Super Bang.",
        "Dominant, with a distinct Super form. Caf/caf = Cafe (darker animal, white flames, high contrast), Caf/Caf = Super Cafe.":
            "Dominante, con una forma Super distinta. Caf/caf = Cafe (animal más oscuro, flames blancas, alto contraste), Caf/Caf = Super Cafe.",
        "Incomplete Dominant. Gob/gob = Gobi (reduced, bright morph), Gob/Gob = Super Gobi.":
            "Dominante incompleto. Gob/gob = Gobi (morfo claro y reducido), Gob/Gob = Super Gobi.",
        "Incomplete Dominant. Grm/grm = Grim (Granite-like, orange behind the head, striped neck, dots behind the head), Grm/Grm = Super Grim (aka \"Grim Reaper\").":
            "Dominante incompleto. Grm/grm = Grim (tipo Granite, naranja tras la cabeza, cuello rayado, puntos tras la cabeza), Grm/Grm = Super Grim (alias “Grim Reaper”).",
        "Incomplete Dominant. Jed/jed = Jedi (striped appearance, more reduced, excessive flames), Jed/Jed = Super Jedi.":
            "Dominante incompleto. Jed/jed = Jedi (aspecto rayado, más reducido, flames excesivas), Jed/Jed = Super Jedi.",
        "Dominant, with a distinct Super form. Nov/nov = Nova (darker morph, reduced alien heads, white speckles in the flames), Nov/Nov = Super Nova.":
            "Dominante, con una forma Super distinta. Nov/nov = Nova (morfo más oscuro, alien heads reducidas, motas blancas en las flames), Nov/Nov = Super Nova.",
        "Dominant. Bad/bad = Black Adder (genetic black back), Bad/Bad = Super Black Adder.":
            "Dominante. Bad/bad = Black Adder (dorso negro genético), Bad/Bad = Super Black Adder.",
        "Dominant. Bgo/bgo = Bingo (Y-shaped marking behind the head, significant tail/neck stripe, irregular body patterning), Bgo/Bgo = Super Bingo.":
            "Dominante. Bgo/bgo = Bingo (marca en Y tras la cabeza, raya marcada en cola/cuello, patrón corporal irregular), Bgo/Bgo = Super Bingo.",
        "Dominant. Blz/blz = Blaze (a highlighter gene that makes most combos brighter), Blz/Blz = Super Blaze.":
            "Dominante. Blz/blz = Blaze (gen realzador que aclara la mayoría de combinaciones), Blz/Blz = Super Blaze.",
        "Incomplete Dominant. Blt/blt = Blitz (broken-up alien heads that swirl around like a hurricane), Blt/Blt = Super Blitz.":
            "Dominante incompleto. Blt/blt = Blitz (alien heads partidas que giran como un huracán), Blt/Blt = Super Blitz.",
        "Incomplete Dominant. Crm/crm = Creme (significantly reduced appearance, clean sides, striped back), Crm/Crm = Super Creme.":
            "Dominante incompleto. Crm/crm = Creme (aspecto muy reducido, costados limpios, dorso rayado), Crm/Crm = Super Creme.",
        "Incomplete Dominant. Gnx/gnx = Genex (a highlighter gene mostly used in piebald combinations), Gnx/Gnx = Super Genex.":
            "Dominante incompleto. Gnx/gnx = Genex (gen realzador usado sobre todo en combinaciones piebald), Gnx/Gnx = Super Genex.",
        "Dominant, with a distinct Super form. Nya/nya = Nyala (darker appearance, intensive flaming, dorsal stripe, faded orange color at the start of the neck), Nya/Nya = Super Nyala.":
            "Dominante, con una forma Super distinta. Nya/nya = Nyala (aspecto más oscuro, flaming intenso, raya dorsal, naranja apagado al inicio del cuello), Nya/Nya = Super Nyala.",
        "Incomplete Dominant. Orb/orb = Orbit (granite-type morph, orange right behind the head, striped neck, dots behind the head), Orb/Orb = Super Orbit.":
            "Dominante incompleto. Orb/orb = Orbit (morfo tipo granite, naranja justo tras la cabeza, cuello rayado, puntos tras la cabeza), Orb/Orb = Super Orbit.",
        "Incomplete Dominant. Pxl/pxl = Pixel (granite-type morph, orange right behind the head, striped neck, dots behind the head), Pxl/Pxl = Super Pixel.":
            "Dominante incompleto. Pxl/pxl = Pixel (morfo tipo granite, naranja justo tras la cabeza, cuello rayado, puntos tras la cabeza), Pxl/Pxl = Super Pixel.",
        "Incomplete Dominant. Qke/qke = Quake (genetic black back, increased pigmentation, overall darker look), Qke/Qke = Super Quake.":
            "Dominante incompleto. Qke/qke = Quake (dorso negro genético, más pigmentación, aspecto general más oscuro), Qke/Qke = Super Quake.",
        "Incomplete Dominant. Sat/sat = Satin (black back, additional spotting, overall darker appearance), Sat/Sat = Super Satin.":
            "Dominante incompleto. Sat/sat = Satin (dorso negro, manchas adicionales, aspecto general más oscuro), Sat/Sat = Super Satin.",
        "Incomplete Dominant. Hur/hur = Hurricane (increased pigmentation, disturbed alien heads, swirls resembling a hurricane), Hur/Hur = Super Hurricane (aka \"Hayabusa\").":
            "Dominante incompleto. Hur/hur = Hurricane (más pigmentación, alien heads alteradas, remolinos como un huracán), Hur/Hur = Super Hurricane (alias “Hayabusa”).",
        "Incomplete Dominant. Cpr/cpr = Copper (similar in appearance to Mahogany, granite-like alien heads, darker appearance), Cpr/Cpr = Super Copper.":
            "Dominante incompleto. Cpr/cpr = Copper (parecido a Mahogany, alien heads tipo granite, aspecto más oscuro), Cpr/Cpr = Super Copper.",
        "Incomplete Dominant. Fsn/fsn = Fusion (a highlighter gene), Fsn/Fsn = Super Fusion.":
            "Dominante incompleto. Fsn/fsn = Fusion (gen realzador), Fsn/Fsn = Super Fusion.",
        "Incomplete Dominant. Ksm/ksm = Kosmos (extreme Granite-like morph, orange behind the head, striped neck, dots behind the head, extreme pigmentation in the alien heads), Ksm/Ksm = Super Kosmos.":
            "Dominante incompleto. Ksm/ksm = Kosmos (morfo tipo Granite extremo, naranja tras la cabeza, cuello rayado, puntos tras la cabeza, pigmentación extrema en las alien heads), Ksm/Ksm = Super Kosmos.",
        "Incomplete Dominant. Rpr/rpr = Reaper (granite-type morph, orange behind the head, striped neck, dots behind the head), Rpr/Rpr = Super Reaper.":
            "Dominante incompleto. Rpr/rpr = Reaper (morfo tipo granite, naranja tras la cabeza, cuello rayado, puntos tras la cabeza), Rpr/Rpr = Super Reaper.",
        "Dominant, with a distinct Super form. Stc/stc = Static (a granite-like morph), Stc/Stc = Super Static.":
            "Dominante, con una forma Super distinta. Stc/stc = Static (morfo tipo granite), Stc/Stc = Super Static.",
        "Incomplete Dominant. Trj/trj = Trojan (alien heads, intense orange color), Trj/Trj = Super Trojan.":
            "Dominante incompleto. Trj/trj = Trojan (alien heads, naranja intenso), Trj/Trj = Super Trojan.",
        "Incomplete Dominant. Wke/wke = Wookie (dark appearance, reduced alien heads, smaller size, intense flaming), Wke/Wke = Super Wookie.":
            "Dominante incompleto. Wke/wke = Wookie (aspecto oscuro, alien heads reducidas, menor tamaño, flaming intenso), Wke/Wke = Super Wookie.",
        "Incomplete Dominant. Zwd/zwd = Zuwadi (striped neck, dots behind the head, pixilated alien heads), Zwd/Zwd = Super Zuwadi.":
            "Dominante incompleto. Zwd/zwd = Zuwadi (cuello rayado, puntos tras la cabeza, alien heads pixeladas), Zwd/Zwd = Super Zuwadi.",
        "Incomplete Dominant. Mar/mar = Mario (golden colour, sharp flames, white lining around flames), Mar/Mar = Super Mario.":
            "Dominante incompleto. Mar/mar = Mario (color dorado, flames nítidas, borde blanco en las flames), Mar/Mar = Super Mario.",
        "Incomplete Dominant. Pch/pch = Peach (more orange appearance, reduction of the alien heads), Pch/Pch = Super Peach.":
            "Dominante incompleto. Pch/pch = Peach (aspecto más naranja, alien heads reducidas), Pch/Pch = Super Peach.",
        "Incomplete Dominant. Rvn/rvn = Raven (black back, additional spotting, overall darker appearance), Rvn/Rvn = Super Raven.":
            "Dominante incompleto. Rvn/rvn = Raven (dorso negro, manchas adicionales, aspecto general más oscuro), Rvn/Rvn = Super Raven.",
        "Dominant. Sgr/sgr = Sugar (genetic black back, white speckling on the sides especially combined with Pastel), Sgr/Sgr = Super Sugar.":
            "Dominante. Sgr/sgr = Sugar (dorso negro genético, moteado blanco en los costados sobre todo con Pastel), Sgr/Sgr = Super Sugar.",
        "Incomplete Dominant. Vdo/vdo = Vudoo (striped neck, dots behind the head, pixilated alien heads), Vdo/Vdo = Super Vudoo.":
            "Dominante incompleto. Vdo/vdo = Vudoo (cuello rayado, puntos tras la cabeza, alien heads pixeladas), Vdo/Vdo = Super Vudoo.",
        "Incomplete Dominant. Mos/mos = Mosaic (dorsal stripe, brighter appearance, alien heads outlined with dark black and white lined flames), Mos/Mos = Super Mosaic.":
            "Dominante incompleto. Mos/mos = Mosaic (raya dorsal, aspecto más claro, alien heads con contorno negro y flames bordeadas de blanco), Mos/Mos = Super Mosaic.",
        "Dominant, with a distinct Super form. Rgn/rgn = Red Gene (darker orange look, often pops up in Black Head combos), Rgn/Rgn = Super Red Gene.":
            "Dominante, con una forma Super distinta. Rgn/rgn = Red Gene (naranja más oscuro, aparece a menudo en combinaciones con Black Head), Rgn/Rgn = Super Red Gene.",
        "Incomplete Dominant. Rhd/rhd = Redhead (high contrast, black background, gold/rust patterning, white lines around alien heads, granite-like neck pattern), Rhd/Rhd = Super Redhead.":
            "Dominante incompleto. Rhd/rhd = Redhead (alto contraste, fondo negro, patrón dorado/óxido, líneas blancas en las alien heads, cuello tipo granite), Rhd/Rhd = Super Redhead.",
        "Incomplete Dominant. Stk/stk = Striker (stretched out alien heads), Stk/Stk = Super Striker.":
            "Dominante incompleto. Stk/stk = Striker (alien heads alargadas), Stk/Stk = Super Striker.",
        "Incomplete Dominant. Tar/tar = Taronja (reduced pattern, black back, intense orange color), Tar/Tar = Super Taronja.":
            "Dominante incompleto. Tar/tar = Taronja (patrón reducido, dorso negro, naranja intenso), Tar/Tar = Super Taronja.",
        "Incomplete Dominant. Mck/mck = Mckenzie (brighter look, typical Fire headstamp), Mck/Mck = Super Mckenzie.":
            "Dominante incompleto. Mck/mck = Mckenzie (aspecto más claro, marca de cabeza típica de Fire), Mck/Mck = Super Mckenzie.",
        "Dominant, with a distinct Super form. Stg/stg = Stranger (dark appearance, large white pixilated alien heads, dorsal stripe), Stg/Stg = Super Stranger.":
            "Dominante, con una forma Super distinta. Stg/stg = Stranger (aspecto oscuro, grandes alien heads blancas pixeladas, raya dorsal), Stg/Stg = Super Stranger.",
        "Incomplete Dominant. Nny/nny = Nanny (a granite type morph), Nny/Nny = Super Nanny.":
            "Dominante incompleto. Nny/nny = Nanny (morfo tipo granite), Nny/Nny = Super Nanny.",
        "Incomplete Dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Part of a \"Black Eyed Leucistic\" complex, distinct from this engine's Blue-Eyed Leucistic BEL complex (Lesser/Mojave/Butter/Phantom/Het Daddy).":
            "Dominante incompleto. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Parte de un complejo “Black Eyed Leucistic”, distinto del complejo BEL (Blue-Eyed Leucistic) de esta calculadora (Lesser/Mojave/Butter/Phantom/Het Daddy).",
        "Incomplete Dominant, 5th member of the BEL complex (with Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.":
            "Dominante incompleto, quinto miembro del complejo BEL (con Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.",
        "Incomplete Dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.":
            "Dominante incompleto. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.",
        "Incomplete Dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.":
            "Dominante incompleto. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.",
        "Incomplete Dominant. Wom/wom = Woma, Wom/Wom = Super Woma.":
            "Dominante incompleto. Wom/wom = Woma, Wom/Wom = Super Woma.",
        "Incomplete Dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab combo = \"Saar Sable\".":
            "Dominante incompleto. Sab/sab = Sable, Sab/Sab = Super Sable. combinación Cho + Sab = “Saar Sable”.",
        "Incomplete Dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.":
            "Dominante incompleto. Od/od = Orange Dream, Od/Od = Super Orange Dream.",
        "Incomplete Dominant, homozygous lethal. Cha/cha = Champagne. Cha/Cha is not viable and excluded from combinations.":
            "Dominante incompleto, letal en homocigosis. Cha/cha = Champagne. Cha/Cha no es viable y se excluye de las combinaciones.",
        "Dominant. Sp/sp = Spider; Sp/Sp shows the same phenotype (no distinct homozygous form). Associated with a neurological \"wobble\" condition.":
            "Dominante. Sp/sp = Spider; Sp/Sp muestra el mismo fenotipo (sin forma homocigota distinta). Se asocia a un trastorno neurológico, el “wobble”.",
        "Incomplete Dominant, member of the BEL complex (with Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Dominante incompleto, miembro del complejo BEL (con Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combinado con otro miembro del BEL recibe el nombre común “Blue-Eyed Leucistic”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name. Hon + Moj combo = \"Mohoney\".":
            "Dominante incompleto, miembro del complejo BEL (con Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combinado con otro miembro del BEL recibe el nombre común “Blue-Eyed Leucistic”. combinación Hon + Moj = “Mohoney”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Dominante incompleto, miembro del complejo BEL (con Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combinado con otro miembro del BEL recibe el nombre común “Blue-Eyed Leucistic”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha combo = \"Opal Diamond\"; Hon + Pha combo = \"Leche\".":
            "Dominante incompleto, miembro del complejo BEL (con Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. combinación Rus + Pha = “Opal Diamond”; combinación Hon + Pha = “Leche”.",
        "True multi-allelic locus — Cinnamon and Black Pastel are different alleles of the same gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (neither super form).":
            "Locus realmente multialélico: Cinnamon y Black Pastel son alelos distintos del mismo gen. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compuesto (ninguna de las formas super).",
        "True multi-allelic locus — Albino and Candy are different alleles of the same recessive gene. A single copy of either allele (Alb/n or Cdy/n) is an invisible carrier, not a visible trait. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.":
            "Locus realmente multialélico: Albino y Candy son alelos distintos del mismo gen recesivo. Una sola copia de cualquiera (Alb/n o Cdy/n) es un portador invisible, no un rasgo visible. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.",
        "True multi-allelic locus — Lace and GHI are different alleles of the same gene, both visible with a single copy. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.":
            "Locus realmente multialélico: Lace y GHI son alelos distintos del mismo gen, ambos visibles con una sola copia. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compuesto.",
        "Incomplete Dominant. Ban/ban = Banana, Ban/Ban = Super Banana.":
            "Dominante incompleto. Ban/ban = Banana, Ban/Ban = Super Banana.",
        "Incomplete Dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.":
            "Dominante incompleto. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.",
        "A/- = Agouti, a/a = Black.":
            "A/- = Agouti, a/a = Black.",
        "Recessive. b/b = Chocolate (Black base) or Black Eyed Argente (Agouti base).":
            "Recesivo. b/b = Chocolate (base Black) o Black Eyed Argente (base Agouti).",
        "Recessive. d/d = Blue (Black base) or Opal (Agouti base).":
            "Recesivo. d/d = Blue (base Black) u Opal (base Agouti).",
        "Recessive. p/p = Dove (Black base) or Argente (Agouti base).":
            "Recesivo. p/p = Dove (base Black) o Argente (base Agouti).",
        "Recessive, fully epistatic for color. c/c = Albino regardless of other color loci (still shows pattern/coat suffixes).":
            "Recesivo, totalmente epistático para el color. c/c = Albino sean cuales sean los demás loci de color (sigue mostrando los añadidos de patrón/pelaje).",
        "Recessive. di/di prefixes \"Dilute \" onto the computed color (e.g. Dilute Platinum). Does not affect Albino.":
            "Recesivo. di/di pone “Dilute ” delante del color calculado (p. ej. Dilute Platinum). No influye en Albino.",
        "Recessive, own independent color mutation — overrides b/d/p entirely. dg/dg = Dark Grey (Black base) or Dark Grey Agouti (Agouti base).":
            "Recesivo, mutación de color independiente: anula por completo b/d/p. dg/dg = Dark Grey (base Black) o Dark Grey Agouti (base Agouti).",
        "Recessive. u/u = Umbrous (suffix).":
            "Recesivo. u/u = Umbrous (añadido al final).",
        "Dominant. Mo/mo or Mo/Mo = Mottled. Mo/Mo is viable (just more mottling).":
            "Dominante. Mo/mo o Mo/Mo = Mottled. Mo/Mo es viable (solo con más moteado).",
        "Dominant, homozygous lethal. Mi/mi = Ruby Eyed Mottled. Distinct gene from Mo — together they produce \"Double (Ruby Eyed) Mottled\".":
            "Dominante, letal en homocigosis. Mi/mi = Ruby Eyed Mottled. Gen distinto de Mo; juntos dan “Double (Ruby Eyed) Mottled”.",
        "Dominant, homozygous lethal. Si/si = Platinum, overrides A/B/D/P base color (still combines with Dilute prefix and pattern/coat suffixes).":
            "Dominante, letal en homocigosis. Si/si = Platinum, anula el color base A/B/D/P (aún se combina con Dilute y los añadidos de patrón/pelaje).",
        "Recessive coat texture. rx/rx = Rex.":
            "Textura de pelo recesiva. rx/rx = Rex.",
        "Recessive coat texture. sa/sa = Satin.":
            "Textura de pelo recesiva. sa/sa = Satin.",
        "Recessive coat texture. wa/wa = Wavy.":
            "Textura de pelo recesiva. wa/wa = Wavy.",
        "Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.":
            "Ds/Ds se muestra como Black Eyed White. Algunos criadores dicen que es letal sin un gen modificador, así que el genotipo se discute.",
        "Sapphire combined with Dominant Spot is not yet confirmed by all sources.":
            "Sapphire combinado con Dominant Spot aún no está confirmado por todas las fuentes.",
        "Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.":
            "Recesivo. d/d = Sapphire, un agouti gris azulado. Visto por primera vez en 2019.",
        "Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).":
            "Dominante. Ds/ds = Dominant Spot (manchas blancas, color sobre todo en la raya dorsal). Ds/Ds = Black Eyed White (discutido).",
        "Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese presente, pero no se ve: necesita un alelo C restrictivo (ch, cm o c)",
        "Homozygous Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese homocigoto presente, pero no se ve: necesita un alelo C restrictivo (ch, cm o c)",
        "A/- = Agouti, a/a = Black":
            "A/- = Agouti, a/a = Black",
        "b/b = Chocolate (Black) or Chocolate Agouti":
            "b/b = Chocolate (Black) o Chocolate Agouti",
        "Dominant, hypostatic to C-locus. Be/be or Be/Be = \"Black Eyed\" prefix on the base phenotype (Be + c/c = Ivory instead).":
            "Dominante, hipostático respecto al locus C. Be/be o Be/Be = “Black Eyed” delante del fenotipo base (Be + c/c = Ivory en su lugar).",
        "Requires restrictive C to express. Bu/bu = Burmese, Bu/Bu = Sable":
            "Necesita un C restrictivo para verse. Bu/bu = Burmese, Bu/Bu = Sable",
        "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese":
            "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese",
        "d/d = Russian Blue (Black) or Russian Blue Agouti":
            "d/d = Russian Blue (Black) o Russian Blue Agouti",
        "g/g = American Blue (Black) or Opal (Agouti)":
            "g/g = American Blue (Black) u Opal (Agouti)",
        "m/m = Mink (Black) or Cinnamon (Agouti). Required for Pearl/Merle to express.":
            "m/m = Mink (Black) o Cinnamon (Agouti). Necesario para que se vean Pearl/Merle.",
        "Recessive, separate locus from Mink (M). mo/mo is visually identical to Mink/Cinnamon but does not complement with M — a non-carrier at M paired with mo/mo still shows Mink/Cinnamon.":
            "Recesivo, locus distinto de Mink (M). mo/mo se ve igual que Mink/Cinnamon, pero no se complementa con M: un no portador en M con mo/mo sigue mostrando Mink/Cinnamon.",
        "p/p = Champagne (Black) or Amber (Agouti)":
            "p/p = Champagne (Black) o Amber (Agouti)",
        "Pe/pe appends Pearl when m/m present. Pe/Pe is lethal.":
            "Pe/pe añade Pearl si hay m/m. Pe/Pe es letal.",
        "r/r = Beige (Black) or Topaz (Agouti)":
            "r/r = Beige (Black) o Topaz (Agouti)",
        "Me/me appends Merle when m/m present. Me/Me appends Extreme Merle (not lethal, per AFRMA).":
            "Me/me añade Merle si hay m/m. Me/Me añade Extreme Merle (no letal, según AFRMA).",
        "Dominant. Dal/dal = Dalmatian. Dal/Dal is lethal.":
            "Dominante. Dal/dal = Dalmatian. Dal/Dal es letal.",
        "Dominant. Dw/dw or Dw/Dw = Downunder; combines with certain H-locus genotypes for a specific compound name.":
            "Dominante. Dw/dw o Dw/Dw = Downunder; con ciertos genotipos del locus H recibe un nombre compuesto propio.",
        "Multi-allele. H/H = Self (no marking), h/h = Hooded. Hre/Hre (Double Essex) is assumed homozygous lethal.":
            "Varios alelos. H/H = Self (sin marcas), h/h = Hooded. Se supone que Hre/Hre (Double Essex) es letal en homocigosis.",
        "Recessive, separate from H-locus. hs/hs combines with the H-locus genotype to produce a specific pattern name.":
            "Recesivo, separado del locus H. hs/hs se combina con el genotipo del locus H y da un nombre de patrón propio.",
        "Dominant. Ma/ma = Marble. Ma/Ma is possibly lethal/problematic.":
            "Dominante. Ma/ma = Marble. Ma/Ma es posiblemente letal/problemático.",
        "Recessive. ro/ro = Roan (progressive white hairs).":
            "Recesivo. ro/ro = Roan (pelos blancos progresivos).",
        "Recessive. sf/sf = Snowflake, simply appended to whatever marking phenotype already exists.":
            "Recesivo. sf/sf = Snowflake, se añade sin más al fenotipo de marcas que ya haya.",
        "Recessive. wh/wh = Whiteside (both white flanks).":
            "Recesivo. wh/wh = Whiteside (ambos costados blancos).",
        "Dominant. Ws/w = White Spot. Ws/Ws is lethal.":
            "Dominante. Ws/w = White Spot. Ws/Ws es letal.",
        "Dominant. Re/re = Rex, Re/Re = Double Rex.":
            "Dominante. Re/re = Rex, Re/Re = Double Rex.",
        "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Official genetic code unknown.":
            "Dominante. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Código genético oficial desconocido.",
        "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is suspected lethal in utero.":
            "Dominante. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Se sospecha que Sm/Sm es letal en el útero.",
        "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu carries a very high risk of deformities.":
            "Dominante. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu tiene un riesgo muy alto de deformidades.",
        "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stronger expression). Longer, softer/silkier coat.":
            "Dominante. Sy/sy = Silky, Sy/Sy = Double Silky (expresión más fuerte). Pelo más largo, suave y sedoso.",
        "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (distinct stronger expression). Fine, lustrous/satin-like coat.":
            "Dominante. Sk/sk = Silk, Sk/Sk = Double Silk (expresión claramente más fuerte). Pelo fino, lustroso, como satén.",
        "Recessive. hr/hr = Hairless (Rhino, no coat).":
            "Recesivo. hr/hr = Hairless (Rhino, sin pelo).",
        "Recessive. hrl/hrl = Harley (patchy coat). Official genetic code unknown.":
            "Recesivo. hrl/hrl = Harley (pelo a parches). Código genético oficial desconocido.",
        "Recessive. sa/sa = Satin (shiny coat).":
            "Recesivo. sa/sa = Satin (pelo brillante).",
        "Recessive. nz/nz = Angora (long coat). New Zealand lines only.":
            "Recesivo. nz/nz = Angora (pelo largo). Solo en líneas de Nueva Zelanda.",
        "Recessive. fz/fz = Fuzz (Nude).":
            "Recesivo. fz/fz = Fuzz (Nude).",
        "Recessive. pw/pw = Werewolf (Patchwork).":
            "Recesivo. pw/pw = Werewolf (Patchwork).",
        "Recessive. du/du = Dumbo (low-set ears).":
            "Recesivo. du/du = Dumbo (orejas bajas).",
        "Recessive. dr/dr = Dwarf (small body size).":
            "Recesivo. dr/dr = Dwarf (cuerpo pequeño).",
        "Dominant, tailless. Mx/mx = Manx. Mx/Mx is homozygous lethal.":
            "Dominante, sin cola. Mx/mx = Manx. Mx/Mx es letal en homocigosis.",
        "Some lines are white-bellied agouti (Aw) instead of agouti tan (A/at) • Aw/Aw chinchillas breed true.":
            "Algunas líneas son agouti de vientre blanco (Aw) en vez de agouti tan (A/at) • las chinchilla Aw/Aw se transmiten puras.",
        "White-bellied agouti (Aw): agouti top with a white/cream/tan belly. Unstandardized; Aw/A, Aw/at, Aw/a and Aw/ae look the same.":
            "Agouti de vientre blanco (Aw): dorso agouti con vientre blanco/crema/tan. Sin estándar; Aw/A, Aw/at, Aw/a y Aw/ae se ven iguales.",
        "Kit selection markers necessary":
            "Hacen falta marcadores de selección Kit",
        "Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.":
            "Blue no está confirmado: las fuentes no coinciden en si es una dilución (d), no agouti (a) o un gen tipo umbrous. Aquí se trata como dilución recesiva.",
        "Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.":
            "El símbolo del locus Cinnamon varía según la fuente (b, c, p). Las crías tienen ojos rubí que se oscurecen con la edad, salvo si hay un gen de manchas.",
        "Husky carriers (H/h) can already show a slightly lightened coat.":
            "Los portadores de Husky (H/h) ya pueden tener el pelo algo más claro.",
        "Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.":
            "Dominant Spot: el homocigoto (Ds/Ds) se trata como letal, pero las fuentes no coinciden.",
        "Ds/Ds is treated as lethal; sources disagree on the homozygous effect.":
            "Ds/Ds se trata como letal; las fuentes no coinciden sobre el efecto homocigoto.",
        "Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).":
            "Husky + Whiteface se describe como Dark Eared White (orejas y base del pelo grises).",
        "Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.":
            "Platinum se vuelve blanco con la edad. Las fuentes no coinciden en el genotipo Platinum.",
        "Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.":
            "Recesivo. d/d = Blue (Lilac con Cinnamon). La identidad del gen no está confirmada.",
        "Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.":
            "Recesivo. b/b = Cinnamon, un agouti más claro y cremoso. Las crías tienen ojos rubí que se oscurecen con la edad.",
        "Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.":
            "Whiteface recesivo. h/h = Husky (cara pálida, dorso aclarado). H/h ya es algo más claro.",
        "Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.":
            "Dominante, letal en homocigosis. Wf/wf = cara pálida con el dorso apenas aclarado. Con Husky o Pied da blancos.",
        "Recessive. s/s = irregular colour patches with sharp edges.":
            "Recesivo. s/s = manchas de color irregulares de bordes nítidos.",
        "Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.":
            "Dominante, manchas de bordes difusos. Ds/Ds se trata como letal (las fuentes no coinciden). Ds/ds con s/s = Snowbear.",
        "Recessive. d/d = Sapphire (Agouti base) or Russian Blue (Black base).":
            "Recesivo. d/d = Sapphire (base Agouti) o Russian Blue (base Black).",
        "Recessive. p/p = Yellow Agouti (Agouti base) or Dove (Black base).":
            "Recesivo. p/p = Yellow Agouti (base Agouti) o Dove (base Black).",
        "Recessive. m/m = Brown (Agouti base) or Chocolate (Black base).":
            "Recesivo. m/m = Brown (base Agouti) o Chocolate (base Black).",
        "Dominant. Ma/ma or Ma/Ma overrides the base color entirely with its own named series (Mandarin, Camel, Pink Eyed Mandarin, etc.), regardless of A/a.":
            "Dominante. Ma/ma o Ma/Ma sustituye por completo el color base por su propia serie de nombres (Mandarin, Camel, Pink Eyed Mandarin, etc.), sea cual sea A/a.",
        "Dominant. Pe/pe or Pe/Pe = \" Pearl\" suffix onto the base color.":
            "Dominante. Pe/pe o Pe/Pe = añade “Pearl” al color base.",
        "Dominant. Me/me or Me/Me = \" Merle\" suffix onto the base color.":
            "Dominante. Me/me o Me/Me = añade “Merle” al color base.",
        "Dominant, dosage-independent. U/u or U/U = \" Umbrous\" suffix.":
            "Dominante, independiente de la dosis. U/u o U/U = añade “Umbrous”.",
        "Dominant, homozygous lethal, hybrid/shared gene with Campbells. Mi/mi = \" Ruby Eyed Mottled\" suffix.":
            "Dominante, letal en homocigosis, gen híbrido/compartido con Campbell. Mi/mi = añade “Ruby Eyed Mottled”.",
        "Recessive. s/s = \" Pied\" suffix.":
            "Recesivo. s/s = añade “Pied”.",
        "Incomplete dominant, homozygous lethal, hybrid/shared gene with Syrian Hamster. Wh/wh = \" Imperial\" suffix.":
            "Dominante incompleto, letal en homocigosis, gen híbrido/compartido con el hámster sirio. Wh/wh = añade “Imperial”.",
        "Super Satin (Sa/Sa) carries a high risk of health complications.":
            "Super Satin (Sa/Sa) tiene un riesgo alto de problemas de salud.",
        "A/- = (Golden) Agouti, a/a = Black":
            "A/- = (Golden) Agouti, a/a = Black",
        "Recessive. b/b = Rust (Agouti) or Chocolate (Black).":
            "Recesivo. b/b = Rust (Agouti) o Chocolate (Black).",
        "Recessive, epistatic. cd/cd = Dark-Eared White regardless of base (Red Eyed White with p/p).":
            "Recesivo, epistático. cd/cd = Dark-Eared White sea cual sea la base (Red Eyed White con p/p).",
        "Recessive. ce/ce = Extreme Dilute Black (Black) or Extreme Dilute Golden (Agouti).":
            "Recesivo. ce/ce = Extreme Dilute Black (Black) o Extreme Dilute Golden (Agouti).",
        "Recessive. d/d = Blue (Black) or Golden Dilute (Agouti).":
            "Recesivo. d/d = Blue (Black) o Golden Dilute (Agouti).",
        "Recessive. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).":
            "Recesivo. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).",
        "Recessive, epistatic. e/e = Black Eyed Cream regardless of A-locus base.":
            "Recesivo, epistático. e/e = Black Eyed Cream sea cual sea la base del locus A.",
        "Recessive. p/p = Cinnamon (Agouti) or Dove (Black).":
            "Recesivo. p/p = Cinnamon (Agouti) o Dove (Black).",
        "Incomplete Dominant. Sg/sg = Silver Grey (Agouti, dosage-independent) or Dingy Black (Black). Sg/Sg = Silver Black (Black) — dosage matters on Black/Cream bases only.":
            "Dominante incompleto. Sg/sg = Silver Grey (Agouti, independiente de la dosis) o Dingy Black (Black). Sg/Sg = Silver Black (Black): la dosis solo importa en bases Black/Cream.",
        "Incomplete Dominant, homozygous lethal. Lg/lg = Light Grey (Agouti) or Dingy Black (Black).":
            "Dominante incompleto, letal en homocigosis. Lg/lg = Light Grey (Agouti) o Dingy Black (Black).",
        "Dominant. U/u = U/U = Umbrous (same name regardless of dosage) — Mahogany (Black) or Golden Umbrous (Agouti).":
            "Dominante. U/u = U/U = Umbrous (mismo nombre con cualquier dosis): Mahogany (Black) o Golden Umbrous (Agouti).",
        "Dominant. Ba/ba = Ba/Ba = Banded (same name regardless of dosage). Folds into Tricolor with To/to.":
            "Dominante. Ba/ba = Ba/Ba = Banded (mismo nombre con cualquier dosis). Pasa a Tricolor con To/to.",
        "Incomplete Dominant, homozygous lethal in utero. Ds/ds = Dominant Spot. Folds into Tricolor with To/to.":
            "Dominante incompleto, letal en homocigosis en el útero. Ds/ds = Dominant Spot. Pasa a Tricolor con To/to.",
        "Incomplete Dominant, homozygous lethal. Wh/wh = Roan (on e/e base) or White Bellied (on other bases).":
            "Dominante incompleto, letal en homocigosis. Wh/wh = Roan (sobre base e/e) o White Bellied (sobre otras bases).",
        "Recessive. s/s = Pied. Folds into Tricolor with To/to.":
            "Recesivo. s/s = Pied. Pasa a Tricolor con To/to.",
        "Recessive. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled with To/to).":
            "Recesivo. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled con To/to).",
        "Recessive. hr/hr = Hairless.":
            "Recesivo. hr/hr = Hairless.",
        "Recessive. l/l = Longhair. l/l + rx/rx = Longhair Rex.":
            "Recesivo. l/l = Longhair. l/l + rx/rx = Longhair Rex.",
        "Recessive. rx/rx = Rex. l/l + rx/rx = Longhair Rex.":
            "Recesivo. rx/rx = Rex. l/l + rx/rx = Longhair Rex.",
        "Incomplete Dominant, not lethal but homozygote is high-risk. Sa/sa = Satin. Sa/Sa = Super Satin (high risk of complications).":
            "Dominante incompleto, no letal, pero el homocigoto es de alto riesgo. Sa/sa = Satin. Sa/Sa = Super Satin (riesgo alto de complicaciones).",
        "Sex-linked (X-linked) Dominant. Males (To/Y) and homozygous females (To/To) share the \"solid\" name; heterozygous females (To/to) show a \"Tortoiseshell\" variant.":
            "Dominante ligado al sexo (cromosoma X). Los machos (To/Y) y las hembras homocigotas (To/To) comparten el nombre “sólido”; las hembras heterocigotas (To/to) muestran una variante “Tortoiseshell”.",
        "A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.":
            "A/- = Agouti (pelo con ticking, vientre blanco), a/a = color liso, p. ej. Black.",
        "Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.":
            "Varios alelos: C (color completo) > chm (colorpoint) > chh (Himalayan). chm/chm sobre Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.",
        "Recessive. d/d lightens the colour; on Black it gives Blue.":
            "Recesivo. d/d aclara el color; sobre Black da Blue.",
        "Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.":
            "Varios alelos: E > e > ef. e/e = menos negro y más amarillo (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, que se aclara con la edad.",
        "Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).":
            "Recesivo. g/g quita casi todo el amarillo (Grey Agouti, Slate). La AGS llama a este gen underwhite dense (uw[d]).",
        "Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.":
            "Recesivo. p/p = ojos rosas o rubí y pelo más claro, p. ej. Argente Golden o Lilac.",
        "Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.":
            "Dominante, letal en homocigosis. Sp/ns = Spotted, ns/ns = sin manchas.",
        "With one chm or chh allele this colour is usually paler; the AGS puts \"Light\" in front of the name.":
            "Con un alelo chm o chh este color suele ser más pálido; la AGS pone “Light” delante del nombre.",
        "The AGS calls this combination Light Colorpoint Silver Nutmeg.":
            "La AGS llama a esta combinación Light Colorpoint Silver Nutmeg.",
        "The AGS calls this combination Silver Schimmel.":
            "La AGS llama a esta combinación Silver Schimmel.",
        "The AGS calls this combination Red-Eyed Silver Schimmel.":
            "La AGS llama a esta combinación Red-Eyed Silver Schimmel.",
        "The AGS calls this spotted combination Champagne.":
            "La AGS llama Champagne a esta combinación con manchas.",
        "The AGS calls this spotted combination Honey Cream.":
            "La AGS llama Honey Cream a esta combinación con manchas.",
        "The AGS calls this spotted combination Strawberry Cream.":
            "La AGS llama Strawberry Cream a esta combinación con manchas.",
        "Schimmel gerbils are born coloured; the colour fades with age.":
            "Los jerbos Schimmel nacen con color; se aclaran con la edad.",
        "There is no generally accepted name for the dilute (d/d) version of this colour.":
            "No hay un nombre generalmente aceptado para la versión diluida (d/d) de este color.",
        "Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.":
            "Evita aparear dos jerbos con manchas: las crías Sp/Sp mueren antes de nacer.",
        "Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.":
            "Recesivo. b/b = Cinnamon, un marrón amarillento más claro con orejas rosas.",
        "Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.":
            "Recesivo. p/p = Argente, pelo amarillo arena con ojos rosas. Con b/b o r/r = Silver Fawn.",
        "Recessive. r/r = red eyes and a lighter coat.":
            "Recesivo. r/r = ojos rojos y pelo más claro.",
        "Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.":
            "Dominante. W/w = Headspot, W/W = Pied, a veces totalmente blanco.",
        "Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.":
            "Ruby Eye Dilution y Cinnamon se parecen; los ojos rojos marcan la diferencia.",
        "This combination has no official name yet.":
            "Esta combinación aún no tiene nombre oficial.",
        "Health: \"scanning\" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.":
            "Salud: se han descrito “scanning” (balanceo de la cabeza) y ceguera parcial en animales con Cinnamon y Argente a la vez.",
        "Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.":
            "Los portadores de Cinnamon (B/b) ya pueden tener el pelo y las orejas algo más claros.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.":
            "W/W va de pied a totalmente blanco, y el genotipo no puede predecirlo. A un animal totalmente blanco se le llama Platinum.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.":
            "W/W va de pied a totalmente blanco, y el genotipo no puede predecirlo. A un animal totalmente blanco se le llama High White.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.":
            "W/W va de pied a totalmente blanco, y el genotipo no puede predecirlo. A un animal totalmente blanco se le llama Pink Eyed White.",
    },
};
