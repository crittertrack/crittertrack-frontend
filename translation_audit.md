I've completed a comprehensive audit of the codebase. Here's my mapping of all hardcoded English strings that still need i18n treatment.

## Audit Summary

| Metric | Count |
|--------|-------|
| Total component files (`src/components`) | 242 |
| Files already using `t()` / `<Trans>` | 215 |
| Files with **zero** translation calls | 27 |
| Files containing at least one hardcoded English string | 68 |
| i18n locales | `en.js`, `nl.js`, `fr.js` (in `src/i18n/locales/`) |

The i18n pattern used throughout: `const { t } = useTranslation();` → `t('category.key')`, or `<Trans i18nKey="...">` for JSX with variables.

---

## Hardcoded Strings by Feature Area

Below is the map of the 68 files, grouped by directory. Within each, I've noted the string **types** found (TEXT_NODE = visible text, PLACEHOLDER = input hints, ARIA_LABEL/TITLE_ATTR = accessibility tooltips).

### Animal Detail & Forms (highest user visibility)
- `AnimalDetail/AnimalModalV2.jsx` — 13 hardcoded (e.g. `"Stud {...} != 'Negotiable' ? ${currencySymbol(...)} : ''"`, `"Mark as Not Owned"`, `"Return to original breeder"`, `"Withdraw pending transfer"`, `"Transfer Animal"`, `"Add sibling"`, `"Share animal link"`, `"N/A"`)
- `AnimalDetail/BreedingTabContent.jsx` — 2 hardcoded (`"Total confirmations: {...}"`, `">�0� Confirmed:"`)
- `AnimalDetail/PedigreeTabContent.jsx` — 1 hardcoded (`formatDate(...)` text node)
- `AnimalDetail/RecordsTabContent.jsx` — 2 hardcoded (`"Score: {...}"`, `"Judge: {...}"`)
- `AnimalDetail/ViewAnimalModalV2.jsx` — 2 hardcoded (`"( {...} )"`, `"Content for the {activeTab} tab goes here."`)
- `AnimalDetail/utils.js` — 1 hardcoded (`"Born: {...}"`)
- `AnimalForm/AnimalFormModalV2.jsx` — 53 hardcoded (biggest single file; includes `"Merle"`, `"Red & Rosett"`, `"Your Animals ({...})"`, `"Global Animals ({...})"`, `"Edit Image ({...})"`, time-format options `"12h"`, `"24h"`, `"Stock: {...}"`, `"Notes: {...}"`, `"Date: {...}"`, `"Pregnancy History ({...})"`, `"via Grandsire"`, `"via Granddam"`, `"week"`, `"month"`, `"year"`, `"Pinned Events"`, `"+ Add Show Event"`, `"Customizing sections for: {...}"`, `": ({...})"`, and many remove-item buttons)
- `AnimalForm/BulkAnimalCreatePage.jsx` — 2 hardcoded (`"Created: {...}"`, `"Errors: {...}"`)
- `AnimalForm/index.jsx` — 3 hardcoded (`"!!cached && Date.now() - (cached.timestamp || 0)"`, `"� {variety}"`, `"&times;"`)
- `AnimalList/LiteAnimalRow.jsx` — 1 hardcoded (`"� {age}"`)
- `AnimalList/index.jsx` — 20 hardcoded (gender ternaries `"Female"/"Intersex"`, `"ID: {...}"`, `"� {nextLabel}"`, `": null}"`, sort options `"A-Z"`, `"Z-A"`, `"0 && selected.length"`)

### Litter Management
- `Litter/DetailsPage.jsx` — 2 hardcoded (`"= 0 && idx"`, `"/ {...}"`)
- `Litter/OverviewPage.jsx` — 1 hardcoded (`"COI"`)
- `Litter/OffspringTab.jsx` — 3 hardcoded (gender ternaries `"Female"/"Intersex"/"Mixed"`)
- `Litter/editor/sections/IdentityParentsSection.jsx` — 3 hardcoded (gender ternaries + `"� {formattedAnimalDisplayName(animal)}"`)
- `Litter/editor/sections/StatsSection.jsx` — 1 hardcoded (`"0 && (value || 0)"`)

### Other Components
- `AnalyticsTab.jsx` (admin) — 28 hardcoded (dashboard labels: `"Loading analytics..."`, `"Analytics Dashboard"`, `"Refresh data"`, `"New Users"`, `"New Animals"`, `"New Reports"`, `"Resolved Reports"`, `"Warnings"`, `"Suspensions"`, `"Bans"`, `"Lifed"`, `"Peak Times:"`, `"Profile Reports"`, `"Animal Reports"`, `"Message Reports"`, `"Overall"`, `"Moderator"`, `"Role"`, `"Total"`, `"Warnings"`, `"Suspensions"`, `"Bans"`, `"Resolved:"`, `"Average:"`, `"Min:"`, `"Max:"`, `"Resolved:"`)
- `AnimalManagementPanel.jsx` (admin) — 44 hardcoded (search/filter/table labels: `"Animal Management"`, `"Search and manage animal records"`, `"Search by ID, name..."`, `"Search"`, `"All Species"`, `"All Visibility"`, `"Public Only"`, `"Private Only"`, `"All Reports Status"`, `"Has Pending Reports"`, `"No Reports"`, `"Search owners..."`, `"Name"`, `"Species"`, `"Owner"`, `"Status"`, `"Public"`, `"Reports"`, `"Created"`, `"Actions"`, `"Loading..."`, `"No animals found"`, `"Public"`, `"Private"`, `"View Details"`, `"Edit"`, `"Hide from Public"`, `"Reason for Hiding *"`, `"Why is this animal being hidden from public view?..."`, `"Confirm Changes: {...}"`, `"No field changes were made..."`, `"Owner"`, `"Current Owner"`, `"Undo"`, `"Search users to reassign owner (leave blank to keep current owner)..."`, `"Reason for Change *"`, `"Why are these changes being made?..."`, `"Confirm Deletion"`, `"permanently delete"`, `"Reason for Deletion *"`, `"Why is this animal being deleted?..."`)
- `BackupManagementTab.jsx` (admin) — 40 hardcoded (backup labels: `"Loading backup information..."`, `"Backup Management"`, `"Create, manage, and restore database backups"`, `"Total Backups"`, `"Last Auto Backup"`, `"Current Animals"`, `"Current Users"`, `"Automatic Backup Schedule"`, `"Storage:"`, `"Schedule:"`, `"Daily at 3:00 AM UTC"`, `"Status:"`, `"Last Run:"`, `"Saved Backups:"`, `"Timezone:"`, `"Current Database"`, `"Create New Backup"`, `"Description (optional)"`, `"e.g., Before major update, Weekly backup..."`, `"This backup will include:"`, `"Users ({...})"`, etc.)
- `EnhancedAdminPanel.jsx` — 19 hardcoded (`"Admin Panel Error"`, `"An error occurred:"`, `"Password Verified"`, `"✓ Password verified successfully"`, `"Request your verification code to continue accessing the moderation panel."`, `"Admin Authentication"`, `"Enter admin password to access admin panel:"`, `"Admin password"`, `"CritterTrack Moderation Panel"`, `"Role: {...}"`, `"Sign Out"`, `"Close"`, `"Dashboard"`, `"Moderation"`, `"Admin"`, `"Configuration"`, `"Dashboard Overview"`, `"System Health"`, `"Last Backup"`)
- `EnclosureModal.jsx` — 5 hardcoded (`"12h"`, `"24h"`, `"x"`, `"x"`, `"{task.notes}"`)
- `FamilyTree/FamilyTreeView.jsx` — 2 hardcoded (`"0 && guard"`, `"0 && batch.length"`)
- `GeneticsCalculator.jsx` — 6 hardcoded (genetics logic text: `"h && h.locus && !parent1[...]"`, `"as a reference"`, `"(ignored  confirmed above)"` ×2, `"No {selectionForParent === 'parent1' ? 'male' : 'female'} {selectedSpecies} found in your collection."`)
- `GooglePlayButton.jsx` — 1 hardcoded (`"Get it on Google Play"`)
- `InstallPWA.jsx` — 1 hardcoded (`"Close"`)
- `LatestNewsCard.jsx` — 1 hardcoded (`"Close"`)
- `Marketplace.jsx` — 2 hardcoded (`"= 1 && newPage"`, `"Page {pagination.page} of {pagination.totalPages}"`)
- `Modals/TransferAnimalModal.jsx` — 3 hardcoded (`"Transferring {...} animal(s):"`, `"0.00"`, `"� Transfer Ownership"`)
- `Notifications/Banners.jsx` — 1 hardcoded (`"Total votes: {getTotalVotes()}"`)
- `Notifications/NotificationBar.jsx` — 2 hardcoded (`": notification.reorderThreshold != null && Number(s.currentStock)"`, `"Warning #{index + 1}"`)
- `Notifications/NotificationPanel.jsx` — 1 hardcoded (`": notification.type === 'mating_reminder' ?"`)
- `Notifications/NotificationsHub.jsx` — 5 hardcoded (`"Reminders & News"`, `"�% {broadcast.pollOptions[0].text}"` ×3, etc.)
- `Profile/ProfileEditForm.jsx` — 54 hardcoded (custom fields: `"Enter ${label.toLowerCase()}\u2026"`, `"No custom fields yet. Click &ldquo;Add Field&rdquo; to create one."`, `"Define up to 10 personal breeding lines. These are private and only visible to you. Assign them to animals in the animal&apos;s detail view under the Identification tab."`, `"Line {idx + 1} name"`, `"&#x2713; Saved to your account!"`, `"All species ({...})"`, `"Verified recovery email: {...}"`, `": {n} written{...} skipped"`, `"[{e.section}] {e.id}: {e.error}"`, `"0 && possible > 0 &&"`, `"&#x1AAA; Mapped to"`, `"&middot; {zManualMappings[a.zRegNum].name}"`, `"&middot; String(r.birthDate).slice(0,10)"`, `"&middot; {r.gender}"`, `"&middot; {r.breederName}"`, `"&ldquo;{conflict.existingName}&rdquo;"`, `"&middot; {conflict.existingBirthDate}"`, `"Litters &mdash; {zPreview.litters.total} total"`, `"Breeding Records &mdash; {zPreview.litters.total} total"`, `"setKtkLitterMappingSearch({...})"`, `"&middot; String(r.birthDate).slice(0,10)"`, `"&middot; {r.gender}"`, `"&middot; {r.breederName}"`, `"[{e.section}] {e.id}: {e.error}"`, `"0 && possibleConflictCount > 0 &&"`, `"0 ? sbFavoriteSpecies : DEFAULT_SPECIES_OPTIONS).map(s =>"` ×2, `"&ldquo;{conflict.existingName}&rdquo;"`, `"&middot; {conflict.existingBirthDate}"`, `"&#x1AAA; Mapped to"`)
- `PublicPages.jsx` — 1 hardcoded (`"# {r._id.slice(-6).toUpperCase()}"`)
- `PublicProfile/PublicProfileView.jsx` — 7 hardcoded (`"( {ratingData.count} )"`, `"Member since {memberSince}"`, gender ternaries ×4, `"Sale placement type"`)
- `ReportPage.jsx` — 3 hardcoded (`"# {r._id.slice(-6).toUpperCase()}"`, `"Ref: {...}"`, `"e.g. A1B3F2"`)
- `ReservationsPage.jsx` — 5 hardcoded (`"0.00"` ×2, `": a.gender === 'Female' ?"` ×3)
- `SuppliesPage.jsx` — 5 hardcoded (`"item.reorderThreshold != null && item.currentStock"`, `"item.nextOrderDate && parseLocalDate(item.nextOrderDate)"`, `"0.00"` ×2, `"e.g. 5"`)
- `NewsTickerBanner.jsx` — (already partially translated; the Ko-fi link text uses `t()`)

### app.jsx (shell — outside components/)
- Line ~2401: `"Appreciating CritterTrack? Show your ongoing support by subscribing or donating here!"` (hardcoded; I just added `px-3` padding but it still needs a `t()` key)

---

## Categories of Strings Needing Translation

1. **Visible UI text** (TEXT_NODE) — button labels, section headers, status text, table headers, modal titles, empty states, confirmation messages.
2. **Input placeholders** (PLACEHOLDER) — hint text inside inputs (e.g. `"Search by ID, name..."`, `"e.g. CTU1, CTU2, CTU3"`, `"Password"`).
3. **Accessibility labels** (ARIA_LABEL / TITLE_ATTR) — tooltips and ARIA labels (e.g. `"Mark as Not Owned"`, `"Return to original breeder"`, `"Add sibling"`).
4. **Hardcoded English inside ternary/logic** — gender options (`"Female"/"Intersex"`), time formats (`"12h"/"24h"`), unit words (`"week"/"month"/"year"`), yes/no indicators.

---

## Recommended Next Steps

1. **Add missing keys to `src/i18n/locales/en.js`** following the existing category structure (e.g. `animalForm.*`, `enclosures.form.*`, `admin.*`, `common.*`), then mirror to `nl.js` and `fr.js`.
2. **Replace hardcoded strings** in the 68 files with `t('category.key')` or `<Trans>`.
3. **Pay special attention to `AnimalForm/AnimalFormModalV2.jsx`** (53 hardcoded strings) and `app.jsx` shell text, as these are the most user-visible.
4. **Run `npm run build`** after changes — note the build currently fails on pre-existing eslint errors in unrelated files (`PublicPages.jsx`, `AnimalFormModalV2.jsx`, etc.), none of which are caused by i18n work.

Would you like me to start translating a specific file or area (e.g. `AnimalForm/AnimalFormModalV2.jsx`, or the `app.jsx` support banner)?