# Nog te doen

Bijgewerkt: 30 december 2026. Dit is de enige lijst met open punten: fouten, oude to-do's en wensen voor de website, de app, de backend en de Android-app.

**Zo werkt het:** vul bij "Besluit" in: **ja** (doen vóór het einde van de beta), **later** of **niet**. Wat klaar is, gaat van de lijst.

## A. Moet vóór het einde van de beta

| Nr | Wat | Waarom | Wie | Besluit |
|---|---|---|---|---|
| A6 | Een nieuwe Android-versie maken en op een telefoon testen, ook een pushmelding in het Nederlands en het kiezen, maken en downloaden van een foto (de toestemming voor alle foto's is weggehaald). | De app op de telefoon bevat de verbeteringen anders niet. | Jij | |
| A7 | Na het deployen van de backend controleren of de inteeltpercentages (COI) van nesten zijn bijgewerkt. | De backend doet dit vanzelf, één keer, ongeveer twee minuten na de start. In het logboek van Railway staat dan een regel die begint met `[Inbreeding] Stored values updated`. | Jij | |
| A8 | Na het deployen van de backend controleren of foto's echt gewist worden: verwijder een testdier met foto en kijk na ongeveer 7 uur in het logboek van Railway. | Er hoort een regel te staan met `[IMAGE REMOVAL] removed=1` en `failed=0`. Staat er `check R2_IMAGE_BUCKET`, dan moet in Railway de variabele `R2_IMAGE_BUCKET` komen, met de naam van de opslag (bucket) waar de foto's in staan. | Jij | |

## B. Beslissen: vóór het einde van de beta of later?

| Nr | Wat | Uitleg | Advies | Besluit |
|---|---|---|---|---|
| B4 | Resterende grote updates backend: `mongoose` 9, `firebase-admin` 14, `cheerio` | Er staan nog veiligheidsmeldingen open. Ze vragen een nieuwere Node-versie of er is nog geen passende versie. | Later | |
| B6 | Grote updates app: `jspdf`, `i18next`, `react-scripts` | Er zijn veiligheidsmeldingen. Die van `react-scripts` gaan vooral over het bouwen, niet over de website zelf. | Later | |
| B8 | Capacitor-bouwtool van versie 7 naar 8 | Werkt nu wel. Vraagt mogelijk een nieuwere Node-versie. | Later | |
| B9 | Drie onzekere kleurnamen | Gerbil `a/a chm/chh e/e g/g`: Black Eyed White (NGS) of Light Colorpoint Silver Nutmeg (AGS). Gerbil `d/d`: "Dilute" plus de kleur, behalve Blue. Mastomys `b/b r/r`: Cinnamon Ruby Eye Dilution. | Later. Jij zoekt dit uit. | |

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
| E2 | Middel | Gids met gezondheidsklachten en verzorgingstips in het Helpcentrum, met duidelijke verwijzing naar de dierenarts | ja, in het Helpcentrum |
| E5 | Middel | E-mailoverzichten instellen en ook gewone verzorgingstaken uitstellen (kan nu alleen bij medicijnen) | ja |
| E10 | Groot | Gedeeld eigendom van fokdieren, verdeling van kosten en beschikbaarheid. Nu is er alleen een tekstveld. | ja |
| E12 | Middel | Import verbeteren: kolommen zelf koppelen en andere CSV-bestanden inlezen. Voorbeeld en dubbelcontrole bestaan al voor ZooEasy, Kintraks en SimpleBreed. | ja |
| E14 | Groot | Offline ook nieuwe gegevens toevoegen, en hulp bij tegenstrijdige wijzigingen. Bekijken, wijzigen en verwijderen kan al. | ja |
| E17 | Groot | Fokcontracten maken en akkoord vastleggen bij een overdracht | ja |
