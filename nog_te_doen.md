# Nog te doen

Bijgewerkt: 30 december 2026. Dit is de enige lijst met open punten: fouten, oude to-do's en wensen voor de website, de app, de backend en de Android-app.

**Zo werkt het:** vul bij "Besluit" in: **ja** (doen vóór het einde van de beta), **later** of **niet**. Wat klaar is, gaat van de lijst.

## A. Moet vóór het einde van de beta

| Nr | Wat | Waarom | Wie | Besluit |
|---|---|---|---|---|
| A6 | Een nieuwe Android-versie maken en op een telefoon testen, ook een pushmelding in het Nederlands en het kiezen, maken en downloaden van een foto (de toestemming voor alle foto's is weggehaald). | De app op de telefoon bevat de verbeteringen anders niet. | Jij | |
| A9 | Na het deployen het contactformulier van Morningstar één keer echt versturen en kijken of de mail aankomt. | Er is alleen met nagemaakte mails getest. Kijk ook of "beantwoorden" naar het adres van de bezoeker gaat. |

## B. Beslissen: vóór het einde van de beta of later?

| Nr | Wat | Uitleg | Advies | Besluit |
|---|---|---|---|---|
| B4 | Resterende grote updates backend: `mongoose` 9, `firebase-admin` 14, `cheerio` | Er staan nog veiligheidsmeldingen open. Ze vragen een nieuwere Node-versie of er is nog geen passende versie. | Later | |
| B6 | Grote updates app: `jspdf`, `i18next`, `react-scripts` | Er zijn veiligheidsmeldingen. Die van `react-scripts` gaan vooral over het bouwen, niet over de website zelf. | Later | |
| B8 | Capacitor-bouwtool van versie 7 naar 8 | Werkt nu wel. Vraagt mogelijk een nieuwere Node-versie. | Later | |

## D. De beta afsluiten (pas als A en E klaar zijn, en alles in B met "ja")

| Nr | Wat |
|---|---|
| D1 | Het label "BETA" op het logo verwijderen. |
| D2 | Beta-vermeldingen en de beta-enquête uit de app en het beheerpaneel verwijderen. |
| D3 | De aanmelding voor de Android-beta uit de backend verwijderen. Eerst besluiten of de verzamelde e-mailadressen ook weg mogen. |

## E. Wensen, in te voeren vóór het einde van de beta

Klein, middel en groot geven aan hoeveel werk het is.

| Nr | Omvang | Wens | Besluit |
|---|---|---|---|
| E21 | Groot | Nieuwe talen: Spaans en Pools, één tegelijk (eerst overleggen). Duits en Italiaans zijn klaar (beheerpaneel blijft Engels), maar moeten nog gelezen worden door een Duitstalige en een Italiaanstalige fokker; de juridische teksten door iemand met juridische kennis. | ja |
| E23 | Klein | Gezondheid per foklijn is gebouwd. Nog doen, na het online zetten: samen met een eenmalig script de redenen invullen bij de oude dieren in het eigen archief. Eerst de aantallen laten zien, pas wijzigen na akkoord. | ja |
| E24 | Middel | Marktplaats: zoekopdracht bewaren en een melding krijgen bij een passend dier. | ja |
| E26 | Middel | Verblijfmodus: QR-code op een verblijf scannen en meteen voeren, schoonmaken of wegen afvinken. | ja |
| E27 | Middel | Oppasmodus: tijdelijke link voor de oppas met alleen de taken van die dagen, zonder toegang tot het account. | ja |
| E28 | Klein | CritterTrack-kalender tonen in Google Agenda of Apple Agenda. | ja |
