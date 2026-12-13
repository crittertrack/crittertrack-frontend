# CritterTrack — Prioritized Development To-Do

This plan lists open work in priority order, followed by recently completed work. Effort estimates are relative: **Small** is a focused change, **Medium** spans several components or needs careful integration, and **Large** involves substantial design, infrastructure, or cross-platform work.

## Recommended Order

### 1. Deliver focused, smaller improvements

These are relatively contained and can follow the active litter work.

### 2. Improve everyday animal, finance, and care workflows

Prioritize these next for direct, recurring value to animal owners and breeders.

3. **Medium** — Share read-only animal health summaries with veterinarians.
4. **Medium** — Add a health symptom guide with general care guidance and clear veterinary-care disclaimers.
5. **Medium** — Add animal-show calendars, entries, placements, titles, and show-preparation checklists.
6. **Medium** — Add photo attachments and per-message read status.
7. **Medium** — Add configurable email digests, reminder snooze, and escalation for unacknowledged urgent care alerts.

### 3. Expand breeding, genetics, and data tools

These features need more domain decisions and broader testing; tackle them after core workflows are stable.

8. **Medium** — Add a kanban board for planned pairings and a dedicated due-date calendar view.
9. **Large** — Add a multi-locus pairing scorer that ranks candidate pairs against target traits and COI limits.
10. **Large** — Add a multi-generation COI report with ancestral loss and founder-representation measures.
11. **Large** — Add a virtual litter sandbox for hypothetical pairings without creating registry records.
12. **Large** — Add shared breeding ownership, fee splits, and booking availability.
13. **Large** — Add a genetic-diversity dashboard for species and breeding lines.
14. **Large** — Add guided ZooEasy and Kintraks imports with column mapping and preview.
15. **Large** — Add side-by-side duplicate review and safe record merging that preserves relationships.

### 4. Take on larger platform investments last

These require substantial infrastructure, ongoing maintenance, or platform-wide changes.

16. **Large** — Expand offline-first workflows with conflict-resolution tools.
17. **Large** — Add a public API, webhooks, and an embeddable available-animals widget.
18. **Large** — Integrate optional enclosure temperature, humidity, or light sensors with alerts and history.
19. **Large** — Add breeding contract generation and acceptance records tied to transfers.
20. **Large** — Add an iOS app with feature parity where supported.

## Recently Completed

- **Medium** — Add admin-curated per-species care-checklist templates (copied into an animal's care tasks from the animal form, skipping tasks it already has) and medication dose reminders at exact dose times with snooze (up to 3 times), escalation (reminder, nudge, final alert, then recorded as Missed) and a dose history on the animal Health tab. Escalation never overrides push preferences (the Health category toggle silences it) and the final-alert email is opt-in and off by default. The daily digest no longer lists medications that have dose reminders.
- **Medium** — Add a Budget Year-end view: pick a year to see earned, spent, net and average sale, a month-by-month table, and spending by category. Supplies used are excluded because buying them is already counted as spending.
- **Medium** — Add Budget receipts and attachments: per-user sequential receipt numbers, generated PDF receipts, uploading photos or PDFs of paper receipts to private storage, and opening or removing files from a saved transaction.
- **Medium** — Generate PDF invoices from a Budget transaction or straight from a reservation. Invoices show the deposit (as part of the price), later payments, balance due, and a Paid / Partially paid / Unpaid status. Invoices from Reservations are downloads only; the sale reaches the Budget when the reservation is finalized.
- **Medium** — Add a litter Finances tab: an actions toolbar (use supplies, add expense, currency, link to Reservations), stat cards (spent, earned, cost recouped, cost per offspring born), an Offspring table with prefix/suffix names and paid/due deposit and full-price badges, and a Care & supplies section (name, quantity in the most readable unit, cost) where supply usage and named litter expenses can be removed. Offspring status follows the animal's own status, and earned revenue counts a paid full price or else a paid deposit, never both. Per-animal finance cards and usage tracking were deliberately dropped; the animal Sale Information card remains.
- **Medium** — Show six Reservations stats (unassigned, assigned, deposits paid/due, payments paid/due) in place of the payments-due banner, split per currency, and explain that sales only reach the Budget once finalized.
- **Small** — Keep the litter Next litter button visible while switching tabs, and open the next litter on the same tab.
- **Medium** — Let users switch between the offspring phenotype summary and a combined Punnett-square view of the same outcomes, supporting up to four loci.
- **Medium** — Generate printable animal and enclosure pet-sitter care sheets with feeding, routine, health, environment, cleaning, occupant, and emergency-contact information.
- **Medium** — Add downloadable animal and enclosure QR codes and printable identification labels; enclosure codes open the owner-only record after sign-in.
- **Small** — Add recent global-search suggestions with account-scoped history, replay, removal, and clear controls.
- **Small** — Add forgot-username recovery by sending the sign-in email to a separately verified recovery address.
- **Medium** — Prioritize a fast litter overview by deferring genetics, pedigree, offspring, and gallery code/data until their tabs are opened; show loading and retryable error states.
- **Medium** — Move the Animal List Reproduction tab from the legacy `formOnly` modal to the full-page litter editor.
- **Medium** — Add litter-gallery captions, capture dates, cover-image selection, and optional offspring association while keeping existing images compatible.
- **Medium** — Make litter and offspring forms use species-aware labels and visibility while keeping stored fields and API payloads unchanged; cover appearance fields such as rat earset and reptile morph/scalation.
- **Medium** — Use species-appropriate egg-laying reproduction labels for pairing, laying/hatching, non-viable eggs, and fledging/independence, hiding irrelevant weaning-date controls.
- **Medium** — Persist and display litter expected outcomes, genetic notes, keeper and placement plans, objective notes, and objective evaluations.
- **Large** — Retire the monolithic `LitterManagement` implementation after migrating and verifying its remaining workflows.
- **Medium** — Implement optional nutrition UI on top of existing backend: supply form nutrition spec inputs (kcalPer100g, proteinPct, fatPct, fiberPct, moisturePct, itemWeightG, kcalPerItem) and read-only animal Care tab nutrition card fetching `/api/animals/:id/nutrition-summary?days=7`.
- **Medium** — Add contact categories/tags (communication log omitted).

