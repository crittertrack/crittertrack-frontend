# Nog te doen

Bijgewerkt: 30 december 2026. Dit is de enige lijst met open punten: fouten, oude to-do's en wensen voor de website, de app, de backend en de Android-app.

**Zo werkt het:** vul bij "Besluit" in: **ja** (doen vóór het einde van de beta), **later** of **niet**. Wat klaar is, gaat van de lijst.

## A. Moet vóór het einde van de beta

| Nr | Wat | Waarom | Wie | Besluit |
|---|---|---|---|---|
| A4 | Alle wijzigingen committen en online zetten: eerst de backend, dan de app. | Tot die tijd wist de live app gegevens bij het bewerken van worpen, en zijn privéworpen van anderen op te vragen. | Jij | |
| A5 | Testen in de ingelogde app: worp bewerken, wachtwoord wijzigen, foto uploaden, genenkiezer voor Gerbil en Mastomys, worp van iemand anders openen, tijdlijn van een overleden dier. | Dit is alleen met automatische tests gecontroleerd. | Jij | |
| A6 | Een nieuwe Android-versie maken en op een telefoon testen, ook een pushmelding in het Nederlands. | De app op de telefoon bevat de verbeteringen anders niet. | Jij | |

## B. Beslissen: vóór het einde van de beta of later?

| Nr | Wat | Uitleg | Advies | Besluit |
|---|---|---|---|---|
| B1 | Foto's bij "Muizen introduceren" | Bij stap 6 en 7 ontbreken `introducing-mice-step-5.jpg` en `introducing-mice-aftercare.jpg` in `public/images`. Bezoekers zien een kapotte foto. | Ja. Jij levert de foto's, of Claude haalt de lege plekken weg. | |
| B2 | Limiet op inlogpogingen, registraties en het contactformulier | Nu kan iemand onbeperkt wachtwoorden proberen of formulieren versturen. | Ja | |
| B3 | Downloadbare Android-app (`public/downloads/CritterTrack.apk`) | Het bestand is van 29 oktober, de laatste versie is van 13 december. | Ja: verwijderen en alleen naar Google Play verwijzen | |
| B4 | Grote updates backend: `mongodb`/`mongoose`, `nodemailer`, `domutils`, `uuid`, `xlsx` | Er zijn veiligheidsmeldingen. Voor `xlsx` (importeren van bestanden) is er geen oplossing via npm, dus daar is een andere bron of ander pakket nodig. | Ja | |
| B5 | Geboortedatum van de worp in de dierenlijst (`src/components/AnimalList/index.jsx`) | Oude to-do. De app zoekt een veld dat nergens wordt gevuld, waardoor "dagen sinds geboorte" op 0 blijft. | Ja | |
| B6 | Grote updates app: `jspdf`, `i18next`, `react-scripts` | Er zijn veiligheidsmeldingen. Die van `react-scripts` gaan vooral over het bouwen, niet over de website zelf. | Later | |
| B7 | Toestemming voor alle foto's in de Android-app (`READ_MEDIA_IMAGES`) | In de code is geen gebruik gevonden. Google Play is hier streng op. Moet op een telefoon worden getest. | Ja, samen met A6 | |
| B8 | Capacitor-bouwtool van versie 7 naar 8 | Werkt nu wel. Vraagt mogelijk een nieuwere Node-versie. | Later | |
| B9 | Drie onzekere kleurnamen | Gerbil `a/a chm/chh e/e g/g`: Black Eyed White (NGS) of Light Colorpoint Silver Nutmeg (AGS). Gerbil `d/d`: "Dilute" plus de kleur, behalve Blue. Mastomys `b/b r/r`: Cinnamon Ruby Eye Dilution. | Later. Jij zoekt dit uit. | |

## C. Opruimen

| Nr | Wat | Uitleg | Advies | Besluit |
|---|---|---|---|---|
| C1 | 14 lege beheerfuncties in de backend (`routes/admin.js`) | Oude to-do's: rapporten goedkeuren, bericht versturen, instellingen, API-sleutels, sjablonen, moderatorchat en meer. Ze doen niets, maar melden soms wel dat het gelukt is. De app gebruikt ze niet. | Verwijderen | |
| C2 | Leeg blok "directe meldingen" (`src/app.jsx`) | Oude to-do. Doet niets; meldingen worden al elke minuut opgehaald. | Verwijderen | |
| C3 | Ongebruikte bestanden in de backend | `remove_survey.js`, `tmp-f.js`, `resync-error.txt`, `resync-output.txt`, `utils/test_lifeStage.js`, `routes/species.js`, `routes/upload.js`, `scripts/seed/cleanup-orphan-litters.js` | Verwijderen | |
| C4 | Verouderde genetica-documenten (`docs/genetics`) | Bij Roborovski en Chinese dwerghamster staat "nog niet ingebouwd", terwijl dat wel zo is. Bij Ball Python staan oude vragen. | Bijwerken | |

## D. De beta afsluiten (als A klaar is, en alles in B en C met "ja")

| Nr | Wat |
|---|---|
| D1 | Het label "BETA" op het logo verwijderen. |
| D2 | Beta-vermeldingen en de beta-enquête uit de app en het beheerpaneel verwijderen. |
| D3 | De aanmelding voor de Android-beta uit de backend verwijderen. Eerst besluiten of de verzamelde e-mailadressen ook weg mogen. |

## E. Wensen voor na de beta

Klein, middel en groot geven aan hoeveel werk het is.

| Nr | Omvang | Wens | Besluit |
|---|---|---|---|
| E1 | Middel | Gezondheidsoverzicht van een dier delen met een dierenarts (alleen lezen) | |
| E2 | Middel | Gids met gezondheidsklachten en algemene verzorgingstips, met duidelijke verwijzing naar de dierenarts | |
| E3 | Middel | Showkalender met inschrijvingen, plaatsingen, titels en voorbereidingslijsten | |
| E4 | Middel | Foto's in berichten en per bericht zien of het gelezen is | |
| E5 | Middel | Instelbare e-mailoverzichten, herinneringen uitstellen en opnieuw waarschuwen bij dringende verzorging | |
| E6 | Middel | Kanbanbord voor geplande koppelingen en een aparte kalender met verwachte geboortedata | |
| E7 | Groot | Mogelijke koppels rangschikken op gewenste eigenschappen en maximale inteelt (COI) | |
| E8 | Groot | COI-rapport over meerdere generaties, met verlies van voorouders en aandeel van stamdieren | |
| E9 | Groot | Proefworpen: koppelingen uitproberen zonder echte registratie | |
| E10 | Groot | Gedeeld eigendom van fokdieren, verdeling van kosten en beschikbaarheid voor boekingen | |
| E11 | Groot | Overzicht van genetische diversiteit per soort en foklijn | |
| E12 | Groot | Begeleide import uit ZooEasy en Kintraks, met kolommen koppelen en voorbeeld | |
| E13 | Groot | Dubbele dieren naast elkaar bekijken en veilig samenvoegen | |
| E14 | Groot | Meer offline werken, met hulp bij tegenstrijdige wijzigingen | |
| E15 | Groot | Openbare API, webhooks en een widget met beschikbare dieren | |
| E16 | Groot | Sensoren voor temperatuur, vochtigheid of licht in verblijven, met waarschuwingen en geschiedenis | |
| E17 | Groot | Fokcontracten maken en akkoord vastleggen bij een overdracht | |
| E18 | Groot | iOS-app met zoveel mogelijk dezelfde functies (kost $99 per jaar bij Apple; de website is al als app te installeren) | |
