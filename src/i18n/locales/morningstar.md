Created `C:/Projects/crittertrack-frontend/home_pages_hardcoded_audit.md`.

It lists all 24 files under `src/components/pages/home/` (plus `MorningstarNotFound.jsx`), with a per-file count of hardcoded UI strings found, and detail lines (file:line with the string). Summary of counts:

| File | Findings |
|---|---:|
| AboutMe.jsx | 0 |
| AdoptionPolicies.jsx | 2 |
| AdoptionProcess.jsx | 0 |
| AvailableForReservation.jsx | 0 |
| BornLitters.jsx | 0 |
| BreedingFemaleDetail.jsx | 0 |
| BreedingFemales.jsx | 0 |
| BreedingLines.jsx | 0 |
| BreedingMaleDetail.jsx | 0 |
| BreedingMales.jsx | 0 |
| BreedingObjectives.jsx | 0 |
| CareGuidelines.jsx | 10 |
| Contact.jsx | 25 |
| Enquire.jsx | 1 |
| FAQ.jsx | 0 |
| GeneralAnimalDetail.jsx | 0 |
| HomePage.jsx | 0 |
| IntroducingMice.jsx | 87 |
| MatedLitters.jsx | 0 |
| MorningstarNotFound.jsx | 0 |
| PastLitters.jsx | 0 |
| PlannedLitters.jsx | 0 |
| ReadyForAdoption.jsx | 0 |
| SummaryGuide.jsx | 0 |

Notes:
- The heuristic scan only catches JSX text nodes (`>some text</...`), so strings inside `placeholder=`, `title=`, select option labels, or attribute literals are not listed.
- `IntroducingMice.jsx` has the most (87) — it's largely prose/article content.
- The temp scan script was removed; only the `.md` file remains.

Next step would be converting the flagged strings (Contact.jsx dropdowns, CareGuidelines labels/figures, AdoptionPolicies links, Enquire "(optional)", IntroducingMice content) to `t()` calls and adding keys to `en.js`.