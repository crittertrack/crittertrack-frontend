# Gevonden bugs en fouten

Bijgewerkt: 30 december 2026. Dit zijn de punten die nog open staan, met de reden.

Ernst: **hoog** = gebruiker merkt een fout of er kan data verkeerd gaan, **middel** = zichtbaar maar niet ernstig, **laag** = opruimwerk of detail.

## 1. Fouten in de werking

| Nr | Ernst | Plek | Wat er misgaat | Waarom niet opgelost | Wat nodig is |
|---|---|---|---|---|---|
| 1.1 | Laag | `src/components/GeneticCodeBuilder.jsx`, `src/utils/expectedOffspring.js` | Gerbil en Mastomys werken in de calculator, maar in het dierformulier is er geen keuzescherm voor hun genen (je typt de code zelf) en bij worpen is er geen voorspelling van de jongen. | Is een uitbreiding, geen fout. | Besluit of je dit wilt laten bouwen. |
| 1.3 | Middel | `src/components/pages/home/IntroducingMice.jsx` (regel 111 en 123) | Bij stap 6 en 7 ontbreken de foto's: `introducing-mice-step-5.jpg` en `introducing-mice-aftercare.jpg` bestaan niet. | Ik heb de foto's niet. | Foto's in `public/images` zetten met precies deze namen. |
| 1.13 | Hoog | Database, worpen | Worpen die tussen 24 november 2026 en de volgende update zijn bewerkt, kunnen gegevens kwijt zijn: tags, fokdoelen, complicaties, geboorteresultaat, hulp nodig, geboortenotities, speenresultaat en speennotities. De fout zelf is opgelost. | Daarvoor zijn een back-up en toegang tot de database nodig. Tot de backend-update online staat, blijven alleen de laatste 10 back-ups bewaard. In de opslag (R2) kunnen nog oudere bestanden staan die niet meer in de lijst van het beheerpaneel voorkomen. | Besluit of je de gegevens wilt terughalen. |

## 2. Teksten die van de server komen of daar worden opgeslagen

| Nr | Ernst | Plek | Wat er misgaat | Waarom niet opgelost | Wat nodig is |
|---|---|---|---|---|---|
| 2.3 | Laag | `ModOversightPanel.jsx`, `UserManagementPanel.jsx`, `SystemSettingsTab.jsx`, `BackupManagementTab.jsx` | Onderwerpen van moderatieberichten, redenen bij het opheffen van een straf, de standaardtekst voor onderhoud en "Manual backup" blijven Engels. | Ze worden opgeslagen of verstuurd. De taal van de beheerder is niet altijd die van de ontvanger. | Besluit over de taal, daarna aanpassen in de backend. |
| 2.4 | Laag | Quarantaine: reden | Vrij ingevulde tekst wordt niet vertaald. | Is tekst van de gebruiker zelf. | Niets, alleen ter informatie. |

## 3. Inhoud die jij moet bevestigen

| Nr | Ernst | Plek | Wat er misgaat | Waarom niet opgelost | Wat nodig is |
|---|---|---|---|---|---|
| 3.4 | Laag | `src/i18n/locales/nl.js`, soortnamen | Bumble Bee, Cameroon Red Baboon en Rear-Horned Baboon (vogelspinnen) staan nog in het Engels. | Ik ken geen zekere Nederlandse namen. | Namen doorgeven, of zo laten. |
| 3.6 | Middel | `src/data/gerbilPhenotypeRules.js`, `src/data/mastomysPhenotypeRules.js` | Drie kleurnamen zijn onzeker. Gerbil `a/a chm/chh e/e g/g` heet nu Black Eyed White (NGS), maar de AGS zegt Light Colorpoint Silver Nutmeg. Gerbil `d/d` heet "Dilute" plus de kleur, behalve Blue. Mastomys `b/b r/r` heet Cinnamon Ruby Eye Dilution. | De bronnen spreken elkaar tegen, of er is geen officiële naam. | Namen bevestigen of de juiste doorgeven. |
