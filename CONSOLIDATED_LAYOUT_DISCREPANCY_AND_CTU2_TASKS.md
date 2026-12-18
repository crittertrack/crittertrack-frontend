r# Layout Discrepancy & CTU2 Tasks — Consolidated Reference

---

## 1. Layout Discrepancy (Logged-In vs Incognito)

### Issue
Accessing morningstar animal detail routes shows different layouts:
- **Logged-in user** → CritterTrack header + main navigation (via `AppRoutes.jsx`)
- **Incognito/public user** → PublicPages layout: `CustomAppLogo` header, no main nav (via `PublicPages.jsx`)

### Affected Routes (AppRoutes.jsx ~line 803-805)
```jsx
<Route path="/morningstar/animal/male/:id_public"   element={<BreedingMaleDetail />}   />
<Route path="/morningstar/animal/female/:id_public" element={<BreedingFemaleDetail />} />
<Route path="/morningstar/animal/:id_public"        element={<GeneralAnimalDetail />} />
```

### Root Cause
| Layer | Authenticated | Unauthenticated |
|-------|---------------|-----------------|
| **App.jsx** | Renders `AppRoutes` inside crittertrack shell (header, menu, etc.) | Falls back to `PublicPages` or redirects |
| **PublicPages.jsx** | — | Own router: `PublicAnimalPage` at `/public/animal/:id_public` |

### What’s Already Done (Temperament & Behaviour Section)
| Task | Status |
|------|--------|
| Added `Brain` icon import | ✅ |
| Added `hasTemperamentInformation` derived check | ✅ |
| Replaced “Health ProfileSection” → “Temperament & behaviour” + icon | ✅ |
| Swapped 4 InfoCard contents (Health → Temperament/Handling/Activity/Confidence) | ✅ |
| Removed health-specific cards & notes | ✅ |
| Updated empty-state messages | ✅ |

**Files modified:**
- `src/components/pages/home/BreedingMaleDetail.jsx`
- `src/components/pages/home/BreedingFemaleDetail.jsx`
- `src/components/pages/home/GeneralAnimalDetail.jsx`

### Options to Resolve Layout Discrepancy
1. **Move routes to PublicPages** — Add morningstar routes + detail components to `PublicPages.jsx`.
2. **Unified shell** — Make `AppRoutes` render simplified layout when `!authToken`.
3. **Redirect** — Unauthenticated hits to `/morningstar/*` → `Navigate` to public equivalent.

### Quick Code References
- **Auth check**: `const authToken = localStorage.getItem('authToken');`
- **PublicAnimalPage fetch**: Try `/public/global/animals?id_public=...`, then `/animals/${animalId}` if private + has auth.

## 2. CTU2-Only Temperament Edit Page (Post-Layout-Fix)

> Depends on layout discrepancy being resolved first.

### Route
`/morningstar/temperament-edit/:id_public` (or `/ctu2/temperament-edit/:id_public`)

### Component: `TemperamentEditPage.jsx`
- Fetch animal by `id_public`
- Pre-fill form with 4 fields:
  1. `temperament`
  2. `handlingTolerance`
  3. `activityCycle`
  4. `boldnessLevel`
- Validate CTU2 auth (`userProfile?.role === 'CTU2'` or dedicated flag)
- Submit via existing `PATCH /animals/:id_public` (or new endpoint)

### UI Hook
- Add conditional **"Edit Temperament"** button on each detail page (`BreedingMaleDetail`, `BreedingFemaleDetail`, `GeneralAnimalDetail`)
- Visible only when `userProfile?.role === 'CTU2'` (or equivalent)

## 3. New Task: CTU2 Profile Dropdown Page — Project & Temperament Management

### Description
A page accessible **only to CTU2 users** via a dropdown item under the CritterTrack profile. Allows managing any animal’s project association, "about" text, and the four temperament dropdowns that appear on the morningstar detail pages.

### Features
| # | Capability |
|---|------------|
| 1 | **Select an animal** — search/pick by `id_public` or from owned animals |
| 2 | **Assign/unassign project** — toggle project association |
| 3 | **Write/edit "about"** — free-text notes/description field |
| 4 | **Assign/unassign 4 temperament dropdowns** — `temperament`, `handlingTolerance`, `activityCycle`, `boldnessLevel` |

### Implementation Notes
- Route suggestion: `/ctu2/manage-animal` or `/profile/ctu2-animal-management`
- CTU2 auth check: `userProfile?.role === 'CTU2'` (or dedicated token/flag)
- Reuse existing endpoints: `GET /animals/:id_public`, `PATCH /animals/:id_public`
- Changes propagate instantly to morningstar detail pages (same model fields)
- Add dropdown menu item in profile/navbar → visible only to CTU2 users

### Files Likely Involved
| File | Purpose |
|------|---------|
| `src/App.jsx` | Add CTU2 dropdown item in profile/navbar |
| `src/AppRoutes.jsx` | Add route for CTU2 management page |
| `src/components/pages/home/BreedingMaleDetail.jsx` | Already has temperament section — ensure data flows |
| `src/components/pages/home/BreedingFemaleDetail.jsx` | Same |
| `src/components/pages/home/GeneralAnimalDetail.jsx` | Same |
| **New** `src/components/pages/ctu2/CTUAnimalManagementPage.jsx` | Main management UI |

## 4. Priority Order

1. **Resolve layout discrepancy** — Must be done before any CTU2 pages
2. **Implement CTU2 temperament edit page** (`/morningstar/temperament-edit/:id_public`)
3. **Implement CTU2 profile dropdown management page** (`/ctu2/manage-animal`)
4. **Test both logged-in & incognito views** — Ensure consistent layout & data

## 5. Key Files to Investigate / Touch

| File | Why |
|------|-----|
| `src/AppRoutes.jsx` | Morningstar routes, add CTU2 routes |
| `src/App.jsx` | Routing shell, profile dropdown, auth branching |
| `src/PublicPages.jsx` | Public animal view logic, potential route home |
| `src/components/pages/home/BreedingMaleDetail.jsx` | Temperament section + future Edit button |
| `src/components/pages/home/BreedingFemaleDetail.jsx` | Same |
| `src/components/pages/home/GeneralAnimalDetail.jsx` | Same |
| New: `CTUAnimalManagementPage.jsx` | CTU2 project/temperament management |
| New: `TemperamentEditPage.jsx` | Per-animal temperament edit |

---

*Consolidated from `TODO_investigate_layout_discrepancy.md` + `REFERENCE_layout_discrepancy_and_next_steps.md`*