# Translation Keys Implementation Plan

## Overview
This plan addresses the audit found in `translation_audit.md` that identified 68 files with hardcoded English strings needing i18n treatment. The codebase has 3 locale files (`en.js`, `nl.js`, `fr.js`) in `src/i18n/locales/` and 215 files already using `t()` / `<Trans>`.

## Current State

| Metric | Count |
|--------|-------|
| Total component files (`src/components`) | 242 |
| Files already using `t()` / `<Trans>` | 215 |
| Files with **zero** translation calls | 27 |
| Files containing at least one hardcoded English string | 68 |
| i18n locales | `en.js`, `nl.js`, `fr.js` (in `src/i18n/locales/`) |
## Implementation Phases

### Phase 1: Foundation — Add Missing Keys to Locale Files

#### 1.1 Audit the Existing Locale Structure
- Review `src/i18n/locales/en.js` (6672+ lines, categorized by surface)
- Verify `src/i18n/locales/nl.js` and `src/i18n/locales/fr.js` have matching structure
- Identify categories needing new keys based on the audit categories

#### 1.2 Add Missing Categories to `en.js`
Based on the audit, add these new category sections:

**`animalForm.*`** - Animal form modal and related:
- `animalForm.merle` → 'Merle'
- `animalForm.redRosette` → 'Red & Rosette'
- `animalForm.yourAnimals` → 'Your Animals ({count})'
- `animalForm.globalAnimals` → 'Global Animals ({count})'
- `animalForm.editImage` → 'Edit Image'
- `animalForm.rotation` → 'Rotation'
- `animalForm.rotate90` → 'Rotate 90°'
- `animalForm.stock` → 'Stock'
- `animalForm.notes` → 'Notes'
- `animalForm.date` → 'Date'
- `animalForm.pregnancyHistory` → 'Pregnancy History'
- `animalForm.viaGrandsire` → 'via Grandsire'
- `animalForm.viaGranddam` → 'via Granddam'
- `animalForm.week` → 'week'
- `animalForm.month` → 'month'
- `animalForm.year` → 'year'
- `animalForm.pinnedEvents` → 'Pinned Events'
- `animalForm.addShowEvent` → '+ Add Show Event'
- `animalForm.customizingSections` → 'Customizing sections for: {species}'
- `animalForm.removeItem` → 'Remove'
- `animalForm.pinnedEventAdd` → '+ Add Pinned Event'

**`enclosures.form.*`** - Enclosure form:
- `enclosures.form.time12h` → '12h'
- `enclosures.form.time24h` → '24h'
- `enclosures.form.close` → 'Close'

**`admin.*`** - Administration panel:
- `admin.error` → 'An error occurred:'
- `admin.passwordVerified` → 'Password Verified'
- `admin.passwordSuccess` → '✓ Password verified successfully'
- `admin.verificationCode` → 'Request your verification code to continue accessing the moderation panel.'
- `admin.authTitle` → 'Admin Authentication'
- `admin.passwordField` → 'Enter admin password to access admin panel:'
- `admin.passwordLabel` → 'Admin password'
- `admin.panelTitle` → 'CritterTrack Moderation Panel'
- `admin.roleField` → 'Role: {role}'
- `admin.signOut` → 'Sign Out'
- `admin.close` → 'Close'
- `admin.dashboard` → 'Dashboard'
- `admin.moderation` → 'Moderation'
- `admin.adminLabel` → 'Admin'
- `admin.configuration` → 'Configuration'
- `admin.dashboardOverview` → 'Dashboard Overview'
- `admin.systemHealth` → 'System Health'
- `admin.lastBackup` → 'Last Backup'

**`common.*`** - Common UI elements:
- `common.copy` → 'Copy'
- `common.copied` → 'Copied!'
- `common.download` → 'Download'
- `common.print` → 'Print'
- `common.labelTitle` → '{title} - CritterTrack label'

**`controls.*`** - Controls and settings:
- `controls.changeTheme` → 'Change theme'
- `controls.themeLight` → 'Light'
- `controls.themeDark` → 'Dark'
- `controls.themeAuto` → 'Auto'
- `controls.language` → 'Language'
- `controls.pushNotifications` → 'Push Notifications'
- `controls.liteMode` → 'Lite Mode'

**`receipts.*`** - Receipt/categories:
Already partially present, verify completion.

**`nav.*`** - Navigation:
Already well-covered, check for any missing.
### Phase 2: String Replacement — Replace Hardcoded Strings in Components

#### 2.1 Priority Order (based on user visibility)

**Priority A - Highest Impact:**
1. `app.jsx` shell text - "Appreciating CritterTrack? Show your ongoing support by subscribing or donating here!"
2. `AnimalForm/AnimalFormModalV2.jsx` - 53 hardcoded strings (biggest single file)
3. `AnimalDetail/AnimalModalV2.jsx` - 13 hardcoded strings
4. `AnimalList/index.jsx` - 20 hardcoded strings (gender ternaries, sort options)
5. `AnimalManagementPanel.jsx` (admin) - 44 hardcoded strings

**Priority B - Medium Impact:**
6. `AnalyticsTab.jsx` (admin) - 28 hardcoded strings
7. `EnhancedAdminPanel.jsx` - 19 hardcoded strings
8. `Profile/ProfileEditForm.jsx` - 54 hardcoded strings (custom fields)
9. `BackupManagementTab.jsx` (admin) - 40 hardcoded strings

**Priority C - Lower Impact:**
10. All other files with hardcoded strings (see full list in audit)

#### 2.2 Replacement Patterns

**Pattern 1: Simple text replacement**
```jsx
// Before
<button>Close</button>

// After
<button><Trans i18nKey="common.close" /></button>

// Or with useTranslation
const { t } = useTranslation();
< button>{t('common.close')}</button>
```

**Pattern 2: With dynamic values (placeholder)**
```jsx
// Before
<Text>Your Animals ({animalCount})</Text>

// After
<Text>{t('animalForm.yourAnimals', { count: animalCount })}</Text>
```

### Phase 3: Code Modifications

#### 3.1 Import i18n in Affected Files
Add `useTranslation()` import or ensure it's already present:
```jsx
import { useTranslation } from 'react-i18next';
// Or
import i18n from '../../i18n';
const { t, i18n } = useTranslation();
```

#### 3.2 Replace Hardcoded Strings
For each file in the audit, replace hardcoded strings following the patterns above.

#### 3.3 Example: AnimalForm/AnimalFormModalV2.jsx (53 strings)
This is the highest priority. Example replacements:

```jsx
// Before (sample lines)
<label>Merle</label>
<label>Red & Rosette</label>
Your Animals ({count})
Global Animals ({count})
12h
24h
Stock: {stock}
Notes: {notes}
Date: {date}
Pregnancy History ({history})
via Grandsire
via Granddam
week
month
year
Pinned Events
+ Add Show Event
: ({customizing})
+ Add Show Event
: ({customizing})
```

```jsx
// After (sample lines)
<label>{t('animalForm.merle')}</label>
<label>{t('animalForm.redRosette')}</label>
{t('animalForm.yourAnimals', { count })}
{t('animalForm.globalAnimals', { count })}
{t('common.time12h')}
{t('common.time24h')}
{t('animalForm.stock', { stock })}  // or format inline
### Phase 4: Testing & Validation

#### 4.1 Build Verification
```bash
npm run build
```
- Confirm no i18n-related build errors
- The audit notes pre-existing eslint errors in unrelated files (`PublicPages.jsx`, `AnimalFormModalV2.jsx`, etc.), none of which are caused by i18n work

#### 4.2 Locale Consistency Check
Run the comparison script to verify all keys exist in all three locales:
```bash
node compare-locales-full.js
```
- Check for missing keys in nl.js or fr.js compared to en.js
- Check for extra keys in nl.js/fr.js not in en.js

#### 4.3 Language Switching Test
- Manually test switching between English, Dutch, and French
- Verify all UI text translates correctly
- Check that dynamic placeholders render properly

#### 4.4 Regression Testing
- Run existing test suite: `npm test`
- Pay special attention to i18n-related tests
- Specifically: `src/components/Litter/litterI18nSmoke.test.jsx` which tests Dutch locale

### Phase 5: Documentation

#### 5.1 Update Translation Keys Documentation
Document the new key categories and their usage patterns.

#### 5.2 Developer Guidelines
- Add convention for naming new translation keys
- Document the category structure (common, animalForm, enclosures, admin, etc.)
- Note which strings should NOT be translated (IDs, codes, technical terms)

#### 5.3 Translation Notes for nl and fr
- Note any culture-specific considerations
- Highlight strings that may need adaptation beyond simple translation
- Mark any HTML entities or special characters that must be preserved

## Key Category Structure

All translation keys follow this structure:
```
src/i18n/locales/en.js
  common:      { shared UI text }
  nav:         { navigation labels }
  animalList:  { animal list grid/ table }
  animalDetail: { animal detail pages }
  receipts:    { financial/receipt text }
  controls:    { settings and controls }
  enclosures:  { enclosure management }
  reservations:{ reservation/waitlist text }
  litter:      { litter management }
  legal:       { legal/administrative }
  uiLeftovers: { miscellaneous UI elements }
  careSheetDoc: { care sheet content }
  f:           { care sheet forms }
  qrCode:      { QR code modal }
  legal:       { legal home/dashboard }
```

## Success Criteria

- [ ] All 68 files with hardcoded strings have been updated to use translation keys
- [ ] All three locale files (en, nl, fr) have matching key sets
- [ ] Build passes without i18n-related errors
- [ ] Language switching works for all UI text
- [ ] Dynamic placeholders render correctly in all languages
- [ ] No visual regressions in any language
{t('animalForm.notes', { notes })}  // or format inline
{t('animalForm.date', { date })}  // or format inline
{t('animalForm.pregnancyHistory', { history })} 
{t('animalForm.viaGrandsire')}
{t('animalForm.viaGranddam')}
{t('animalForm.week')}
{t('animalForm.month')}
{t('animalForm.year')}
{t('animalForm.pinnedEvents')}
{t('animalForm.addShowEvent')}
{t(':customizing', { customizing })}  // or handle differently
{t('animalForm.addShowEvent')}
{t(':customizing', { customizing })}
```

#### 3.4 Example: Profile/ProfileEditForm.jsx (54 strings)
Custom fields need special handling - many are dynamically generated:
```jsx
// Before examples
"Enter ${label.toLowerCase()}..."
"No custom fields yet. Click &ldquo;Add Field&rdquo; to create one."
"Define up to 10 personal breeding lines..."
"Line {idx + 1} name"
"&#x2713; Saved to your account!"
"All species ({count})"
"Verified recovery email: {...}"
": {n} written{...} skipped"
"[{e.section}] {e.id}: {e.error}"
"0 && possible > 0 &&"
"&#x1AAA; Mapped to"
"&middot; {zManualMappings[a.zRegNum].name}"
"&middot; String(r.birthDate).slice(0,10)"
"&middot; {r.gender}"
"&ldquo;{conflict.existingName}&rdquo;"
"&middot; {conflict.existingBirthDate}"
"Litters &mdash; {zPreview.litters.total} total"
"Breeding Records &mdash; {zPreview.litters.total} total"
"setKtkLitterMappingSearch({...})"
"&middot; String(r.birthDate).slice(0,10)"
"&middot; {r.gender}"
"&middot; {r.breederName}"
"[{e.section}] {e.id}: {e.error}"
"0 && possibleConflictCount > 0 &&"
"0 ? sbFavoriteSpecies : DEFAULT_SPECIES_OPTIONS).map(s =>"
"&ldquo;{conflict.existingName}&rdquo;"
"&middot; {conflict.existingBirthDate}"
"&#x1AAA; Mapped to"
```

These many dynamic strings may need a hybrid approach - some can use `t()` with parameter interpolation, while truly dynamic ones may need to keep some inline text with only the user-facing labels translated.
**Pattern 3: Ternary/logic strings**
```jsx
// Before
<label>{gender === 'Male' ? 'Male' : gender === 'Intersex' ? 'Intersex' : 'Female'}</label>

// After
<label>
  {gender === 'Male' ? t('animalList.male') : gender === 'Intersex' ? t('animalList.intersex') : t('animalList.female')}
</label>
```

**Pattern 4: ARIA labels and title attributes**
```jsx
// Before
<button aria-label="Mark as Not Owned">...</button>

// After
<button aria-label={t('animalList.markNotOwned')}>...</button>
```

#### 2.3 Special Handling by Category

**Gender Options** (animalList):
- `animalList.male` → 'Male'
- `animalList.female` → 'Female'
- `animalList.intersex` → 'Intersex'
- `animalList.mixed` → 'Mixed'
- `animalList.unknown` → 'Unknown'

**Time Formats** (common/enclosures):
- `common.time12h` → '12h'
- `common.time24h` → '24h'

**Sort Options** (animalList):
- `animalList.sortAZ` → 'A-Z'
- `animalList.sortZA` → 'Z-A'

**Unit Words** (careSheetDoc, animalList):
- Already in `careSheetDoc.units.*` - verify coverage