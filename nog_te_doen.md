# Nog te doen

Bijgewerkt: 30 december 2026. Dit is de enige lijst met open punten: fouten, oude to-do's en wensen voor de website, de app, de backend en de Android-app.

**Zo werkt het:** vul bij "Besluit" in: **ja** (doen vóór het einde van de beta), **later** of **niet**. Wat klaar is, gaat van de lijst.

## A. Moet vóór het einde van de beta

| Nr | Wat | Waarom | Wie | Besluit |
|---|---|---|---|---|
| A6 | Een nieuwe Android-versie maken en op een telefoon testen, ook een pushmelding in het Nederlands en het kiezen, maken en downloaden van een foto (de toestemming voor alle foto's is weggehaald). | De app op de telefoon bevat de verbeteringen anders niet. | Jij | |
| A7 | Na het deployen van de backend controleren of de inteeltpercentages (COI) van nesten zijn bijgewerkt. | De backend doet dit vanzelf, één keer, ongeveer twee minuten na de start. In het logboek van Railway staat dan een regel die begint met `[Inbreeding] Stored values updated`. | Jij | |

## B. Beslissen: vóór het einde van de beta of later?

| Nr | Wat | Uitleg | Advies | Besluit |
|---|---|---|---|---|
| B4 | Resterende grote updates backend: `mongoose` 9, `firebase-admin` 14, `cheerio` | Er staan nog veiligheidsmeldingen open. Ze vragen een nieuwere Node-versie of er is nog geen passende versie. | Later | |
| B6 | Grote updates app: `jspdf`, `i18next`, `react-scripts` | Er zijn veiligheidsmeldingen. Die van `react-scripts` gaan vooral over het bouwen, niet over de website zelf. | Later | |
| B8 | Capacitor-bouwtool van versie 7 naar 8 | Werkt nu wel. Vraagt mogelijk een nieuwere Node-versie. | Later | |
| B9 | Drie onzekere kleurnamen | Gerbil `a/a chm/chh e/e g/g`: Black Eyed White (NGS) of Light Colorpoint Silver Nutmeg (AGS). Gerbil `d/d`: "Dilute" plus de kleur, behalve Blue. Mastomys `b/b r/r`: Cinnamon Ruby Eye Dilution. | Later. Jij zoekt dit uit. | |
| B10 | Foto's echt wissen bij het verwijderen van een account | Openbare foto's blijven nu in de opslag staan. Wie de directe link heeft, kan ze nog openen. Dat geldt ook voor de foto's van een los verwijderd dier. | Ja | |
| B11 | Verwijderde accounts in oude back-ups | Het privacybeleid belooft wissen binnen 30 dagen, maar de maandelijkse back-ups blijven bewaard. | Back-ups na een vaste tijd wissen en die tijd in het privacybeleid zetten | |
| B12 | De backend op de eigen computer gebruikt de echte database | Wie de backend lokaal start, start ook de automatische taken op de echte gegevens. Een aparte testdatabase voorkomt dat. | Ja | |

## D. De beta afsluiten (als A klaar is, en alles in B met "ja")

| Nr | Wat |
|---|---|
| D1 | Het label "BETA" op het logo verwijderen. |
| D2 | Beta-vermeldingen en de beta-enquête uit de app en het beheerpaneel verwijderen. |
| D3 | De aanmelding voor de Android-beta uit de backend verwijderen. Eerst besluiten of de verzamelde e-mailadressen ook weg mogen. |

## E. Wensen voor na de beta

Klein, middel en groot geven aan hoeveel werk het is.

| Nr | Omvang | Wens | Besluit |
|---|---|---|---|
| E1 | Middel | Gezondheidsoverzicht van een dier voor de dierenarts (alleen lezen) | ja |
| E2 | Middel | Gids met gezondheidsklachten en verzorgingstips in het Helpcentrum, met duidelijke verwijzing naar de dierenarts | ja, in het Helpcentrum |
| E4 | Middel | Foto's in berichten en per bericht zien of het gelezen is | |
| E5 | Middel | E-mailoverzichten instellen en ook gewone verzorgingstaken uitstellen (kan nu alleen bij medicijnen) | ja |
| E6 | Middel | Kanbanbord voor geplande koppelingen. De gewone kalender toont geplande en verwachte worpen al. | twijfel |
| E10 | Groot | Gedeeld eigendom van fokdieren, verdeling van kosten en beschikbaarheid. Nu is er alleen een tekstveld. | ja |
| E12 | Middel | Import verbeteren: kolommen zelf koppelen en andere CSV-bestanden inlezen. Voorbeeld en dubbelcontrole bestaan al voor ZooEasy, Kintraks en SimpleBreed. | ja |
| E13 | Middel | Dubbele dieren: ook op mobiel, per gegeven kiezen wat je houdt, nestgenoten niet meer als dubbel tonen. | ja |
| E14 | Groot | Offline ook nieuwe gegevens toevoegen, en hulp bij tegenstrijdige wijzigingen. Bekijken, wijzigen en verwijderen kan al. | ja |
| E17 | Groot | Fokcontracten maken en akkoord vastleggen bij een overdracht | ja |
