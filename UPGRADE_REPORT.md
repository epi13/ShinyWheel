# ShinyWheel Complete Upgrade Report

## Starting point

The inspected source was `main` at `13a14fa1a03dc83ef9c0fb6676f9597bacf8b175`: one `index.html` containing CSS, UI, 499 inline records, direct localStorage reads, and `Math.random()`. Completion was an optional filter and the main result button silently toggled a completed target back into eligibility.

## New architecture

- React + strict TypeScript + Vite static application.
- Reducer-managed state with pure domain modules for eligibility, random, smart scoring, and transitions.
- Zod-validated, versioned persistence and human-readable import/export.
- Feature-level Hunt, Queue, Completed, Progress, and Settings surfaces.
- Vitest domain tests and Playwright desktop/touch workflows.
- GitHub Pages workflow with repository-subpath base configuration.

## Completed-target invariant

`eligibleTargets()` validates dataset records and applies selected Pokédex, huntability, favorites, and search filters before subtracting completed canonical IDs and temporary exclusions. Pure random, Smart Pick, repeated rerolls, and session generation accept only that returned pool. Empty states never relax this rule.

Completion immediately records an ISO timestamp, removes the target from the shuffled bag, temporary exclusions, current result, and queue, then persists through the state effect. No completion toggle exists on the result card. Restoration is only exposed in Completed Hunts and requires a modal confirmation.

The test suite covers both modes, 5,000 repeated selections per mode, sessions, filter changes, empty pools, reload, legacy migration, completing the current target, deliberate restore, and independent canonical form IDs.

## Randomization

Pure Random uses Fisher–Yates over canonical IDs, backed by `crypto.getRandomValues` with a `Math.random` compatibility fallback. The bag survives picks, reconciles against the current eligible map after any state/filter change, removes completed/skipped IDs immediately, prevents an immediate repeat where an alternative exists, and rebuilds only after exhaustion.

Smart Pick separates deterministic scoring from an injected controlled-random term. Deterministic factors currently include selection debt, recent-target penalties, favorites, regional variety, and a hard non-huntable penalty. Every selection increases capped debt for unpicked eligible candidates and resets the chosen target, preventing permanent starvation. The interface shows the strongest scoring explanations in plain language.

## Persistence and migration

The v2 schema stores completions and timestamps, favorites, queue, temporary exclusions, up to 200 history records, selection debt, shuffled bag, filters, theme/settings, mode, and current ID. Loading uses safe parsing, Zod validation, canonical-ID sanitization, duplicate removal, queue cleanup, and corruption fallback. The old `scarlet-shiny-caught` numeric array migrates to `species-<id>` completions.

Export includes schema/export timestamps and full relevant state. Import never evaluates content. Merge preserves existing completions; replace is confirmation-gated. Unknown IDs are removed during sanitization.

## Data audit

The original array contained 499 unique National Pokédex IDs across 400 Paldea and 200 Kitakami slots, with overlap stored on shared records rather than duplicated. Those IDs, names, regional numbers, artwork references, and existing special-only notes were extracted into typed local data. Canonical IDs are stable `species-<national-id>` strings; the schema supports independently huntable form IDs and tests prove those identities remain distinct.

The prototype did not contain consistently sourced type, location, method, biome, density, visibility, or difficulty fields. They remain unknown instead of being invented. Some forms are still species-level records. Blueberry/Indigo Disk was not added because mixing an incomplete third Pokédex would weaken data confidence. Artwork uses PokeAPI's sprite repository with loading behavior and a non-breaking fallback.

## Visual and UX changes

The design uses an original field-guide concept: contour-map texture, oversized target art in an irregular luminous halo, editorial Fraunces display type, DM Sans UI type, scarlet/violet themes, light/dark surfaces, and focused controls. Desktop uses a persistent rail and preference pane; tablet opens filters as a drawer; mobile uses safe-area-aware bottom navigation and compact mode controls.

Dedicated empty, completion, artwork-failure, queue, data, and progress states replace generic browser UI. Touch controls meet a 42–48px baseline. The selected target remains the primary visual focus.

## Accessibility

Semantic landmarks, visible focus, skip link, labeled icon buttons, keyboard-operable controls, progressbar semantics plus text equivalents, live announcements, reduced-motion preference/setting, Escape handling, modal focus entry/restoration, and non-color status copy are implemented. Dialog replacement confirmation uses an intentional native confirmation as a second destructive guard.

## Performance

All 499 core records are bundled; selection is synchronous and remote-independent. O(1) sets/maps back repeated membership checks. Secondary artwork is lazy-loaded. Production output measured approximately 390 KB JavaScript / 103 KB gzip and 18 KB CSS / 5 KB gzip. No backend or account dependency was added.

## Automated and visual QA

Passing commands:

- `npm run format:check`
- `npm run lint`
- `npm run typecheck`
- `npm run test` — 14 tests
- `npm run build`
- `npm run test:e2e` — desktop Chromium and 390×844 touch emulation
- `npx playwright test e2e/visual.spec.ts --project=chromium`

Reviewed captures cover 1440×1000, 1024×900, 768×1024, 390×844, and 320×700, plus Scarlet/dark, Violet/light, Hunt, Completed, Progress, Settings, Filters, empty pool, and artwork failure. They are stored in `public/screenshots/` for documentation.

## Known limitations and next steps

- Complete Blueberry/Indigo Disk data and fine-grained independently huntable alternate forms require a separately sourced, cited dataset pass.
- Smart scoring intentionally omits location/method/type/difficulty factors until those fields are verified.
- LocalStorage is robust for this payload but does not sync between browsers or devices.
- Remote artwork quality and availability are outside the app's control; the core remains usable through the fallback.
- A future dataset version could add per-field source URLs and confidence, verified outbreak/isolation metadata, and import summaries that enumerate ignored unknown IDs in the UI.
