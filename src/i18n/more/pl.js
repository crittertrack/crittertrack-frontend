// Texts that are looked up by their exact English sentence. Loaded together with the locale file.
export default {
    // Messages from the backend, without the final full stop (see utils/serverMessage.js)
    server: {
        "Choose at least one part of the calendar":
            "Wybierz co najmniej jedną część kalendarza.",
        "Choose at least one filter first":
            "Najpierw wybierz co najmniej jeden filtr.",
        "You have already saved this search":
            "To wyszukiwanie jest już zapisane.",
        "You can save at most 10 searches":
            "Możesz zapisać najwyżej 10 wyszukiwań.",
        "This search no longer exists":
            "To wyszukiwanie już nie istnieje.",
        "Fill in the name of the sitter":
            "Wpisz imię opiekuna.",
        "Choose a first and a last day":
            "Wybierz pierwszy i ostatni dzień.",
        "The last day is in the past":
            "Ostatni dzień już minął.",
        "A link can be used for at most 90 days":
            "Link może działać najwyżej 90 dni.",
        "Choose at least one enclosure":
            "Wybierz co najmniej jedną klatkę.",
        "This link no longer exists":
            "Ten link już nie istnieje.",
        "You can have at most 10 active links":
            "Możesz mieć najwyżej 10 aktywnych linków.",
        "This link has been stopped":
            "Ten link został zatrzymany.",
        "This link no longer works. Ask the owner of the animals for a new one":
            "Ten link już nie działa. Poproś właściciela zwierząt o nowy.",
        "You can only tick things off on the day itself":
            "Odhaczać można tylko w danym dniu.",
        "This task has been changed. Look at the list again":
            "To zadanie zostało zmienione. Spójrz ponownie na listę.",
        "It is too early for this dose":
            "Na tę dawkę jest jeszcze za wcześnie.",
        "Write a message first":
            "Najpierw napisz wiadomość.",
        "You have sent a lot of messages today. Call the owner if it is urgent":
            "Dziś wysłano już dużo wiadomości. Jeśli sprawa jest pilna, zadzwoń do właściciela.",
        "Choose a CSV or Excel file":
            "Wybierz plik CSV lub Excel.",
        "No rows were found in this file. The first row must have the names of the columns":
            "Nie znaleziono wierszy w tym pliku. Pierwszy wiersz musi zawierać nazwy kolumn.",
        "This file is too large. The maximum is 5 MB":
            "Ten plik jest za duży. Maksimum to 5 MB.",
        "The file could not be read":
            "Nie udało się odczytać pliku.",
        "The import could not be checked. Try again":
            "Nie udało się sprawdzić importu. Spróbuj ponownie.",
        "The import stopped halfway. You can start it again: animals that were already added are skipped":
            "Import zatrzymał się w połowie. Możesz zacząć ponownie: dodane już zwierzęta zostaną pominięte.",
        "Login failed. Please check your email and password, and try again. If the user counter does not show a count, server might be down for maintenance":
            "Logowanie nie powiodło się. Sprawdź e-mail i hasło i spróbuj ponownie. Jeśli licznik użytkowników nie pokazuje liczby, serwer może być w trakcie konserwacji.",
        "System is under maintenance. Please check back later":
            "Trwa konserwacja systemu. Wróć później.",
        "Login blocked: This IP address has been banned from accessing your account":
            "Logowanie zablokowane: ten adres IP nie ma dostępu do Twojego konta.",
        "This IP address has been banned from creating accounts":
            "Ten adres IP nie może tworzyć kont.",
        "Invalid credentials: User not found":
            "Błędne dane: nie znaleziono użytkownika.",
        "Invalid credentials: Password reset required":
            "Błędne dane: trzeba zresetować hasło.",
        "Invalid credentials: Password mismatch":
            "Błędne dane: hasło się nie zgadza.",
        "Invalid email format":
            "Nieprawidłowy adres e-mail.",
        "User not found":
            "Nie znaleziono użytkownika.",
        "User profile not found":
            "Nie znaleziono profilu użytkownika.",
        "Email, password, and personal name are required":
            "Wymagane są e-mail, hasło oraz imię i nazwisko.",
        "Email, password, and personal name are required for registration":
            "Do rejestracji wymagane są e-mail, hasło oraz imię i nazwisko.",
        "Email and verification code are required":
            "Wymagane są e-mail i kod weryfikacyjny.",
        "Email is required":
            "Wymagany jest e-mail.",
        "Email and password are required for login":
            "Do logowania wymagane są e-mail i hasło.",
        "Email, token, and new password are required":
            "Wymagane są e-mail, kod i nowe hasło.",
        "No pending verification found for this email":
            "Brak oczekującej weryfikacji dla tego e-maila.",
        "Email already in use":
            "Ten e-mail jest już używany.",
        "Email address is already in use":
            "Ten adres e-mail jest już używany.",
        "Email address is already in use by another account":
            "Ten adres e-mail jest już używany przez inne konto.",
        "Email already registered and verified":
            "Ten e-mail jest już zarejestrowany i zweryfikowany.",
        "Email already verified":
            "Ten e-mail jest już zweryfikowany.",
        "Enter the 6-digit verification code":
            "Wpisz 6-cyfrowy kod weryfikacyjny.",
        "Failed to change password":
            "Nie udało się zmienić hasła.",
        "Password must be at least 6 characters long":
            "Hasło musi mieć co najmniej 6 znaków.",
        "Password is required":
            "Wymagane jest hasło.",
        "Password required":
            "Hasło jest wymagane.",
        "Invalid password":
            "Nieprawidłowe hasło.",
        "2FA not enabled for this account":
            "To konto nie ma włączonej weryfikacji dwuetapowej.",
        "2FA code is required":
            "Wymagany jest kod weryfikacji dwuetapowej.",
        "No valid 2FA code found. Please request a new code":
            "Brak ważnego kodu weryfikacji dwuetapowej. Poproś o nowy.",
        "Invalid 2FA code":
            "Nieprawidłowy kod weryfikacji dwuetapowej.",
        "New email address is required":
            "Wymagany jest nowy adres e-mail.",
        "New email must be different from current email":
            "Nowy e-mail musi być inny niż obecny.",
        "If the email exists, a reset link has been sent":
            "Jeśli ten e-mail istnieje, wysłano link do resetowania hasła.",
        "Invalid or expired reset token":
            "Link do resetowania jest nieprawidłowy lub wygasł.",
        "Invalid reset token":
            "Nieprawidłowy link do resetowania.",
        "Enter a valid recovery email address":
            "Wpisz prawidłowy zapasowy adres e-mail.",
        "Recovery email must be different from your sign-in email":
            "Zapasowy e-mail musi być inny niż e-mail logowania.",
        "Current password is required":
            "Wymagane jest obecne hasło.",
        "Current password is incorrect":
            "Obecne hasło jest nieprawidłowe.",
        "Request a recovery email verification code first":
            "Najpierw poproś o kod dla zapasowego e-maila.",
        "Recovery email verification code has expired. Request a new code":
            "Kod dla zapasowego e-maila wygasł. Poproś o nowy.",
        "Too many incorrect codes. Request a new verification code":
            "Zbyt wiele błędnych kodów. Poproś o nowy.",
        "Invalid recovery email verification code":
            "Nieprawidłowy kod dla zapasowego e-maila.",
        "A verification code has been sent to the recovery email address":
            "Kod weryfikacyjny wysłano na zapasowy adres e-mail.",
        "Verification code has expired":
            "Kod weryfikacyjny wygasł.",
        "Invalid verification code":
            "Nieprawidłowy kod weryfikacyjny.",
        "Invalid code format. Must be 6 digits":
            "Nieprawidłowy format kodu. Musi mieć 6 cyfr.",
        "No valid verification code found. Please request a new one":
            "Brak ważnego kodu weryfikacyjnego. Poproś o nowy.",
        "Too many failed attempts. Please request a new code":
            "Zbyt wiele nieudanych prób. Poproś o nowy kod.",
        "Too many attempts. Please wait a while and try again":
            "Zbyt wiele prób. Poczekaj chwilę i spróbuj ponownie.",
        "Too many attempts. Code blocked":
            "Zbyt wiele prób. Kod zablokowany.",
        "Please wait before requesting a new code":
            "Poczekaj, zanim poprosisz o nowy kod.",
        "No code to resend. Please request a new code":
            "Brak kodu do ponownego wysłania. Poproś o nowy.",
        "Code resend not available yet":
            "Ponowne wysłanie kodu nie jest jeszcze możliwe.",
        "Too many resend attempts":
            "Zbyt wiele prób ponownego wysłania.",
        "Maximum resend attempts exceeded. Please try again later":
            "Przekroczono limit ponownego wysyłania. Spróbuj później.",
        "Not authorized":
            "Brak uprawnień.",
        "Admin access required":
            "Wymagany dostęp administratora.",
        "Admin or moderator access required":
            "Wymagany dostęp administratora lub moderatora.",
        "Animal not found":
            "Nie znaleziono zwierzęcia.",
        "Public animal not found":
            "Nie znaleziono publicznego zwierzęcia.",
        "One or both animals not found":
            "Nie znaleziono jednego lub obu zwierząt.",
        "Could not find one or both animals, or you do not own them":
            "Nie znaleziono jednego lub obu zwierząt albo nie należą do Ciebie.",
        "Animal not found or you do not have permission to view it":
            "Nie znaleziono zwierzęcia lub nie masz prawa go zobaczyć.",
        "Animal not found or you do not have permission to view its logs":
            "Nie znaleziono zwierzęcia lub nie masz prawa zobaczyć jego historii.",
        "Animal not found or you do not have permission to edit it":
            "Nie znaleziono zwierzęcia lub nie masz prawa go edytować.",
        "Animal not found or you do not have permission to delete it":
            "Nie znaleziono zwierzęcia lub nie masz prawa go usunąć.",
        "Animal not found or access denied":
            "Nie znaleziono zwierzęcia lub odmowa dostępu.",
        "Animal not found or does not belong to user":
            "Nie znaleziono zwierzęcia lub nie należy do użytkownika.",
        "Animal not found or user does not own this animal":
            "Nie znaleziono zwierzęcia lub użytkownik nie jest jego właścicielem.",
        "Animal not found or does not own this animal":
            "Nie znaleziono zwierzęcia lub to nie jest jego właściciel.",
        "Animal not found or you do not own this animal":
            "Nie znaleziono zwierzęcia lub nie należy ono do Ciebie.",
        "Animal not found or you are not the owner":
            "Nie znaleziono zwierzęcia lub nie jesteś jego właścicielem.",
        "Animal not found or you are not the current owner":
            "Nie znaleziono zwierzęcia lub nie jesteś obecnym właścicielem.",
        "Some animals were not found or you are not the owner":
            "Nie znaleziono niektórych zwierząt lub nie należą do Ciebie.",
        "Feeding quantity must be a positive number":
            "Ilość karmy musi być liczbą dodatnią.",
        "Parents must be the same species":
            "Rodzice muszą być tego samego gatunku.",
        "Name is required":
            "Wymagana jest nazwa.",
        "Species is required":
            "Wymagany jest gatunek.",
        "Species name is required":
            "Wymagana jest nazwa gatunku.",
        "Species already exists":
            "Ten gatunek już istnieje.",
        "Name and category are required":
            "Wymagane są nazwa i kategoria.",
        "One of these animals has a pending transfer request. Withdraw it before merging":
            "Jedno z tych zwierząt ma oczekującą prośbę o przekazanie. Wycofaj ją przed scaleniem.",
        "This animal was transferred to you by someone else and cannot be removed by merging. Keep this one instead":
            "To zwierzę przekazała Ci inna osoba, więc nie można go usunąć przez scalenie. Zachowaj właśnie to.",
        "These animals have changed in the meantime. Compare them again":
            "Te zwierzęta zmieniły się w międzyczasie. Porównaj je ponownie.",
        "Failed to compare animals":
            "Nie udało się porównać zwierząt.",
        "These animals are recorded as parent and offspring, so they cannot be merged":
            "Te zwierzęta są zapisane jako rodzic i potomek, więc nie można ich scalić.",
        "This animal has a pending transfer request. Withdraw it before deleting":
            "To zwierzę ma oczekującą prośbę o przekazanie. Wycofaj ją przed usunięciem.",
        "You received this animal from someone else, so you cannot delete it. You can return it, pass it on or archive it":
            "To zwierzę masz od innej osoby, więc nie możesz go usunąć. Możesz je zwrócić, przekazać dalej lub zarchiwizować.",
        "Transfer type is invalid":
            "Nieprawidłowy rodzaj przekazania.",
        "This animal has changed owner in the meantime":
            "To zwierzę zmieniło w międzyczasie właściciela.",
        "Animal not found or you did not make its profile":
            "Nie znaleziono zwierzęcia lub jego profil nie jest Twojego autorstwa.",
        "The current owner no longer has an account":
            "Obecny właściciel nie ma już konta.",
        "The person you got this animal from no longer has an account":
            "Osoba, od której masz to zwierzę, nie ma już konta.",
        "You are not authorized to send a reminder for this transfer":
            "Nie możesz wysłać przypomnienia o tym przekazaniu.",
        "You can send one reminder per day":
            "Możesz wysłać jedno przypomnienie dziennie.",
        "Invalid transfer request":
            "Nieprawidłowa prośba o przekazanie.",
        "Internal server error while handling the transfer":
            "Wewnętrzny błąd serwera podczas przekazania.",
        "Not authorized to recall this animal":
            "Nie możesz odwołać tego zwierzęcia.",
        "Original owner profile not found":
            "Nie znaleziono profilu pierwotnego właściciela.",
        "You cannot hide animals you own. Use delete instead":
            "Nie możesz ukryć własnych zwierząt. Użyj usuwania.",
        "You do not have view-only access to this animal":
            "Nie masz dostępu tylko do odczytu do tego zwierzęcia.",
        "Social media URL too long":
            "Adres URL mediów społecznościowych jest za długi.",
        "Litter not found":
            "Nie znaleziono miotu.",
        "Not your litter":
            "To nie Twój miot.",
        "Litter not found or access denied":
            "Nie znaleziono miotu lub odmowa dostępu.",
        "Litter not found or does not belong to user":
            "Nie znaleziono miotu lub nie należy do użytkownika.",
        "Litter not found or user does not own this litter":
            "Nie znaleziono miotu lub użytkownik nie jest jego właścicielem.",
        "Maximum of 5 images per litter":
            "Maksymalnie 5 zdjęć na miot.",
        "Image too large (maximum 500 KB). Please pick a smaller image or crop it first":
            "Zdjęcie jest za duże (maksimum 500 KB). Wybierz mniejsze lub najpierw je przytnij.",
        "Invalid image file":
            "Nieprawidłowy plik zdjęcia.",
        "No image file provided":
            "Nie podano pliku zdjęcia.",
        "Image not found":
            "Nie znaleziono zdjęcia.",
        "No file uploaded":
            "Nie przesłano pliku.",
        "File upload error":
            "Błąd przesyłania pliku.",
        "Upload failed":
            "Przesyłanie nie powiodło się.",
        "Upload to storage failed":
            "Przesyłanie do magazynu nie powiodło się.",
        "Document upload failed":
            "Przesyłanie dokumentu nie powiodło się.",
        "Document upload to storage failed":
            "Przesyłanie dokumentu do magazynu nie powiodło się.",
        "Uploaded file exceeds 5MB limit. Please compress the image or choose a smaller file":
            "Plik przekracza limit 5 MB. Skompresuj zdjęcie lub wybierz mniejszy plik.",
        "Unsupported file type. Only PNG and JPEG images are allowed":
            "Nieobsługiwany typ pliku. Dozwolone są tylko obrazy PNG i JPEG.",
        "Files must be 5 MB or smaller":
            "Pliki mogą mieć najwyżej 5 MB.",
        "Could not read the uploaded file":
            "Nie udało się odczytać przesłanego pliku.",
        "That file does not look like a valid image or PDF":
            "Ten plik nie wygląda na prawidłowe zdjęcie lub PDF.",
        "Private file storage is not set up yet, so files cannot be attached":
            "Prywatny magazyn plików nie jest jeszcze skonfigurowany, więc nie można dołączać plików.",
        "Attachment not found":
            "Nie znaleziono załącznika.",
        "The stored file could not be found":
            "Nie znaleziono zapisanego pliku.",
        "This older attachment is not stored privately. Please re-attach it":
            "Ten starszy załącznik nie jest przechowywany prywatnie. Dołącz go ponownie.",
        "Transaction not found":
            "Nie znaleziono transakcji.",
        "Transaction not found or access denied":
            "Nie znaleziono transakcji lub odmowa dostępu.",
        "Invalid price. Must be 0 or greater":
            "Nieprawidłowa cena. Musi wynosić 0 lub więcej.",
        "Price must be a valid, non-negative number":
            "Cena musi być prawidłową, nieujemną liczbą.",
        "Amount must be a positive number":
            "Kwota musi być liczbą dodatnią.",
        "Amount must be greater than 0":
            "Kwota musi być większa niż 0.",
        "Date is required":
            "Wymagana jest data.",
        "Invalid date":
            "Nieprawidłowa data.",
        "Invalid year":
            "Nieprawidłowy rok.",
        "Category and description are required":
            "Wymagane są kategoria i opis.",
        "Maximum 5 images allowed per report":
            "Najwyżej 5 zdjęć na zgłoszenie.",
        "Bug report not found":
            "Nie znaleziono zgłoszenia błędu.",
        "Feedback text is required":
            "Wymagany jest tekst opinii.",
        "Text is required":
            "Wymagany jest tekst.",
        "Template not found":
            "Nie znaleziono szablonu.",
        "Maximum 100 collections allowed":
            "Dozwolone jest najwyżej 100 kolekcji.",
        "Maximum 100 general tasks allowed":
            "Dozwolone jest najwyżej 100 zadań ogólnych.",
        "Maximum 10 breeding lines allowed":
            "Dozwolone jest najwyżej 10 linii hodowlanych.",
        "Contact not found":
            "Nie znaleziono kontaktu.",
        "Contact must have at least one category":
            "Kontakt musi mieć co najmniej jedną kategorię.",
        "At least one name (personal or breeder) is required":
            "Wymagana jest co najmniej jedna nazwa (osobista lub hodowcy).",
        "Enclosure not found":
            "Nie znaleziono klatki.",
        "Enclosure name is required":
            "Wymagana jest nazwa klatki.",
        "Task not found in this enclosure":
            "Nie znaleziono zadania w tej klatce.",
        "No enclosure is assigned to this animal":
            "To zwierzę nie ma przypisanej klatki.",
        "Assigned enclosure not found":
            "Nie znaleziono przypisanej klatki.",
        "Name and type are required":
            "Wymagane są nazwa i typ.",
        "A room must have a parent building":
            "Pomieszczenie musi należeć do budynku.",
        "Location not found":
            "Nie znaleziono lokalizacji.",
        "Please fill in all required fields":
            "Wypełnij wszystkie wymagane pola.",
        "Please agree to all policy acknowledgements":
            "Zaznacz wszystkie potwierdzenia.",
        "Favorite not found":
            "Nie znaleziono ulubionego.",
        "Cannot favorite yourself":
            "Nie możesz dodać siebie do ulubionych.",
        "That dose is no longer pending":
            "Ta dawka już nie oczekuje.",
        "Cannot send message to yourself":
            "Nie możesz pisać do siebie.",
        "You have disabled messages. Enable messages to send them":
            "Masz wyłączone wiadomości. Włącz je, aby pisać.",
        "This user has disabled messages":
            "Ten użytkownik wyłączył wiadomości.",
        "Cannot send message to this user":
            "Nie można wysłać wiadomości do tego użytkownika.",
        "Message text or at least one image is required":
            "Wymagany jest tekst wiadomości lub co najmniej jedno zdjęcie.",
        "Message not found":
            "Nie znaleziono wiadomości.",
        "Cannot block yourself":
            "Nie możesz zablokować siebie.",
        "Public profile not found":
            "Nie znaleziono profilu publicznego.",
        "Notification not found":
            "Nie znaleziono powiadomienia.",
        "Notification already processed":
            "Powiadomienie zostało już obsłużone.",
        "Provide a breeder/user and/or an animal to search for":
            "Podaj hodowcę/użytkownika i/lub zwierzę do wyszukania.",
        "Creator not found":
            "Nie znaleziono twórcy.",
        "Breeder not found":
            "Nie znaleziono hodowcy.",
        "You cannot rate yourself":
            "Nie możesz ocenić siebie.",
        "Score must be between 1 and 5":
            "Ocena musi mieścić się między 1 a 5.",
        "User to be reported not found":
            "Nie znaleziono użytkownika do zgłoszenia.",
        "Reported user not found":
            "Nie znaleziono zgłoszonego użytkownika.",
        "Animal to be reported not found":
            "Nie znaleziono zwierzęcia do zgłoszenia.",
        "Not authorized to report this message":
            "Nie możesz zgłosić tej wiadomości.",
        "reason is required":
            "Wymagany jest powód.",
        "Invalid SimpleBreed profile URL or username":
            "Nieprawidłowy adres URL lub nazwa użytkownika SimpleBreed.",
        "Could not parse the SimpleBreed profile page":
            "Nie udało się odczytać strony profilu SimpleBreed.",
        "No animals found on this SimpleBreed profile. The account may be private or empty":
            "Nie znaleziono zwierząt w tym profilu SimpleBreed. Konto może być prywatne lub puste.",
        "No file uploaded. Attach a .json or .zip file as multipart field \"file\"":
            "Nie przesłano pliku. Dołącz plik .json lub .zip w polu „file”.",
        "Unsupported file type. Upload a .json, .zip, or .xlsx file":
            "Nieobsługiwany typ pliku. Prześlij plik .json, .zip lub .xlsx.",
        "Top-level JSON must be an object with section keys (animals, litters, etc.)":
            "JSON musi być obiektem z sekcjami (animals, litters itp.).",
        "No files uploaded. Attach animals and/or breedingrecords CSV files":
            "Nie przesłano plików. Dołącz pliki CSV animals i/lub breedingrecords.",
        "No files uploaded. Attach animals and/or breedingpairs CSV files":
            "Nie przesłano plików. Dołącz pliki CSV animals i/lub breedingpairs.",
        "species is required when importing animals":
            "Przy imporcie zwierząt wymagany jest gatunek.",
        "Export failed":
            "Eksport nie powiódł się.",
        "Template export failed":
            "Eksport szablonu nie powiódł się.",
        "Supply item not found":
            "Nie znaleziono pozycji zapasów.",
        "Choose a litter or an animal to use this supply for":
            "Wybierz miot lub zwierzę, dla którego używasz tego zapasu.",
        "Usage entry not found":
            "Nie znaleziono wpisu użycia.",
        "The share must be a whole number from 1 to 100":
            "Udział musi być liczbą całkowitą od 1 do 100.",
        "To give the whole animal away, use a transfer":
            "Aby oddać całe zwierzę, użyj przekazania.",
        "This person does not have such a large share":
            "Ta osoba nie ma tak dużego udziału.",
        "This contract is not valid":
            "Ta umowa jest nieprawidłowa.",
        "Choose only one agreement about breeding":
            "Wybierz tylko jedno ustalenie o hodowli.",
        "Your own text is too long":
            "Twój własny tekst jest za długi.",
        "Tick at least one agreement or write your own text":
            "Zaznacz co najmniej jedno ustalenie lub wpisz własny tekst.",
        "Contract not found":
            "Nie znaleziono umowy.",
        "Give the template a name":
            "Nadaj szablonowi nazwę.",
        "You can save up to 50 templates. Delete some first":
            "Możesz zapisać do 50 szablonów. Najpierw usuń kilka.",
        "A contract goes with this animal. Read it first; then you can agree. Do you not see the contract? Update the app":
            "Do tego zwierzęcia dołączono umowę. Najpierw ją przeczytaj, a potem możesz się zgodzić. Nie widzisz umowy? Zaktualizuj aplikację.",
        "The other owners have to agree first":
            "Najpierw muszą się zgodzić pozostali właściciele.",
        "The shares of this animal have changed in the meantime":
            "Udziały w tym zwierzęciu zmieniły się w międzyczasie.",
        "This animal is shared with someone else. Stop sharing it first":
            "To zwierzę jest wspólne z inną osobą. Najpierw zakończ współwłasność.",
        "This animal is shared with someone else. Stop sharing it first, or keep this one instead":
            "To zwierzę jest wspólne z inną osobą. Najpierw zakończ współwłasność albo zachowaj właśnie to.",
        "This animal is not shared any more":
            "To zwierzę nie jest już wspólne.",
        "Fill in a valid amount and date":
            "Podaj prawidłową kwotę i datę.",
        "There is nothing left to settle with this person":
            "Z tą osobą nie ma już nic do rozliczenia.",
        "Something went wrong. Please try again":
            "Coś poszło nie tak. Spróbuj ponownie.",
        "This animal already has a pending transfer request":
            "To zwierzę ma już oczekującą prośbę o przekazanie.",
        "Transfer not found":
            "Nie znaleziono przekazania.",
        "You are not authorized to accept this transfer":
            "Nie możesz przyjąć tego przekazania.",
        "You are not authorized to decline this transfer":
            "Nie możesz odrzucić tego przekazania.",
        "You are not authorized to withdraw this transfer":
            "Nie możesz wycofać tego przekazania.",
        "Transfer has already been responded to":
            "Na to przekazanie już udzielono odpowiedzi.",
        "Only pending transfers can be withdrawn":
            "Wycofać można tylko oczekujące przekazania.",
        "This animal has no original breeder/owner to return to":
            "To zwierzę nie ma pierwotnego hodowcy/właściciela, do którego może wrócić.",
        "At least one animal must be provided":
            "Podaj co najmniej jedno zwierzę.",
        "Recipient user not found":
            "Nie znaleziono odbiorcy.",
        "Sender cannot be the same as recipient":
            "Nadawca i odbiorca nie mogą być tą samą osobą.",
        "No pending transfers found in this batch":
            "Brak oczekujących przekazań w tej grupie.",
        "At least one species is required":
            "Wymagany jest co najmniej jeden gatunek.",
        "Waitlist entry not found":
            "Nie znaleziono wpisu na liście oczekujących.",
        "Push notifications are not configured on this server":
            "Powiadomienia push nie są skonfigurowane na tym serwerze.",
        "Enter a name and a date for the show":
            "Podaj nazwę i datę wystawy.",
        "The end date cannot be before the start date":
            "Data końcowa nie może być wcześniejsza niż początkowa.",
        "A show can last 31 days at most":
            "Wystawa może trwać najwyżej 31 dni.",
        "The entry deadline cannot be after the show":
            "Termin zgłoszeń nie może być późniejszy niż wystawa.",
        "Show not found":
            "Nie znaleziono wystawy.",
        "Something went wrong while saving or loading the show":
            "Coś poszło nie tak przy zapisywaniu lub wczytywaniu wystawy.",
        "Show deleted":
            "Wystawa usunięta.",
        "Breeding line not found":
            "Nie znaleziono linii hodowlanej.",
        "The list could not be loaded":
            "Nie udało się wczytać listy.",
        "Choose a reason and at least one animal":
            "Wybierz powód i co najmniej jedno zwierzę.",
        "The reason could not be saved":
            "Nie udało się zapisać powodu.",
        "The breeding line report could not be made":
            "Nie udało się utworzyć raportu linii hodowlanej.",
        "Choose a male and a female":
            "Wybierz samca i samicę.",
        "You can only use animals from your own records":
            "Możesz używać tylko zwierząt z własnych zapisów.",
        "Both animals must be the same species":
            "Oba zwierzęta muszą być tego samego gatunku.",
        "You already saved this pair":
            "Ta para jest już zapisana.",
        "You can save up to 200 trial pairs. Delete some first":
            "Możesz zapisać do 200 par próbnych. Najpierw usuń kilka.",
        "Something went wrong with the trial pairs":
            "Coś poszło nie tak z parami próbnymi.",
        "Trial pair not found":
            "Nie znaleziono pary próbnej.",
        "Trial pair deleted":
            "Para próbna usunięta.",
        "Too many or invalid pairs":
            "Za dużo par lub nieprawidłowe pary.",
        "This account is going to be deleted. Sign in again if you want to keep it":
            "To konto zostanie usunięte. Zaloguj się ponownie, jeśli chcesz je zachować.",
        "Failed to delete account":
            "Nie udało się usunąć konta.",
        "Network Error":
            "Błąd sieci.",
    },
    // Same order as SERVER_PATTERNS in i18n/serverPatterns.js
    serverPatterns: [
        "„{1}” połączono z „{2}”.",
        "Zwierzę {1} ma już oczekującą prośbę o przekazanie.",
        "Nie można przeliczyć {1} na {2}, jednostkę Twojego zapasu. Wybierz zgodne jednostki.",
        "Nazwa tej kolekcji jest za długa: {1}",
        "Nie udało się odczytać pliku: {1}",
        "Nie udało się odczytać pliku CSV: {1}",
        "{1} ma już wartości ciąży i odsadzenia.",
        "Tę dawkę przesunięto już tyle razy: {1}.",
        "Poczekaj jeszcze {1} s przed ponownym wysłaniem kodu.",
        "Gatunek „{1}” już istnieje.",
        "Możesz mieć najwyżej tyle własnych pól: {1}.",
        "Tytuł „{1}” jest za długi (najwyżej 100 znaków).",
        "Tekst „{1}” jest za długi (najwyżej 2000 znaków).",
        "Jeden z tekstów Twojego profilu jest za długi (najwyżej 2000 znaków).",
        "Zwierzęcia z tym statusem nie można przypisać do klatki.",
        "Żądanie nie powiodło się (kod {1}).",
    ],
    serverFault: "Coś poszło nie tak na serwerze. Spróbuj ponownie później.",
    // Explanations of genes (see geneText.js); names of varieties and morphs stay English
    genes: {
        "Multiple alleles controlling base color with complex dominance. e.g. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)":
            "Wiele alleli sterujących kolorem podstawowym, o złożonej dominacji. Np. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)",
        "Recessive. Turns black pigment brown. e.g. Chocolate (b/b), Cinnamon (b/b + Agouti)":
            "Recesywny. Zmienia czarny barwnik w brązowy. Np. Chocolate (b/b), Cinnamon (b/b + Agouti)",
        "Recessive. Dilutes pigment. e.g. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)":
            "Recesywny. Rozjaśnia barwnik. Np. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)",
        "Recessive. Dilutes pigment. e.g. Blue (d/d on black), Blue Agouti (d/d on agouti)":
            "Recesywny. Rozjaśnia barwnik. Np. Blue (d/d na czarnym), Blue Agouti (d/d na agouti)",
        "Recessive. Controls pigment expression. e.g. Recessive Red (e/e)":
            "Recesywny. Steruje ujawnianiem barwnika. Np. Recessive Red (e/e)",
        "Recessive. Dilutes black pigment to a blue-grey (leaden) colour, independent of the D locus.":
            "Recesywny. Rozjaśnia czarny barwnik do niebieskoszarego (leaden), niezależnie od locus D.",
        "Recessive. Dilutes pigment with pink eyes. e.g. Dove (p/p on black), Argente (p/p on agouti)":
            "Recesywny. Rozjaśnia barwnik, oczy są różowe. Np. Dove (p/p na czarnym), Argente (p/p na agouti)",
        "Recessive. White spotting patterns. e.g. Pied (s/s), Hereford (s/s+), Dutch (s/s+). The + represents polygenic modifiers that affect spotting pattern specifics.":
            "Recesywny. Wzory białych plam. Np. Pied (s/s), Hereford (s/s+), Dutch (s/s+). Znak + oznacza modyfikatory poligeniczne, które wpływają na szczegóły wzoru.",
        "Recessive. White belt of spotting across the back, often joining the belly spot to circle the body. e.g. Belted (bt/bt). Separate gene from Pied (S locus) • Adamts20, chr15. Het Bt/bt is usually solid, occasionally a belly spot.":
            "Recesywny. Biały pas przez grzbiet, często łączący się z plamą na brzuchu i otaczający ciało. Np. Belted (bt/bt). To inny gen niż Pied (locus S) • Adamts20, chr15. Heterozygota Bt/bt jest zwykle jednolita, czasem z plamą na brzuchu.",
        "Dominant darkening modifier. Contributes to Sable when combined with Tan (at/-)":
            "Dominujący modyfikator przyciemniający. W połączeniu z Tan (at/-) współtworzy Sable",
        "Dominant. White spotting patterns. e.g. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)":
            "Dominujący. Wzory białych plam. Np. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)",
        "Dominant. White facial/body patches. e.g. Splashed (Spl/-). Tricolor = Splashed + Pied":
            "Dominujący. Białe łaty na pyszczku i ciele. Np. Splashed (Spl/-). Tricolor = Splashed + Pied",
        "Recessive. Intermingled white hairs. e.g. Roan (rn/rn - evenly intermingled white hairs), Merle (rn/rn - intermingled white hairs + solid patches of original color)":
            "Recesywny. Wymieszane białe włosy. Np. Roan (rn/rn, białe włosy wymieszane równomiernie), Merle (rn/rn, białe włosy + jednolite łaty pierwotnego koloru)",
        "Recessive. Silvering/ticking on coat. e.g. Pearl, Silvered. Not to be confused with the separate \"Silver\" phenotype (a/a d/d p/p).":
            "Recesywny. Srebrzenie/ticking na sierści. Np. Pearl, Silvered. Nie mylić z osobnym fenotypem „Silver” (a/a d/d p/p).",
        "Sex-linked brindle • X-linked dominant gene. Females (Mobr/mobr) express brindling due to mosaic X-inactivation; Mobr/Mobr does not occur (always lethal). Males (Mobr/Y) also express it with copper deficiency but only survive ~2 weeks, so they can never sire offspring.":
            "Brindle sprzężony z płcią • gen dominujący na chromosomie X. Samice (Mobr/mobr) mają pręgi przez mozaikową inaktywację X; Mobr/Mobr nie występuje (zawsze letalne). Samce (Mobr/Y) też je mają, z niedoborem miedzi, ale żyją tylko około 2 tygodni, więc nigdy nie mają potomstwa.",
        "Controls base coat length. Go/Go (wildtype) is shorthaired; go is the recessive longhair mutation. e.g. Shorthair (Go/-), Longhair (go/go)":
            "Steruje długością sierści. Go/Go (typ dziki) jest krótkowłosy; go to recesywna mutacja długowłosa. Np. Shorthair (Go/-), Longhair (go/go)",
        "Dominant. Curly coat. e.g. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)":
            "Dominujący. Kręcona sierść. Np. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)",
        "High-sheen silky coat. Satin is recessive; only sa/sa shows the satin phenotype.":
            "Jedwabista sierść o silnym połysku. Satin jest recesywny; tylko sa/sa pokazuje fenotyp satin.",
        "Whorls/rosettes in coat. Also called Abyssinian. Recessive; rst/rst shows rosette phenotype.":
            "Wiry/rozetki na sierści. Zwane też Abyssinian. Recesywny; rst/rst pokazuje fenotyp rosette.",
        "Recessive. Short fuzzy coat (fz/fz). Combined with other coat genes (e.g. Satin, Astrex) it creates unique textures.":
            "Recesywny. Krótka, puszysta sierść (fz/fz). W połączeniu z innymi genami sierści (np. Satin, Astrex) daje wyjątkowe struktury.",
        "Causes hairlessness. Dominant gene; Nu/- removes all coat expression, overriding other coat genes.":
            "Powoduje brak sierści. Gen dominujący; Nu/- usuwa całą sierść i znosi działanie innych genów sierści.",
        "Incomplete genotype (a/-). Actual genotype could be a/a or a/ae.":
            "Niepełny genotyp (a/-). Rzeczywisty może być a/a lub a/ae.",
        "Pied (with modifiers)":
            "Pied (z modyfikatorami)",
        "Likely off-white to white.":
            "Prawdopodobnie od złamanej bieli do bieli.",
        "Likely off-white to white, depending on modifiers.":
            "Prawdopodobnie od złamanej bieli do bieli, zależnie od modyfikatorów.",
        "Likely creamish to white, depending on modifiers.":
            "Prawdopodobnie od kremowego do białego, zależnie od modyfikatorów.",
        "Select A-locus (use a/a for self) for full phenotype calculation":
            "Wybierz locus A (a/a dla self), aby obliczyć pełny fenotyp",
        "This gene combination does not affect phenotype":
            "Ta kombinacja genów nie wpływa na fenotyp",
        "s+ indicates polygenic modifiers affecting the spotting pattern (e.g., Hereford, Dutch).":
            "s+ oznacza modyfikatory poligeniczne wpływające na wzór plam (np. Hereford, Dutch).",
        "Possibly lethal depending on line":
            "Możliwe, że letalne, zależnie od linii",
        "Leaden looks like Blue; tan belly can stay richer.":
            "Leaden wygląda jak Blue; brzuch tan może pozostać intensywniejszy.",
        "Leaden might mask recessive red.":
            "Leaden może maskować recessive red.",
        "Ay, Avy and e/e can look identical so which are present can only be determined by genotype.":
            "Ay, Avy i e/e mogą wyglądać identycznie, więc tylko genotyp mówi, które występują.",
        "Often called sable in the hobby.":
            "Wśród hodowców często nazywane sable.",
        "Often called Brindle Sable in the hobby.":
            "Wśród hodowców często nazywane Brindle Sable.",
        "Belly may appear tan, cream or fox due to Aw.":
            "Brzuch może wyglądać na tan, kremowy lub fox z powodu Aw.",
        "Recessive. pi/pi = Piebald.":
            "Recesywny. pi/pi = Piebald.",
        "Recessive. cl/cl = Clown. Cl + Cry combo = \"Crypton\"; Cl + Mig combo = \"Mixer\".":
            "Recesywny. cl/cl = Clown. połączenie Cl + Cry = „Crypton”; połączenie Cl + Mig = „Mixer”.",
        "Recessive. gs/gs = Genetic Stripe.":
            "Recesywny. gs/gs = Genetic Stripe.",
        "Recessive. ax/ax = Axanthic. Real-world Axanthic has several distinct lines (VPI, TSK, Joppa, etc.); simplified here as one locus.":
            "Recesywny. ax/ax = Axanthic. W rzeczywistości istnieje kilka różnych linii Axanthic (VPI, TSK, Joppa itd.); tutaj uproszczono je do jednego locus.",
        "Recessive. hy/hy = Hypomelanistic (\"Hypo\"/\"Ghost\").":
            "Recesywny. hy/hy = Hypomelanistic („Hypo”/„Ghost”).",
        "Recessive. cml/cml = Caramel.":
            "Recesywny. cml/cml = Caramel.",
        "Recessive. dg/dg = Desert Ghost.":
            "Recesywny. dg/dg = Desert Ghost.",
        "Recessive. sun/sun = Sunset.":
            "Recesywny. sun/sun = Sunset.",
        "Recessive. rax/rax = Red Axanthic. A distinct, non-complementary line from standard Axanthic.":
            "Recesywny. rax/rax = Red Axanthic. Linia odrębna od zwykłego Axanthic, niekomplementarna.",
        "Recessive. tof/tof = Toffee.":
            "Recesywny. tof/tof = Toffee.",
        "Recessive. lav/lav = Lavender Albino. A distinct, non-complementary line from Albino/Candy.":
            "Recesywny. lav/lav = Lavender Albino. Linia odrębna od Albino/Candy, niekomplementarna.",
        "Recessive. ult/ult = Ultramel. A distinct hypo/albino-adjacent line.":
            "Recesywny. ult/ult = Ultramel. Odrębna linia, zbliżona do hypo/albino.",
        "Recessive. leo/leo = Leopard.":
            "Recesywny. leo/leo = Leopard.",
        "Recessive. cry/cry = Cryptic (striped neck, missing eye stripes). Cry + Cl combo = \"Crypton\".":
            "Recesywny. cry/cry = Cryptic (prążkowana szyja, brak pasków przy oczach). połączenie Cry + Cl = „Crypton”.",
        "Recessive. mig/mig = Migraine, a distinct line from Cryptic. Mig + Cl combo = \"Mixer\".":
            "Recesywny. mig/mig = Migraine, linia odrębna od Cryptic. połączenie Mig + Cl = „Mixer”.",
        "Recessive. vnt/vnt = Vanta (reduced pattern, darker appearance). Resembles Zebra but is genetically distinct.":
            "Recesywny. vnt/vnt = Vanta (zredukowany wzór, ciemniejszy wygląd). Przypomina Zebra, ale genetycznie jest odrębny.",
        "Recessive. zbr/zbr = Zebra (reduced pattern, darker appearance). Distinct from Vanta.":
            "Recesywny. zbr/zbr = Zebra (zredukowany wzór, ciemniejszy wygląd). Odrębny od Vanta.",
        "Recessive. shr/shr = Sahara (a bright morph that gets better looking/brighter with age). Similar to Desert Ghost but kept as its own locus.":
            "Recesywny. shr/shr = Sahara (jasny morf, który z wiekiem staje się ładniejszy i jaśniejszy). Podobny do Desert Ghost, ale traktowany jako osobny locus.",
        "Recessive. rbw/rbw = Rainbow (\"a type of albino\" with orange/purple tones). Modeled as its own standalone locus, separate from Albino/Candy.":
            "Recesywny. rbw/rbw = Rainbow („rodzaj albinosa” o odcieniach pomarańczu i fioletu). Traktowany jako osobny locus, niezależny od Albino/Candy.",
        "Recessive. pnt/pnt = Paint (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recesywny. pnt/pnt = Paint (ciemny morf, mocna pręga grzbietowa, pikselowane alien heads, intensywny blushing).",
        "Recessive. snt/snt = Sentinel (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recesywny. snt/snt = Sentinel (ciemny morf, mocna pręga grzbietowa, pikselowane alien heads, intensywny blushing).",
        "Recessive. spd/spd = Speckled (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).":
            "Recesywny. spd/spd = Speckled (ciemny morf, mocna pręga grzbietowa, pikselowane alien heads, intensywny blushing).",
        "Incomplete Dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.":
            "Niepełna dominacja. Pas/pas = Pastel, Pas/Pas = Super Pastel.",
        "Incomplete Dominant. En/en = Enchi, En/En = Super Enchi. En + Jol combo = \"Enchi Jolt\".":
            "Niepełna dominacja. En/en = Enchi, En/En = Super Enchi. połączenie En + Jol = „Enchi Jolt”.",
        "Incomplete Dominant. Fi/fi = Fire, Fi/Fi = Black Fire.":
            "Niepełna dominacja. Fi/fi = Fire, Fi/Fi = Black Fire.",
        "Incomplete Dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab combo = \"Saar Sable\"; Bon + Cho combo = \"Bongo Saar\".":
            "Niepełna dominacja. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. połączenie Cho + Sab = „Saar Sable”; połączenie Bon + Cho = „Bongo Saar”.",
        "Incomplete Dominant. Van/van = Vanilla, Van/Van = Super Vanilla.":
            "Niepełna dominacja. Van/van = Vanilla, Van/Van = Super Vanilla.",
        "Incomplete Dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk combo = \"Puma\".":
            "Niepełna dominacja. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. połączenie Yb + Spk = „Puma”.",
        "Incomplete Dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — visually similar to Yellow Belly but genetically distinct. Grv + Yb combo = \"Highway\".":
            "Niepełna dominacja. Grv/grv = Gravel, Grv/Grv = Super Gravel: z wyglądu podobny do Yellow Belly, ale genetycznie odrębny. połączenie Grv + Yb = „Highway”.",
        "Incomplete Dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus combo = \"The Diamond\".":
            "Niepełna dominacja. Spc/spc = Special, Spc/Spc = Super Special. połączenie Spc + Rus = „The Diamond”.",
        "Incomplete Dominant. Ob/ob = Orange Belly (intense flaming/blushing, related to Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd combo = \"Ob Redhead\".":
            "Niepełna dominacja. Ob/ob = Orange Belly (intensywny flaming/blushing, spokrewniony z Yellow Belly), Ob/Ob = Super Orange Belly. połączenie Ob + Rhd = „Ob Redhead”.",
        "Incomplete Dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha combo = \"Opal Diamond\"; Rus + Hon combo = \"Cassandra\".":
            "Niepełna dominacja. Rus/rus = Russo, Rus/Rus = Super Russo. połączenie Rus + Pha = „Opal Diamond”; połączenie Rus + Hon = „Cassandra”.",
        "Incomplete Dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb combo = \"Super Stripe\".":
            "Niepełna dominacja. Spe/spe = Specter, Spe/Spe = Super Specter. połączenie Spe + Yb = „Super Stripe”.",
        "Incomplete Dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj combo = \"Mystic Potion\".":
            "Niepełna dominacja. Mys/mys = Mystic, Mys/Mys = Super Mystic. połączenie Mys + Moj = „Mystic Potion”.",
        "Incomplete Dominant. Chn/chn = Chino, Chn/Chn = Super Chino (described as looking like a brighter Phantom).":
            "Niepełna dominacja. Chn/chn = Chino, Chn/Chn = Super Chino (opisywany jako jaśniejszy Phantom).",
        "Incomplete Dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus combo = \"Cassandra\"; Hon + Pha combo = \"Leche\"; Hon + Moj combo = \"Mohoney\".":
            "Niepełna dominacja. Hon/hon = Honey, Hon/Hon = Super Honey. połączenie Hon + Rus = „Cassandra”; połączenie Hon + Pha = „Leche”; połączenie Hon + Moj = „Mohoney”.",
        "Incomplete Dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tends to dominate the look of most other morphs it's combined with.":
            "Niepełna dominacja. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Zwykle dominuje wygląd większości morfów, z którymi się łączy.",
        "Incomplete Dominant. Sch/sch = Scaleless Head (missing scales between the eyes, divided anal scale, reduced pattern); Sch/Sch = Scaleless (full-body scaleless).":
            "Niepełna dominacja. Sch/sch = Scaleless Head (brak łusek między oczami, podzielona łuska analna, zredukowany wzór); Sch/Sch = Scaleless (bez łusek na całym ciele).",
        "Incomplete Dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.":
            "Niepełna dominacja. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.",
        "Incomplete Dominant. Asp/asp = Asphalt (looks almost normal except extensive flaming), Asp/Asp = Super Asphalt.":
            "Niepełna dominacja. Asp/asp = Asphalt (wygląda prawie normalnie, poza rozległym flamingiem), Asp/Asp = Super Asphalt.",
        "Incomplete Dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor combo = \"Jolt Lori\"; Jol + Raz combo = \"Jolt Razor\"; En + Jol combo = \"Enchi Jolt\".":
            "Niepełna dominacja. Jol/jol = Jolt, Jol/Jol = Super Jolt. połączenie Jol + Lor = „Jolt Lori”; połączenie Jol + Raz = „Jolt Razor”; połączenie En + Jol = „Enchi Jolt”.",
        "Incomplete Dominant. Lor/lor = Lori (genetic black back, increased pigmentation, darker look), Lor/Lor = Super Lori. Lor + Raz combo = \"Lori Razor\".":
            "Niepełna dominacja. Lor/lor = Lori (genetycznie czarny grzbiet, silniejsza pigmentacja, ciemniejszy wygląd), Lor/Lor = Super Lori. połączenie Lor + Raz = „Lori Razor”.",
        "Incomplete Dominant. Raz/raz = Razor (high contrast, black background, gold/rust patterning), Raz/Raz = Super Razor.":
            "Niepełna dominacja. Raz/raz = Razor (wysoki kontrast, czarne tło, złoto-rdzawy wzór), Raz/Raz = Super Razor.",
        "Incomplete Dominant. Bon/bon = Bongo (black back, slightly darker overall color, reduced alien heads), Bon/Bon = Super Bongo. Bon + Cho combo = \"Bongo Saar\".":
            "Niepełna dominacja. Bon/bon = Bongo (czarny grzbiet, nieco ciemniejszy kolor, zredukowane alien heads), Bon/Bon = Super Bongo. połączenie Bon + Cho = „Bongo Saar”.",
        "Incomplete Dominant. Huf/huf = Huffman (genetic black back, increased pigmentation, overall darker look), Huf/Huf = Super Huffman. Huf + Jol combo = \"Huffman Jolt\"; Huf + Lor combo = \"Huffman Lori\".":
            "Niepełna dominacja. Huf/huf = Huffman (genetycznie czarny grzbiet, silniejsza pigmentacja, ogólnie ciemniejszy wygląd), Huf/Huf = Super Huffman. połączenie Huf + Jol = „Huffman Jolt”; połączenie Huf + Lor = „Huffman Lori”.",
        "Incomplete Dominant. Cyp/cyp = Cypress (orange, chocolate brown tones, completely striped back), Cyp/Cyp = Super Cypress. Cyp + Cho combo = \"Cypress Saar\"; Cyp + Bh combo = \"Black Head Cypress\"; Cyp + Wke combo = \"Cypress Wookie\".":
            "Niepełna dominacja. Cyp/cyp = Cypress (odcienie pomarańczu i czekolady, grzbiet w całości w pasy), Cyp/Cyp = Super Cypress. połączenie Cyp + Cho = „Cypress Saar”; połączenie Cyp + Bh = „Black Head Cypress”; połączenie Cyp + Wke = „Cypress Wookie”.",
        "Incomplete Dominant. Gra/gra = Granite (orange behind the head, striped neck, dots behind the head), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas combo = \"Soul Reaper\".":
            "Niepełna dominacja. Gra/gra = Granite (pomarańcz za głową, prążkowana szyja, kropki za głową), Gra/Gra = Super Granite. połączenie Gra + Wom + Les + Nov + Pas = „Soul Reaper”.",
        "Incomplete Dominant. Jav/jav = Java (darker, more pigmented animals with a busy pattern), Jav/Jav = Super Java.":
            "Niepełna dominacja. Jav/jav = Java (ciemniejsze, silniej pigmentowane zwierzęta o gęstym wzorze), Jav/Jav = Super Java.",
        "Incomplete Dominant. Bld/bld = Blade (significantly reduced pattern, no impact on overall color), Bld/Bld = Super Blade.":
            "Niepełna dominacja. Bld/bld = Blade (mocno zredukowany wzór, bez wpływu na kolor), Bld/Bld = Super Blade.",
        "Dominant, with a distinct Super form. Cal/cal = Calico (genetic black back, white speckling especially combined with Pastel), Cal/Cal = Super Calico.":
            "Dominujący, z odrębną formą Super. Cal/cal = Calico (genetycznie czarny grzbiet, białe cętki, zwłaszcza z Pastel), Cal/Cal = Super Calico.",
        "Dominant, with a distinct Super form. Dst/dst = Desert, Dst/Dst = Super Desert. Genetically distinct from Desert Ghost despite the similar name.":
            "Dominujący, z odrębną formą Super. Dst/dst = Desert, Dst/Dst = Super Desert. Genetycznie odrębny od Desert Ghost mimo podobnej nazwy.",
        "Incomplete Dominant. Dsc/dsc = Disco (subtle Fire-like appearance, less bright than Fire), Dsc/Dsc = Super Disco.":
            "Niepełna dominacja. Dsc/dsc = Disco (subtelny wygląd podobny do Fire, mniej jasny niż Fire), Dsc/Dsc = Super Disco.",
        "Incomplete Dominant. Bh/bh = Black Head (dark appearance; reduces the neurological \"wobble\" in severe Spider-complex combinations), Bh/Bh = Super Black Head.":
            "Niepełna dominacja. Bh/bh = Black Head (ciemny wygląd; zmniejsza neurologiczny „wobble” w ciężkich połączeniach kompleksu Spider), Bh/Bh = Super Black Head.",
        "Incomplete Dominant. Spk/spk = Spark (near-indistinguishable from Yellow Belly but with more flames and a yellow checkerboard belly pattern), Spk/Spk = Super Spark. Spk + Yb combo = \"Puma\".":
            "Niepełna dominacja. Spk/spk = Spark (prawie nie do odróżnienia od Yellow Belly, ale ma więcej flames i żółtą szachownicę na brzuchu), Spk/Spk = Super Spark. połączenie Spk + Yb = „Puma”.",
        "Incomplete Dominant. Jag/jag = Jaguar (bright golden tone, reduced pattern), Jag/Jag = Super Jaguar.":
            "Niepełna dominacja. Jag/jag = Jaguar (jasny złoty odcień, zredukowany wzór), Jag/Jag = Super Jaguar.",
        "Dominant, with a distinct Super form (\"Kalabash Reduction Gene\"). Krg/krg = Krg, Krg/Krg = Super Krg.":
            "Dominujący, z odrębną formą Super („Kalabash Reduction Gene”). Krg/krg = Krg, Krg/Krg = Super Krg.",
        "Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.":
            "Dominujący. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.",
        "Incomplete Dominant. Dot/dot = Dot (typical Granite-like appearance), Dot/Dot = Super Dot.":
            "Niepełna dominacja. Dot/dot = Dot (typowy wygląd podobny do Granite), Dot/Dot = Super Dot.",
        "Dominant, with a distinct Super form. Web/web = Web (golden color, reduced pattern), Web/Web = Super Web.":
            "Dominujący, z odrębną formą Super. Web/web = Web (złoty kolor, zredukowany wzór), Web/Web = Super Web.",
        "Dominant, with a distinct Super form. Acd/acd = Acid (a granite-like morph), Acd/Acd = Super Acid.":
            "Dominujący, z odrębną formą Super. Acd/acd = Acid (morf podobny do granite), Acd/Acd = Super Acid.",
        "Incomplete Dominant. Bng/bng = Bang (brighter orange, Orange-Dream-like appearance), Bng/Bng = Super Bang.":
            "Niepełna dominacja. Bng/bng = Bang (jaśniejszy pomarańcz, wygląd podobny do Orange Dream), Bng/Bng = Super Bang.",
        "Dominant, with a distinct Super form. Caf/caf = Cafe (darker animal, white flames, high contrast), Caf/Caf = Super Cafe.":
            "Dominujący, z odrębną formą Super. Caf/caf = Cafe (ciemniejsze zwierzę, białe flames, wysoki kontrast), Caf/Caf = Super Cafe.",
        "Incomplete Dominant. Gob/gob = Gobi (reduced, bright morph), Gob/Gob = Super Gobi.":
            "Niepełna dominacja. Gob/gob = Gobi (zredukowany, jasny morf), Gob/Gob = Super Gobi.",
        "Incomplete Dominant. Grm/grm = Grim (Granite-like, orange behind the head, striped neck, dots behind the head), Grm/Grm = Super Grim (aka \"Grim Reaper\").":
            "Niepełna dominacja. Grm/grm = Grim (podobny do Granite, pomarańcz za głową, prążkowana szyja, kropki za głową), Grm/Grm = Super Grim (czyli „Grim Reaper”).",
        "Incomplete Dominant. Jed/jed = Jedi (striped appearance, more reduced, excessive flames), Jed/Jed = Super Jedi.":
            "Niepełna dominacja. Jed/jed = Jedi (prążkowany wygląd, bardziej zredukowany, bardzo liczne flames), Jed/Jed = Super Jedi.",
        "Dominant, with a distinct Super form. Nov/nov = Nova (darker morph, reduced alien heads, white speckles in the flames), Nov/Nov = Super Nova.":
            "Dominujący, z odrębną formą Super. Nov/nov = Nova (ciemniejszy morf, zredukowane alien heads, białe cętki we flames), Nov/Nov = Super Nova.",
        "Dominant. Bad/bad = Black Adder (genetic black back), Bad/Bad = Super Black Adder.":
            "Dominujący. Bad/bad = Black Adder (genetycznie czarny grzbiet), Bad/Bad = Super Black Adder.",
        "Dominant. Bgo/bgo = Bingo (Y-shaped marking behind the head, significant tail/neck stripe, irregular body patterning), Bgo/Bgo = Super Bingo.":
            "Dominujący. Bgo/bgo = Bingo (znak w kształcie Y za głową, wyraźny pas na ogonie/szyi, nieregularny wzór na ciele), Bgo/Bgo = Super Bingo.",
        "Dominant. Blz/blz = Blaze (a highlighter gene that makes most combos brighter), Blz/Blz = Super Blaze.":
            "Dominujący. Blz/blz = Blaze (gen rozświetlający, który rozjaśnia większość połączeń), Blz/Blz = Super Blaze.",
        "Incomplete Dominant. Blt/blt = Blitz (broken-up alien heads that swirl around like a hurricane), Blt/Blt = Super Blitz.":
            "Niepełna dominacja. Blt/blt = Blitz (porozrywane alien heads wirujące jak huragan), Blt/Blt = Super Blitz.",
        "Incomplete Dominant. Crm/crm = Creme (significantly reduced appearance, clean sides, striped back), Crm/Crm = Super Creme.":
            "Niepełna dominacja. Crm/crm = Creme (mocno zredukowany wygląd, czyste boki, prążkowany grzbiet), Crm/Crm = Super Creme.",
        "Incomplete Dominant. Gnx/gnx = Genex (a highlighter gene mostly used in piebald combinations), Gnx/Gnx = Super Genex.":
            "Niepełna dominacja. Gnx/gnx = Genex (gen rozświetlający, używany głównie w połączeniach piebald), Gnx/Gnx = Super Genex.",
        "Dominant, with a distinct Super form. Nya/nya = Nyala (darker appearance, intensive flaming, dorsal stripe, faded orange color at the start of the neck), Nya/Nya = Super Nyala.":
            "Dominujący, z odrębną formą Super. Nya/nya = Nyala (ciemniejszy wygląd, intensywny flaming, pręga grzbietowa, wyblakły pomarańcz na początku szyi), Nya/Nya = Super Nyala.",
        "Incomplete Dominant. Orb/orb = Orbit (granite-type morph, orange right behind the head, striped neck, dots behind the head), Orb/Orb = Super Orbit.":
            "Niepełna dominacja. Orb/orb = Orbit (morf typu granite, pomarańcz tuż za głową, prążkowana szyja, kropki za głową), Orb/Orb = Super Orbit.",
        "Incomplete Dominant. Pxl/pxl = Pixel (granite-type morph, orange right behind the head, striped neck, dots behind the head), Pxl/Pxl = Super Pixel.":
            "Niepełna dominacja. Pxl/pxl = Pixel (morf typu granite, pomarańcz tuż za głową, prążkowana szyja, kropki za głową), Pxl/Pxl = Super Pixel.",
        "Incomplete Dominant. Qke/qke = Quake (genetic black back, increased pigmentation, overall darker look), Qke/Qke = Super Quake.":
            "Niepełna dominacja. Qke/qke = Quake (genetycznie czarny grzbiet, silniejsza pigmentacja, ogólnie ciemniejszy wygląd), Qke/Qke = Super Quake.",
        "Incomplete Dominant. Sat/sat = Satin (black back, additional spotting, overall darker appearance), Sat/Sat = Super Satin.":
            "Niepełna dominacja. Sat/sat = Satin (czarny grzbiet, dodatkowe plamy, ogólnie ciemniejszy wygląd), Sat/Sat = Super Satin.",
        "Incomplete Dominant. Hur/hur = Hurricane (increased pigmentation, disturbed alien heads, swirls resembling a hurricane), Hur/Hur = Super Hurricane (aka \"Hayabusa\").":
            "Niepełna dominacja. Hur/hur = Hurricane (silniejsza pigmentacja, zaburzone alien heads, wiry jak huragan), Hur/Hur = Super Hurricane (czyli „Hayabusa”).",
        "Incomplete Dominant. Cpr/cpr = Copper (similar in appearance to Mahogany, granite-like alien heads, darker appearance), Cpr/Cpr = Super Copper.":
            "Niepełna dominacja. Cpr/cpr = Copper (z wyglądu podobny do Mahogany, alien heads jak w granite, ciemniejszy wygląd), Cpr/Cpr = Super Copper.",
        "Incomplete Dominant. Fsn/fsn = Fusion (a highlighter gene), Fsn/Fsn = Super Fusion.":
            "Niepełna dominacja. Fsn/fsn = Fusion (gen rozświetlający), Fsn/Fsn = Super Fusion.",
        "Incomplete Dominant. Ksm/ksm = Kosmos (extreme Granite-like morph, orange behind the head, striped neck, dots behind the head, extreme pigmentation in the alien heads), Ksm/Ksm = Super Kosmos.":
            "Niepełna dominacja. Ksm/ksm = Kosmos (skrajny morf podobny do Granite, pomarańcz za głową, prążkowana szyja, kropki za głową, skrajna pigmentacja alien heads), Ksm/Ksm = Super Kosmos.",
        "Incomplete Dominant. Rpr/rpr = Reaper (granite-type morph, orange behind the head, striped neck, dots behind the head), Rpr/Rpr = Super Reaper.":
            "Niepełna dominacja. Rpr/rpr = Reaper (morf typu granite, pomarańcz za głową, prążkowana szyja, kropki za głową), Rpr/Rpr = Super Reaper.",
        "Dominant, with a distinct Super form. Stc/stc = Static (a granite-like morph), Stc/Stc = Super Static.":
            "Dominujący, z odrębną formą Super. Stc/stc = Static (morf podobny do granite), Stc/Stc = Super Static.",
        "Incomplete Dominant. Trj/trj = Trojan (alien heads, intense orange color), Trj/Trj = Super Trojan.":
            "Niepełna dominacja. Trj/trj = Trojan (alien heads, intensywny pomarańcz), Trj/Trj = Super Trojan.",
        "Incomplete Dominant. Wke/wke = Wookie (dark appearance, reduced alien heads, smaller size, intense flaming), Wke/Wke = Super Wookie.":
            "Niepełna dominacja. Wke/wke = Wookie (ciemny wygląd, zredukowane alien heads, mniejszy rozmiar, intensywny flaming), Wke/Wke = Super Wookie.",
        "Incomplete Dominant. Zwd/zwd = Zuwadi (striped neck, dots behind the head, pixilated alien heads), Zwd/Zwd = Super Zuwadi.":
            "Niepełna dominacja. Zwd/zwd = Zuwadi (prążkowana szyja, kropki za głową, pikselowane alien heads), Zwd/Zwd = Super Zuwadi.",
        "Incomplete Dominant. Mar/mar = Mario (golden colour, sharp flames, white lining around flames), Mar/Mar = Super Mario.":
            "Niepełna dominacja. Mar/mar = Mario (złoty kolor, ostre flames, białe obwódki wokół flames), Mar/Mar = Super Mario.",
        "Incomplete Dominant. Pch/pch = Peach (more orange appearance, reduction of the alien heads), Pch/Pch = Super Peach.":
            "Niepełna dominacja. Pch/pch = Peach (bardziej pomarańczowy wygląd, zredukowane alien heads), Pch/Pch = Super Peach.",
        "Incomplete Dominant. Rvn/rvn = Raven (black back, additional spotting, overall darker appearance), Rvn/Rvn = Super Raven.":
            "Niepełna dominacja. Rvn/rvn = Raven (czarny grzbiet, dodatkowe plamy, ogólnie ciemniejszy wygląd), Rvn/Rvn = Super Raven.",
        "Dominant. Sgr/sgr = Sugar (genetic black back, white speckling on the sides especially combined with Pastel), Sgr/Sgr = Super Sugar.":
            "Dominujący. Sgr/sgr = Sugar (genetycznie czarny grzbiet, białe cętki na bokach, zwłaszcza z Pastel), Sgr/Sgr = Super Sugar.",
        "Incomplete Dominant. Vdo/vdo = Vudoo (striped neck, dots behind the head, pixilated alien heads), Vdo/Vdo = Super Vudoo.":
            "Niepełna dominacja. Vdo/vdo = Vudoo (prążkowana szyja, kropki za głową, pikselowane alien heads), Vdo/Vdo = Super Vudoo.",
        "Incomplete Dominant. Mos/mos = Mosaic (dorsal stripe, brighter appearance, alien heads outlined with dark black and white lined flames), Mos/Mos = Super Mosaic.":
            "Niepełna dominacja. Mos/mos = Mosaic (pręga grzbietowa, jaśniejszy wygląd, alien heads z czarnym obrysem i flames w białych obwódkach), Mos/Mos = Super Mosaic.",
        "Dominant, with a distinct Super form. Rgn/rgn = Red Gene (darker orange look, often pops up in Black Head combos), Rgn/Rgn = Super Red Gene.":
            "Dominujący, z odrębną formą Super. Rgn/rgn = Red Gene (ciemniejszy pomarańcz, często pojawia się w połączeniach z Black Head), Rgn/Rgn = Super Red Gene.",
        "Incomplete Dominant. Rhd/rhd = Redhead (high contrast, black background, gold/rust patterning, white lines around alien heads, granite-like neck pattern), Rhd/Rhd = Super Redhead.":
            "Niepełna dominacja. Rhd/rhd = Redhead (wysoki kontrast, czarne tło, złoto-rdzawy wzór, białe linie wokół alien heads, szyja jak w granite), Rhd/Rhd = Super Redhead.",
        "Incomplete Dominant. Stk/stk = Striker (stretched out alien heads), Stk/Stk = Super Striker.":
            "Niepełna dominacja. Stk/stk = Striker (wydłużone alien heads), Stk/Stk = Super Striker.",
        "Incomplete Dominant. Tar/tar = Taronja (reduced pattern, black back, intense orange color), Tar/Tar = Super Taronja.":
            "Niepełna dominacja. Tar/tar = Taronja (zredukowany wzór, czarny grzbiet, intensywny pomarańcz), Tar/Tar = Super Taronja.",
        "Incomplete Dominant. Mck/mck = Mckenzie (brighter look, typical Fire headstamp), Mck/Mck = Super Mckenzie.":
            "Niepełna dominacja. Mck/mck = Mckenzie (jaśniejszy wygląd, typowy dla Fire znak na głowie), Mck/Mck = Super Mckenzie.",
        "Dominant, with a distinct Super form. Stg/stg = Stranger (dark appearance, large white pixilated alien heads, dorsal stripe), Stg/Stg = Super Stranger.":
            "Dominujący, z odrębną formą Super. Stg/stg = Stranger (ciemny wygląd, duże białe pikselowane alien heads, pręga grzbietowa), Stg/Stg = Super Stranger.",
        "Incomplete Dominant. Nny/nny = Nanny (a granite type morph), Nny/Nny = Super Nanny.":
            "Niepełna dominacja. Nny/nny = Nanny (morf typu granite), Nny/Nny = Super Nanny.",
        "Incomplete Dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Part of a \"Black Eyed Leucistic\" complex, distinct from this engine's Blue-Eyed Leucistic BEL complex (Lesser/Mojave/Butter/Phantom/Het Daddy).":
            "Niepełna dominacja. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Część kompleksu „Black Eyed Leucistic”, odrębnego od kompleksu BEL (Blue-Eyed Leucistic) w tym kalkulatorze (Lesser/Mojave/Butter/Phantom/Het Daddy).",
        "Incomplete Dominant, 5th member of the BEL complex (with Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.":
            "Niepełna dominacja, piąty członek kompleksu BEL (z Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.",
        "Incomplete Dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.":
            "Niepełna dominacja. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.",
        "Incomplete Dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.":
            "Niepełna dominacja. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.",
        "Incomplete Dominant. Wom/wom = Woma, Wom/Wom = Super Woma.":
            "Niepełna dominacja. Wom/wom = Woma, Wom/Wom = Super Woma.",
        "Incomplete Dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab combo = \"Saar Sable\".":
            "Niepełna dominacja. Sab/sab = Sable, Sab/Sab = Super Sable. połączenie Cho + Sab = „Saar Sable”.",
        "Incomplete Dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.":
            "Niepełna dominacja. Od/od = Orange Dream, Od/Od = Super Orange Dream.",
        "Incomplete Dominant, homozygous lethal. Cha/cha = Champagne. Cha/Cha is not viable and excluded from combinations.":
            "Niepełna dominacja, homozygota letalna. Cha/cha = Champagne. Cha/Cha nie jest żywotne i jest wykluczone z kombinacji.",
        "Dominant. Sp/sp = Spider; Sp/Sp shows the same phenotype (no distinct homozygous form). Associated with a neurological \"wobble\" condition.":
            "Dominujący. Sp/sp = Spider; Sp/Sp ma ten sam fenotyp (brak odrębnej formy homozygotycznej). Wiąże się z neurologicznym „wobble”.",
        "Incomplete Dominant, member of the BEL complex (with Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Niepełna dominacja, członek kompleksu BEL (z Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Połączenie z innym członkiem BEL daje wspólną nazwę „Blue-Eyed Leucistic”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name. Hon + Moj combo = \"Mohoney\".":
            "Niepełna dominacja, członek kompleksu BEL (z Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Połączenie z innym członkiem BEL daje wspólną nazwę „Blue-Eyed Leucistic”. połączenie Hon + Moj = „Mohoney”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combining with a different BEL member gives the shared \"Blue-Eyed Leucistic\" name.":
            "Niepełna dominacja, członek kompleksu BEL (z Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Połączenie z innym członkiem BEL daje wspólną nazwę „Blue-Eyed Leucistic”.",
        "Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha combo = \"Opal Diamond\"; Hon + Pha combo = \"Leche\".":
            "Niepełna dominacja, członek kompleksu BEL (z Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. połączenie Rus + Pha = „Opal Diamond”; połączenie Hon + Pha = „Leche”.",
        "True multi-allelic locus — Cinnamon and Black Pastel are different alleles of the same gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (neither super form).":
            "Prawdziwy locus wieloalleliczny: Cinnamon i Black Pastel to różne allele tego samego genu. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel jako złożenie (żadna z form super).",
        "True multi-allelic locus — Albino and Candy are different alleles of the same recessive gene. A single copy of either allele (Alb/n or Cdy/n) is an invisible carrier, not a visible trait. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.":
            "Prawdziwy locus wieloalleliczny: Albino i Candy to różne allele tego samego genu recesywnego. Jedna kopia dowolnego (Alb/n lub Cdy/n) to niewidoczny nosiciel, a nie widoczna cecha. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.",
        "True multi-allelic locus — Lace and GHI are different alleles of the same gene, both visible with a single copy. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.":
            "Prawdziwy locus wieloalleliczny: Lace i GHI to różne allele tego samego genu, oba widoczne przy jednej kopii. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = złożenie Lace Ghi.",
        "Incomplete Dominant. Ban/ban = Banana, Ban/Ban = Super Banana.":
            "Niepełna dominacja. Ban/ban = Banana, Ban/Ban = Super Banana.",
        "Incomplete Dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.":
            "Niepełna dominacja. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.",
        "A/- = Agouti, a/a = Black.":
            "A/- = Agouti, a/a = Black.",
        "Recessive. b/b = Chocolate (Black base) or Black Eyed Argente (Agouti base).":
            "Recesywny. b/b = Chocolate (baza Black) lub Black Eyed Argente (baza Agouti).",
        "Recessive. d/d = Blue (Black base) or Opal (Agouti base).":
            "Recesywny. d/d = Blue (baza Black) lub Opal (baza Agouti).",
        "Recessive. p/p = Dove (Black base) or Argente (Agouti base).":
            "Recesywny. p/p = Dove (baza Black) lub Argente (baza Agouti).",
        "Recessive, fully epistatic for color. c/c = Albino regardless of other color loci (still shows pattern/coat suffixes).":
            "Recesywny, w pełni epistatyczny dla koloru. c/c = Albino niezależnie od innych loci koloru (nadal pokazuje dopiski wzoru/sierści).",
        "Recessive. di/di prefixes \"Dilute \" onto the computed color (e.g. Dilute Platinum). Does not affect Albino.":
            "Recesywny. di/di dodaje „Dilute ” przed obliczonym kolorem (np. Dilute Platinum). Nie wpływa na Albino.",
        "Recessive, own independent color mutation — overrides b/d/p entirely. dg/dg = Dark Grey (Black base) or Dark Grey Agouti (Agouti base).":
            "Recesywny, niezależna mutacja koloru: całkowicie znosi b/d/p. dg/dg = Dark Grey (baza Black) lub Dark Grey Agouti (baza Agouti).",
        "Recessive. u/u = Umbrous (suffix).":
            "Recesywny. u/u = Umbrous (dopisek na końcu).",
        "Dominant. Mo/mo or Mo/Mo = Mottled. Mo/Mo is viable (just more mottling).":
            "Dominujący. Mo/mo lub Mo/Mo = Mottled. Mo/Mo jest żywotne (tylko więcej cętek).",
        "Dominant, homozygous lethal. Mi/mi = Ruby Eyed Mottled. Distinct gene from Mo — together they produce \"Double (Ruby Eyed) Mottled\".":
            "Dominujący, homozygota letalna. Mi/mi = Ruby Eyed Mottled. Inny gen niż Mo; razem dają „Double (Ruby Eyed) Mottled”.",
        "Dominant, homozygous lethal. Si/si = Platinum, overrides A/B/D/P base color (still combines with Dilute prefix and pattern/coat suffixes).":
            "Dominujący, homozygota letalna. Si/si = Platinum, znosi kolor podstawowy A/B/D/P (nadal łączy się z Dilute oraz dopiskami wzoru/sierści).",
        "Recessive coat texture. rx/rx = Rex.":
            "Recesywna struktura sierści. rx/rx = Rex.",
        "Recessive coat texture. sa/sa = Satin.":
            "Recesywna struktura sierści. sa/sa = Satin.",
        "Recessive coat texture. wa/wa = Wavy.":
            "Recesywna struktura sierści. wa/wa = Wavy.",
        "Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.":
            "Ds/Ds pokazywane jest jako Black Eyed White. Niektórzy hodowcy podają, że bez genu modyfikującego jest letalne, więc genotyp jest sporny.",
        "Sapphire combined with Dominant Spot is not yet confirmed by all sources.":
            "Połączenie Sapphire z Dominant Spot nie jest jeszcze potwierdzone przez wszystkie źródła.",
        "Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.":
            "Recesywny. d/d = Sapphire, niebieskoszary agouti. Po raz pierwszy w 2019 roku.",
        "Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).":
            "Dominujący. Ds/ds = Dominant Spot (białe łaty, kolor głównie wzdłuż pręgi grzbietowej). Ds/Ds = Black Eyed White (sporne).",
        "Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Burmese jest obecny, ale go nie widać: wymaga ograniczającego allelu C (ch, cm lub c)",
        "Homozygous Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)":
            "Homozygotyczny Burmese jest obecny, ale go nie widać: wymaga ograniczającego allelu C (ch, cm lub c)",
        "A/- = Agouti, a/a = Black":
            "A/- = Agouti, a/a = Black",
        "b/b = Chocolate (Black) or Chocolate Agouti":
            "b/b = Chocolate (Black) lub Chocolate Agouti",
        "Dominant, hypostatic to C-locus. Be/be or Be/Be = \"Black Eyed\" prefix on the base phenotype (Be + c/c = Ivory instead).":
            "Dominujący, hipostatyczny wobec locus C. Be/be lub Be/Be = „Black Eyed” przed fenotypem podstawowym (Be + c/c = zamiast tego Ivory).",
        "Requires restrictive C to express. Bu/bu = Burmese, Bu/Bu = Sable":
            "Ujawnia się tylko z ograniczającym C. Bu/bu = Burmese, Bu/Bu = Sable",
        "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese":
            "c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese",
        "d/d = Russian Blue (Black) or Russian Blue Agouti":
            "d/d = Russian Blue (Black) lub Russian Blue Agouti",
        "g/g = American Blue (Black) or Opal (Agouti)":
            "g/g = American Blue (Black) lub Opal (Agouti)",
        "m/m = Mink (Black) or Cinnamon (Agouti). Required for Pearl/Merle to express.":
            "m/m = Mink (Black) lub Cinnamon (Agouti). Potrzebne, by ujawniły się Pearl/Merle.",
        "Recessive, separate locus from Mink (M). mo/mo is visually identical to Mink/Cinnamon but does not complement with M — a non-carrier at M paired with mo/mo still shows Mink/Cinnamon.":
            "Recesywny, inny locus niż Mink (M). mo/mo wygląda tak samo jak Mink/Cinnamon, ale nie uzupełnia się z M: nienosiciel w M z mo/mo nadal pokazuje Mink/Cinnamon.",
        "p/p = Champagne (Black) or Amber (Agouti)":
            "p/p = Champagne (Black) lub Amber (Agouti)",
        "Pe/pe appends Pearl when m/m present. Pe/Pe is lethal.":
            "Pe/pe dodaje Pearl, gdy występuje m/m. Pe/Pe jest letalne.",
        "r/r = Beige (Black) or Topaz (Agouti)":
            "r/r = Beige (Black) lub Topaz (Agouti)",
        "Me/me appends Merle when m/m present. Me/Me appends Extreme Merle (not lethal, per AFRMA).":
            "Me/me dodaje Merle, gdy występuje m/m. Me/Me dodaje Extreme Merle (nieletalne według AFRMA).",
        "Dominant. Dal/dal = Dalmatian. Dal/Dal is lethal.":
            "Dominujący. Dal/dal = Dalmatian. Dal/Dal jest letalne.",
        "Dominant. Dw/dw or Dw/Dw = Downunder; combines with certain H-locus genotypes for a specific compound name.":
            "Dominujący. Dw/dw lub Dw/Dw = Downunder; z niektórymi genotypami locus H tworzy osobną nazwę złożoną.",
        "Multi-allele. H/H = Self (no marking), h/h = Hooded. Hre/Hre (Double Essex) is assumed homozygous lethal.":
            "Wiele alleli. H/H = Self (bez znaczeń), h/h = Hooded. Zakłada się, że Hre/Hre (Double Essex) jest letalne.",
        "Recessive, separate from H-locus. hs/hs combines with the H-locus genotype to produce a specific pattern name.":
            "Recesywny, niezależny od locus H. hs/hs łączy się z genotypem locus H i daje osobną nazwę wzoru.",
        "Dominant. Ma/ma = Marble. Ma/Ma is possibly lethal/problematic.":
            "Dominujący. Ma/ma = Marble. Ma/Ma jest prawdopodobnie letalne/problematyczne.",
        "Recessive. ro/ro = Roan (progressive white hairs).":
            "Recesywny. ro/ro = Roan (stopniowo przybywające białe włosy).",
        "Recessive. sf/sf = Snowflake, simply appended to whatever marking phenotype already exists.":
            "Recesywny. sf/sf = Snowflake, dopisywane po prostu do istniejącego fenotypu znaczeń.",
        "Recessive. wh/wh = Whiteside (both white flanks).":
            "Recesywny. wh/wh = Whiteside (oba boki białe).",
        "Dominant. Ws/w = White Spot. Ws/Ws is lethal.":
            "Dominujący. Ws/w = White Spot. Ws/Ws jest letalne.",
        "Dominant. Re/re = Rex, Re/Re = Double Rex.":
            "Dominujący. Re/re = Rex, Re/Re = Double Rex.",
        "Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Official genetic code unknown.":
            "Dominujący. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Oficjalny kod genetyczny nieznany.",
        "Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is suspected lethal in utero.":
            "Dominujący. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Podejrzewa się, że Sm/Sm jest letalne w macicy.",
        "Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu carries a very high risk of deformities.":
            "Dominujący. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu niesie bardzo duże ryzyko deformacji.",
        "Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stronger expression). Longer, softer/silkier coat.":
            "Dominujący. Sy/sy = Silky, Sy/Sy = Double Silky (silniejsze ujawnienie). Dłuższa, bardziej miękka i jedwabista sierść.",
        "Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (distinct stronger expression). Fine, lustrous/satin-like coat.":
            "Dominujący. Sk/sk = Silk, Sk/Sk = Double Silk (wyraźnie silniejsze ujawnienie). Delikatna, lśniąca, satynowa sierść.",
        "Recessive. hr/hr = Hairless (Rhino, no coat).":
            "Recesywny. hr/hr = Hairless (Rhino, bez sierści).",
        "Recessive. hrl/hrl = Harley (patchy coat). Official genetic code unknown.":
            "Recesywny. hrl/hrl = Harley (sierść w kępkach). Oficjalny kod genetyczny nieznany.",
        "Recessive. sa/sa = Satin (shiny coat).":
            "Recesywny. sa/sa = Satin (błyszcząca sierść).",
        "Recessive. nz/nz = Angora (long coat). New Zealand lines only.":
            "Recesywny. nz/nz = Angora (długa sierść). Tylko linie z Nowej Zelandii.",
        "Recessive. fz/fz = Fuzz (Nude).":
            "Recesywny. fz/fz = Fuzz (Nude).",
        "Recessive. pw/pw = Werewolf (Patchwork).":
            "Recesywny. pw/pw = Werewolf (Patchwork).",
        "Recessive. du/du = Dumbo (low-set ears).":
            "Recesywny. du/du = Dumbo (nisko osadzone uszy).",
        "Recessive. dr/dr = Dwarf (small body size).":
            "Recesywny. dr/dr = Dwarf (mały rozmiar ciała).",
        "Dominant, tailless. Mx/mx = Manx. Mx/Mx is homozygous lethal.":
            "Dominujący, bezogonowy. Mx/mx = Manx. Mx/Mx jest letalne.",
        "Some lines are white-bellied agouti (Aw) instead of agouti tan (A/at) • Aw/Aw chinchillas breed true.":
            "Niektóre linie to agouti z białym brzuchem (Aw) zamiast agouti tan (A/at) • chinchilla Aw/Aw dziedziczą się czysto.",
        "White-bellied agouti (Aw): agouti top with a white/cream/tan belly. Unstandardized; Aw/A, Aw/at, Aw/a and Aw/ae look the same.":
            "Agouti z białym brzuchem (Aw): grzbiet agouti, brzuch biały/kremowy/tan. Bez standardu; Aw/A, Aw/at, Aw/a i Aw/ae wyglądają tak samo.",
        "Kit selection markers necessary":
            "Potrzebne markery selekcyjne Kit",
        "Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.":
            "Blue nie jest potwierdzony: źródła nie zgadzają się, czy to rozjaśnienie (d), nie agouti (a), czy gen typu umbrous. Tutaj traktowany jako recesywne rozjaśnienie.",
        "Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.":
            "Symbol locus Cinnamon różni się w źródłach (b, c, p). Młode mają rubinowe oczy, które z wiekiem ciemnieją, chyba że jest też gen plam.",
        "Husky carriers (H/h) can already show a slightly lightened coat.":
            "Nosiciele Husky (H/h) mogą już mieć lekko rozjaśnioną sierść.",
        "Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.":
            "Dominant Spot: homozygota (Ds/Ds) traktowana jest jako letalna, ale źródła się różnią.",
        "Ds/Ds is treated as lethal; sources disagree on the homozygous effect.":
            "Ds/Ds traktowane jest jako letalne; źródła różnią się co do efektu homozygoty.",
        "Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).":
            "Husky + Whiteface opisuje się jako Dark Eared White (szare uszy i nasady włosów).",
        "Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.":
            "Platinum z wiekiem bieleje. Źródła różnie podają genotyp Platinum.",
        "Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.":
            "Recesywny. d/d = Blue (Lilac z Cinnamon). Tożsamość genu nie jest potwierdzona.",
        "Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.":
            "Recesywny. b/b = Cinnamon, jaśniejszy, kremowy agouti. Młode mają rubinowe oczy, które z wiekiem ciemnieją.",
        "Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.":
            "Recesywny whiteface. h/h = Husky (jasny pyszczek, rozjaśniony grzbiet). H/h jest już lekko rozjaśnione.",
        "Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.":
            "Dominujący, homozygota letalna. Wf/wf = jasny pyszczek i ledwo rozjaśniony grzbiet. Z Husky lub Pied daje białe.",
        "Recessive. s/s = irregular colour patches with sharp edges.":
            "Recesywny. s/s = nieregularne łaty koloru o ostrych krawędziach.",
        "Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.":
            "Dominujący, łaty o rozmytych krawędziach. Ds/Ds traktowane jest jako letalne (źródła się różnią). Ds/ds z s/s = Snowbear.",
        "Recessive. d/d = Sapphire (Agouti base) or Russian Blue (Black base).":
            "Recesywny. d/d = Sapphire (baza Agouti) lub Russian Blue (baza Black).",
        "Recessive. p/p = Yellow Agouti (Agouti base) or Dove (Black base).":
            "Recesywny. p/p = Yellow Agouti (baza Agouti) lub Dove (baza Black).",
        "Recessive. m/m = Brown (Agouti base) or Chocolate (Black base).":
            "Recesywny. m/m = Brown (baza Agouti) lub Chocolate (baza Black).",
        "Dominant. Ma/ma or Ma/Ma overrides the base color entirely with its own named series (Mandarin, Camel, Pink Eyed Mandarin, etc.), regardless of A/a.":
            "Dominujący. Ma/ma lub Ma/Ma całkowicie zastępuje kolor podstawowy własną serią nazw (Mandarin, Camel, Pink Eyed Mandarin itd.), niezależnie od A/a.",
        "Dominant. Pe/pe or Pe/Pe = \" Pearl\" suffix onto the base color.":
            "Dominujący. Pe/pe lub Pe/Pe = dopisek „Pearl” do koloru podstawowego.",
        "Dominant. Me/me or Me/Me = \" Merle\" suffix onto the base color.":
            "Dominujący. Me/me lub Me/Me = dopisek „Merle” do koloru podstawowego.",
        "Dominant, dosage-independent. U/u or U/U = \" Umbrous\" suffix.":
            "Dominujący, niezależny od liczby kopii. U/u lub U/U = dopisek „Umbrous”.",
        "Dominant, homozygous lethal, hybrid/shared gene with Campbells. Mi/mi = \" Ruby Eyed Mottled\" suffix.":
            "Dominujący, homozygota letalna, gen hybrydowy/wspólny z Campbellem. Mi/mi = dopisek „Ruby Eyed Mottled”.",
        "Recessive. s/s = \" Pied\" suffix.":
            "Recesywny. s/s = dopisek „Pied”.",
        "Incomplete dominant, homozygous lethal, hybrid/shared gene with Syrian Hamster. Wh/wh = \" Imperial\" suffix.":
            "Niepełna dominacja, homozygota letalna, gen hybrydowy/wspólny z chomikiem syryjskim. Wh/wh = dopisek „Imperial”.",
        "Super Satin (Sa/Sa) carries a high risk of health complications.":
            "Super Satin (Sa/Sa) niesie duże ryzyko problemów zdrowotnych.",
        "A/- = (Golden) Agouti, a/a = Black":
            "A/- = (Golden) Agouti, a/a = Black",
        "Recessive. b/b = Rust (Agouti) or Chocolate (Black).":
            "Recesywny. b/b = Rust (Agouti) lub Chocolate (Black).",
        "Recessive, epistatic. cd/cd = Dark-Eared White regardless of base (Red Eyed White with p/p).":
            "Recesywny, epistatyczny. cd/cd = Dark-Eared White niezależnie od bazy (Red Eyed White z p/p).",
        "Recessive. ce/ce = Extreme Dilute Black (Black) or Extreme Dilute Golden (Agouti).":
            "Recesywny. ce/ce = Extreme Dilute Black (Black) lub Extreme Dilute Golden (Agouti).",
        "Recessive. d/d = Blue (Black) or Golden Dilute (Agouti).":
            "Recesywny. d/d = Blue (Black) lub Golden Dilute (Agouti).",
        "Recessive. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).":
            "Recesywny. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).",
        "Recessive, epistatic. e/e = Black Eyed Cream regardless of A-locus base.":
            "Recesywny, epistatyczny. e/e = Black Eyed Cream niezależnie od bazy locus A.",
        "Recessive. p/p = Cinnamon (Agouti) or Dove (Black).":
            "Recesywny. p/p = Cinnamon (Agouti) lub Dove (Black).",
        "Incomplete Dominant. Sg/sg = Silver Grey (Agouti, dosage-independent) or Dingy Black (Black). Sg/Sg = Silver Black (Black) — dosage matters on Black/Cream bases only.":
            "Niepełna dominacja. Sg/sg = Silver Grey (Agouti, niezależnie od liczby kopii) lub Dingy Black (Black). Sg/Sg = Silver Black (Black): liczba kopii ma znaczenie tylko na bazach Black/Cream.",
        "Incomplete Dominant, homozygous lethal. Lg/lg = Light Grey (Agouti) or Dingy Black (Black).":
            "Niepełna dominacja, homozygota letalna. Lg/lg = Light Grey (Agouti) lub Dingy Black (Black).",
        "Dominant. U/u = U/U = Umbrous (same name regardless of dosage) — Mahogany (Black) or Golden Umbrous (Agouti).":
            "Dominujący. U/u = U/U = Umbrous (ta sama nazwa przy każdej liczbie kopii): Mahogany (Black) lub Golden Umbrous (Agouti).",
        "Dominant. Ba/ba = Ba/Ba = Banded (same name regardless of dosage). Folds into Tricolor with To/to.":
            "Dominujący. Ba/ba = Ba/Ba = Banded (ta sama nazwa przy każdej liczbie kopii). Z To/to daje Tricolor.",
        "Incomplete Dominant, homozygous lethal in utero. Ds/ds = Dominant Spot. Folds into Tricolor with To/to.":
            "Niepełna dominacja, homozygota letalna w macicy. Ds/ds = Dominant Spot. Z To/to daje Tricolor.",
        "Incomplete Dominant, homozygous lethal. Wh/wh = Roan (on e/e base) or White Bellied (on other bases).":
            "Niepełna dominacja, homozygota letalna. Wh/wh = Roan (na bazie e/e) lub White Bellied (na innych bazach).",
        "Recessive. s/s = Pied. Folds into Tricolor with To/to.":
            "Recesywny. s/s = Pied. Z To/to daje Tricolor.",
        "Recessive. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled with To/to).":
            "Recesywny. rd/rd = Recessive Dappled (z To/to: Tortoiseshell Recessive Dappled).",
        "Recessive. hr/hr = Hairless.":
            "Recesywny. hr/hr = Hairless.",
        "Recessive. l/l = Longhair. l/l + rx/rx = Longhair Rex.":
            "Recesywny. l/l = Longhair. l/l + rx/rx = Longhair Rex.",
        "Recessive. rx/rx = Rex. l/l + rx/rx = Longhair Rex.":
            "Recesywny. rx/rx = Rex. l/l + rx/rx = Longhair Rex.",
        "Incomplete Dominant, not lethal but homozygote is high-risk. Sa/sa = Satin. Sa/Sa = Super Satin (high risk of complications).":
            "Niepełna dominacja, nieletalna, ale homozygota wysokiego ryzyka. Sa/sa = Satin. Sa/Sa = Super Satin (duże ryzyko powikłań).",
        "Sex-linked (X-linked) Dominant. Males (To/Y) and homozygous females (To/To) share the \"solid\" name; heterozygous females (To/to) show a \"Tortoiseshell\" variant.":
            "Dominujący, sprzężony z płcią (chromosom X). Samce (To/Y) i homozygotyczne samice (To/To) mają wspólną nazwę „jednolitą”; heterozygotyczne samice (To/to) pokazują wariant „Tortoiseshell”.",
        "A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.":
            "A/- = Agouti (sierść z tickingiem, biały brzuch), a/a = kolor jednolity, np. Black.",
        "Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.":
            "Wiele alleli: C (pełny kolor) > chm (colorpoint) > chh (Himalayan). chm/chm na Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.",
        "Recessive. d/d lightens the colour; on Black it gives Blue.":
            "Recesywny. d/d rozjaśnia kolor; na Black daje Blue.",
        "Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.":
            "Wiele alleli: E > e > ef. e/e = mniej czerni, więcej żółtego (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, który z wiekiem blednie.",
        "Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).":
            "Recesywny. g/g usuwa prawie cały żółty (Grey Agouti, Slate). AGS nazywa ten gen underwhite dense (uw[d]).",
        "Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.":
            "Recesywny. p/p = różowe lub rubinowe oczy i jaśniejsza sierść, np. Argente Golden lub Lilac.",
        "Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.":
            "Dominujący, homozygota letalna. Sp/ns = Spotted, ns/ns = bez plam.",
        "With one chm or chh allele this colour is usually paler; the AGS puts \"Light\" in front of the name.":
            "Z jednym allelem chm lub chh ten kolor jest zwykle bledszy; AGS dodaje „Light” przed nazwą.",
        "The AGS calls this combination Light Colorpoint Silver Nutmeg.":
            "AGS nazywa to połączenie Light Colorpoint Silver Nutmeg.",
        "The AGS calls this combination Silver Schimmel.":
            "AGS nazywa to połączenie Silver Schimmel.",
        "The AGS calls this combination Red-Eyed Silver Schimmel.":
            "AGS nazywa to połączenie Red-Eyed Silver Schimmel.",
        "The AGS calls this spotted combination Champagne.":
            "AGS nazywa to połączenie z plamami Champagne.",
        "The AGS calls this spotted combination Honey Cream.":
            "AGS nazywa to połączenie z plamami Honey Cream.",
        "The AGS calls this spotted combination Strawberry Cream.":
            "AGS nazywa to połączenie z plamami Strawberry Cream.",
        "Schimmel gerbils are born coloured; the colour fades with age.":
            "Myszoskoczki Schimmel rodzą się z kolorem, który z wiekiem blednie.",
        "There is no generally accepted name for the dilute (d/d) version of this colour.":
            "Nie ma ogólnie przyjętej nazwy rozjaśnionej (d/d) wersji tego koloru.",
        "Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.":
            "Nie łącz dwóch myszoskoczków z plamami: młode Sp/Sp umierają przed urodzeniem.",
        "Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.":
            "Recesywny. b/b = Cinnamon, jaśniejszy żółtawy brąz z różowymi uszami.",
        "Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.":
            "Recesywny. p/p = Argente, piaskowożółta sierść i różowe oczy. Z b/b lub r/r = Silver Fawn.",
        "Recessive. r/r = red eyes and a lighter coat.":
            "Recesywny. r/r = czerwone oczy i jaśniejsza sierść.",
        "Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.":
            "Dominujący. W/w = Headspot, W/W = Pied, czasem całkiem białe.",
        "Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.":
            "Ruby Eye Dilution i Cinnamon wyglądają podobnie; różnicę pokazują czerwone oczy.",
        "This combination has no official name yet.":
            "To połączenie nie ma jeszcze oficjalnej nazwy.",
        "Health: \"scanning\" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.":
            "Zdrowie: u zwierząt z Cinnamon i Argente jednocześnie opisano „scanning” (kołysanie głową) i częściową ślepotę.",
        "Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.":
            "Nosiciele Cinnamon (B/b) mogą już mieć nieco jaśniejszą sierść i uszy.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.":
            "W/W waha się od pied do całkiem białego, czego genotyp nie przewidzi. Całkiem białe zwierzę nazywa się Platinum.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.":
            "W/W waha się od pied do całkiem białego, czego genotyp nie przewidzi. Całkiem białe zwierzę nazywa się High White.",
        "W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.":
            "W/W waha się od pied do całkiem białego, czego genotyp nie przewidzi. Całkiem białe zwierzę nazywa się Pink Eyed White.",
    },
};
