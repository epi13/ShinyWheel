# Codex Delivery Report

## Recovery record

This recovery run began on 2026-07-19 as Linux user `epi13` in `/Projects/ShinyWheel`. Both `/Projects` and the repository were already owned by that non-root user. Git 2.55.0, Node 22.22.2, npm 10.9.7, and authenticated GitHub CLI 2.94.0 were available; pnpm, Yarn, and Bun were not installed or required.

The original local branch was `codex/shinywheel-complete-upgrade` at `11fb53857de911df729f59bef32385d3dbdc681d`. `origin/main` and local `main` were at `13a14fa1a03dc83ef9c0fb6676f9597bacf8b175`. The worktree was clean, no staged, unstaged, or untracked application work existed, no stashes existed, and the only worktree was this checkout. The existing upgrade commit was already pushed to `origin/codex/shinywheel-complete-upgrade` and had draft PR #1. Recovery continued on `codex/shinywheel-pages-recovery`; no unknown work was deleted or reset.

Before the earlier upgrade, `main` was a single 499-record `index.html` application with inline CSS, data, state, and logic. It used `Math.random()`, an optional “skip caught” checkbox, and a result button that toggled a caught target back into the pool. It had no package configuration, type checking, unit tests, browser tests, component architecture, or Actions deployment workflow. GitHub Pages served that legacy branch-root site successfully.

## Previous-run work retained

Commit `11fb538` replaced the prototype with a React, strict TypeScript, and Vite static application. It added a 499-target bundled Paldea/Kitakami dataset, reducer state, centralized eligibility, shuffled-bag randomization, Smart Pick scoring, versioned Zod persistence, legacy migration, import/export, feature views, responsive styling, Vitest, Playwright, documentation screenshots, and a Pages workflow. All of that useful work was retained.

At recovery start, the implementation passed formatting, ESLint, strict TypeScript, 14 unit tests, production build, and 6 executed Playwright tests (with 2 expected project-specific skips). The production bundle was approximately 390 KB JavaScript / 103 KB gzip and 18 KB CSS / 5 KB gzip. There were no npm audit vulnerabilities.

## Repairs and completion in this run

This run independently traced every selection caller, reran the full toolchain, verified the remote PR and Pages settings, generated a fresh product design concept, compared it with the rendered application, expanded screenshot coverage to the full required width matrix (1440, 1024, 768, 430, 390, 360, and 320 pixels), regenerated intentional documentation captures, and added this recovery/delivery record. The application architecture did not need replacement. Vite was retained because its output is fully static and correctly rooted at `/ShinyWheel/`.

WebAssembly was not introduced. The synchronous 499-record filtering and scoring workload is small, TypeScript is clearer and easier to test, and WASM would add no measured benefit.

## Final architecture

- React application shell and feature views for Hunt, Queue, Completed Hunts, Progress, and Settings.
- Strict TypeScript domain types and reducer-based state transitions.
- Static locally bundled target data; no runtime API, database, server, secrets, SSR, WebSockets, or filesystem access.
- One `eligibleTargets()` pipeline shared by both result engines.
- Separate pure shuffled-bag and Smart Pick modules with injectable randomness.
- Zod-validated persistence/import layer and schema migration.
- Vite static build in `dist`, Vitest unit tests, and Playwright browser/visual tests.
- One entry route with no client path router, so Pages refreshes do not require a 404 fallback.

## Product and visual result

The finished interface is a purpose-built shiny-hunt field guide with a midnight contour-map canvas, high-contrast editorial target names, oversized artwork and resilient fallback, Scarlet and Violet accents, light/dark modes, focused motion, and reduced-motion support. It includes Smart Pick and Pure Random, queue management, favorites, temporary skips, recent picks, Completed Hunts with deliberate restore, progress views, search/filter preferences, settings, JSON import/export, meaningful empty/failure states, desktop side navigation, tablet filter drawer, and touch-friendly mobile navigation.

Semantic landmarks, a skip link, visible keyboard focus, labeled icon controls, polite live announcements, accessible progress text, Escape/focus-managed dialogs, contrast-aware themes, and safe-area mobile spacing are included.

## Randomization and heuristic

Pure Random uses crypto-backed Fisher–Yates sampling without replacement, with a `Math.random()` compatibility fallback only when Web Crypto is unavailable. The bag is intersected with the current eligible map on every pick, rebuilt only when exhausted, removes completed/skipped IDs immediately, and avoids an immediate repeat when another target exists.

Smart Pick scores only the centralized eligible pool. Deterministic factors include fairness debt, recent-selection penalties, favorites, regional variety, and huntability; controlled randomness is injected separately. Fairness debt rises for unpicked eligible targets and resets for the selected one, reducing monopoly and starvation. The result shows plain-language “Why this pick?” factors. Data not verified in the bundled source—such as detailed methods, locations, visibility, and difficulty—is explicitly described as unknown rather than fabricated.

## Completed-Pokémon exclusion guarantee

Completion is a mandatory invariant, never an optional filter. `eligibleTargets()` applies dex, huntability, favorites, and search filters, then subtracts completed IDs and temporary exclusions before either selection engine receives data. Pure Random, Smart Pick, reroll, and session generation cannot re-add a completed target, and empty-pool behavior returns no target rather than weakening eligibility.

Completing a target immediately records an ISO timestamp, clears it from the current result, shuffled bag, queue, and temporary exclusions, and persists the new state. It remains excluded across reloads, browser restarts, filters, and mode changes. The result screen cannot toggle completion off. Restoration exists only in Completed Hunts and requires an explicit confirmation dialog. Tests run both modes and session generation 5,000 times, exercise bag rebuilds, filters, malformed/stored state, queue cleanup, fallback, and deliberate restoration.

## Data, persistence, and migration

The version-2 localStorage schema retains completions/timestamps, recent history, favorites, queue, temporary skips, bag, filters, mode, theme, preferences, and selection debt. Loading validates shape, removes unknown and duplicate IDs, clears completed IDs from the queue/bag/skips, truncates history safely, and recovers from malformed JSON. Legacy `scarlet-shiny-caught` numeric IDs migrate to canonical `species-<national-id>` IDs.

Exports are JSON with schema and export timestamps. Imports are parsed as data and validated without evaluation. Merge preserves current progress while adding incoming completion/favorite/queue/history data; replace is confirmation-gated. Unknown IDs are safely removed. Canonical IDs support independently huntable forms, although the present dataset remains species-level where the original source did not verify form granularity.

The 499 records cover 400 Paldea and 200 Kitakami slots with regional overlap represented on shared records, not duplicated candidates. Blueberry/Indigo Disk was intentionally not added because a complete verified dataset was not available in the recovered source.

## GitHub Pages

`vite.config.ts` uses `base: '/ShinyWheel/'`; generated JavaScript and CSS resolve under the repository subpath. The core dataset is bundled. Artwork is remotely enhanced but has a tested usable fallback. No localhost or server runtime is embedded in the built site.

`.github/workflows/pages.yml` triggers on `main` pushes and manual dispatch, installs Node 24 LTS with npm caching, runs `npm ci`, the complete validation command, Chromium browser tests, configures Pages, uploads `dist`, and deploys with the official Pages actions. Permissions are `contents: read`, `pages: write`, and `id-token: write`, with a `github-pages` environment and deployment concurrency. The repository Pages API was successfully changed from legacy branch publishing to `build_type: workflow` during this run. After the first successful deployment exposed a Node 20 action-runtime warning, the workflow was refreshed to the current official majors: checkout/setup-node v7, configure-pages v6, upload-pages-artifact v5, and deploy-pages v5. The repeat deployment passed without that warning.

## Validation and delivery evidence

Local validation commands:

- `npm ci` — 241 packages, 0 vulnerabilities.
- `npm run format:check` — passed.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm run test` — 14 passed, 0 failed.
- `npm run build` — passed; static `dist` produced.
- `npm run test:e2e` — 6 passed, 0 failed, 2 expected project-specific skips.

Browser testing used Playwright because the Browser plugin was not available. The exercised flow generated a target, completed it, repeatedly selected in both modes, reloaded persisted state, deliberately restored it from Completed Hunts, favorited and queued it, opened/closed a keyboard dialog, forced artwork failure, and used mobile navigation. Visual QA covers 1440×1000, 1024×900, 768×1024, 430×932, 390×844, 360×800, and 320×700 plus both themes, filters, Completed, Progress, Settings, empty eligibility, and artwork failure. Intentional evidence is under `public/screenshots/`.

## GitHub delivery

The previous run created commit `11fb538` and draft PR #1. This recovery run created `eecfe18` (“Complete recovery audit and responsive QA”) on `codex/shinywheel-pages-recovery`, pushed it, and opened ready PR #2 at `https://github.com/epi13/ShinyWheel/pull/2`. PR #1 was closed with a supersession note. PR #2 was mergeable with no configured pull-request checks and was squash-merged into `main` as `c6bd2d54c6ddb04f335cdb476a54bb95e7830c70`.

The first main deployment succeeded at `https://github.com/epi13/ShinyWheel/actions/runs/29717842862`. Its only annotation was the action-runtime deprecation warning described above. This run then created `cb5c4b7` (“Refresh GitHub Pages action runtimes”), pushed `codex/shinywheel-actions-refresh`, opened and merged PR #3 at `https://github.com/epi13/ShinyWheel/pull/3`, and updated `main` to `4536f185789ce460701c0bcadcb2c746b2ef0f7c`. The replacement deployment `https://github.com/epi13/ShinyWheel/actions/runs/29717965511` completed successfully, including all validation, browser tests, artifact upload, and deployment, with no annotations.

This final report update is delivered through a separate branch and pull request so repository protections and the documented PR workflow remain intact. Its merge commit becomes the final `main` commit.

## Live-site verification

The final site is `https://epi13.github.io/ShinyWheel/`. GitHub Pages reports `status: built`, HTTPS enforced, and `build_type: workflow`. The live HTML, hashed JavaScript, and hashed CSS each returned HTTP 200; the page title and meaningful application shell rendered, and asset URLs resolved beneath `/ShinyWheel/`.

A clean Playwright Chromium session on the live URL generated and completed Umbreon, made 15 Smart Pick selections and 15 Pure Random selections without returning it, reloaded persisted state and confirmed continued exclusion, found it in Completed Hunts, restored it through the confirmation dialog, and exercised the 390×844 mobile navigation/result screen. The persisted schema version was 2. There were zero page or console errors. Rapid rerolls cancelled superseded artwork requests as expected; this is browser request cancellation, not a 404 or application failure. Desktop and mobile live screenshots were inspected outside the repository and matched the deployed design.

## Remaining limitations

- Fine-grained alternate-form targets and Blueberry/Indigo Disk require a separately sourced, verified data pass.
- Smart Pick intentionally omits location, type, method, visibility, and difficulty factors until those facts are verified per target.
- Progress is local to one browser/profile; there is no cloud synchronization.
- High-resolution artwork depends on a public remote sprite host, but a tested local UI fallback keeps the core usable.
