# Task Breakdown: ORYN UI Production Readiness Audit Remediation

Plan overview: [tasks/plan.md](plan.md)  
Source audit: [reports/2026-12-20-production-audit/](../reports/2026-12-20-production-audit/README.md)  
Status legend: `[ ]` Pending · `[~]` In Progress · `[x]` Done

> **Scope rule:** Every task is sized **XS / S / M** (≤ 5 files). Do not bump versions or publish to npm until explicitly approved.

---

# Phase 1: Restore Release & Packaging Gates

## Task 1: Align top-level and conditional TypeScript declarations (`PKG-01`)

**Description:** Fix the mismatch between `package.json` top-level `types: "./dist/index.d.mts"`, `exports` pointing to `./dist/*.d.ts` / `./dist/*.d.cts`, and `tsup.config.ts` emitting `.d.ts` and `.d.cts`. Align all emitted ESM/CJS declaration extensions with `package.json` metadata so both legacy top-level `types` consumers and modern conditional `exports` consumers resolve valid declaration files.

**Acceptance criteria:**
- [x] `package.json#types` points to an emitted file that actually exists after `npm run build` (e.g., `./dist/index.d.ts`, or `.d.mts` consistently across every export if `tsup` emits `.d.mts`).
- [x] Every subpath export in `package.json#exports` resolves to an existing `.d.ts`/`.d.mts` (import) and `.d.cts` (require) file and retains the `"default"` fallback.
- [x] `npm run check:pkg` (`publint`) exits 0 with zero errors.

**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Package check passes: `npm run check:pkg`
- [x] Manual check: Confirm `ls dist/index.*` matches every path declared in `package.json` (`main`, `module`, `types`, `exports["."]`).

**Dependencies:** None

**Files likely touched:**
- `package.json`
- `tsup.config.ts`

**Estimated scope:** S (2 files)

---

## Task 2: Package manifest-driven CLI source payload with nonzero failure exits (`PKG-02`)

**Description:** Ensure the published `oryn` / `oryn-ui` CLI (`scripts/copy-component.cjs`) ships every source file it reads (components, primitives, hooks, `src/lib/utils.ts`, `src/lib/colors.ts`, `src/icons/index.tsx`), derives its component list count/paths cleanly from `src/component.manifest.ts` (currently prints "75" while 76 are registered), and exits with a nonzero code whenever a component source file or copy operation fails.

**Acceptance criteria:**
- [x] Running `npm pack` includes all source files (or generated payload) required to copy every registered component in `src/component.manifest.ts`, without bundling docs, tests, or scratch files.
- [x] Missing source files or failed copies cause `copy-component.cjs` to print a clear error and exit nonzero (instead of exiting 0).
- [x] `npx oryn-ui list` prints the accurate component count (76) matching `src/component.manifest.ts`.

**Verification:**
- [x] Build & manifest check pass: `npm run build && npm run check:manifest`
- [x] Pack check: Inspect `npm pack --dry-run` output to verify required CLI source files are present and no unintended files are included.
- [x] Manual check: Run extracted CLI with a nonexistent/missing source path to confirm nonzero exit code.

**Dependencies:** None

**Files likely touched:**
- `package.json`
- `scripts/copy-component.cjs`
- `scripts/verify-manifest.cjs`

**Estimated scope:** M (3 files)

---

## Task 3: Add packed CLI and dual TS resolution checks with unique scratch dirs (`PKG-01`, `PKG-02`, `ENG-02`)

**Description:** Update `scripts/test-integration.cjs` to stop reusing a fixed `/tmp/oryn-automated-integration-suite` path (use `fs.mkdtempSync` with cleanup on exit) and add automated assertions for: (a) extracted-tarball CLI execution (`list`, `add button --dry-run`, `add button`, `add dialog`, repeat install without `--overwrite`, and `--overwrite`), and (b) TypeScript typechecking of packed root and subpath imports under both `moduleResolution: "bundler"` and `moduleResolution: "nodenext"`.

**Acceptance criteria:**
- [x] `scripts/test-integration.cjs` creates a unique temp directory per run and removes it in a `finally` block (optionally preserved via env var for debugging).
- [x] Packed CLI checks run outside the repo working directory and verify `add button --dry-run` (writes no files), `add button` (creates files), `add dialog` (copies primitives/hooks/utils deps), and repeat install behavior.
- [x] Packed TypeScript checks compile imports from `oryn-ui`, `oryn-ui/button`, and `oryn-ui/dialog` under both `bundler` and `nodenext` resolution modes with zero errors.

**Verification:**
- [x] Integration suite passes: `npm run test:integration`
- [x] Package check passes: `npm run check:pkg`

**Dependencies:** Task 1, Task 2

**Files likely touched:**
- `scripts/test-integration.cjs`

**Estimated scope:** S (1 file)

---

## Checkpoint 1: After Tasks 1–3 (Tarball P0s green)
- [x] `npm run typecheck && npm run build && npm run check:pkg && npm run check:manifest && npm run test:integration` all pass with exit code 0.
- [x] Record tarball compressed/unpacked byte counts before proceeding (baseline for Task 23).
- [x] Review Open Questions #1–#4 before Phase 2. The implementation choices are recorded in `tasks/plan.md`.

---

## Task 4: Fix root ESLint `no-useless-assignment` errors in core, data, and forms (`ENG-01`)

**Description:** Resolve 7 of the 10 root ESLint errors (`no-useless-assignment`) reported in `src/components/core/button-group.tsx` (1), `src/components/data/chart.tsx` (2), `src/components/forms/color-picker.tsx` (3), and `src/components/forms/radio-group.tsx` (1) without altering intended runtime behavior.

**Acceptance criteria:**
- [x] Zero ESLint errors remain in the 4 targeted files.
- [x] Existing behavior of `ButtonGroup`, `Chart`, `ColorPicker`, and `RadioGroup` is preserved.

**Verification:**
- [x] Focused lint: `npx eslint src/components/core/button-group.tsx src/components/data/chart.tsx src/components/forms/color-picker.tsx src/components/forms/radio-group.tsx`
- [x] Tests & typecheck: `npm run typecheck && npm test`

**Dependencies:** None

**Files likely touched:**
- `src/components/core/button-group.tsx`
- `src/components/data/chart.tsx`
- `src/components/forms/color-picker.tsx`
- `src/components/forms/radio-group.tsx`

**Estimated scope:** M (4 files)

---

## Task 5: Fix root ESLint `no-useless-assignment` errors in layout and navigation (`ENG-01`)

**Description:** Resolve the remaining 3 root ESLint errors (`no-useless-assignment`) in `src/components/layout/resizable.tsx` (2) and `src/components/navigation/menubar.tsx` (1).

**Acceptance criteria:**
- [x] Zero ESLint errors remain across the entire root `src/` and `tests/` tree (`npm run lint` reports 0 errors).
- [x] Existing resize drag and menubar keyboard behavior remain intact.

**Verification:**
- [x] Focused lint: `npx eslint src/components/layout/resizable.tsx src/components/navigation/menubar.tsx`
- [x] Tests & typecheck: `npm run typecheck && npm test`

**Dependencies:** Task 4 (for 0 total repo errors check)

**Files likely touched:**
- `src/components/layout/resizable.tsx`
- `src/components/navigation/menubar.tsx`

**Estimated scope:** S (2 files)

---

## Task 6: Resolve unused prop drift and warnings in core components (`UI-04`, `ENG-01`)

**Description:** Address the 5 warnings in `src/components/core/` — specifically `slider.tsx` (2: unused `variant` and `showValue`), `select.tsx` (1: unused `position`), `checkbox.tsx` (1), and `switch.tsx` (1). Either implement documented observable behavior for `Slider` (`variant`, `showValue`) and `Select` (`position`) or formally deprecate them in types/docs per the unused public options decision.

**Acceptance criteria:**
- [x] Zero ESLint warnings remain in the 4 core files.
- [x] Every documented prop in `Slider` and `Select` either has observable behavior (verified by test) or is explicitly marked `@deprecated` and noted in `docs/src/lib/component-props.ts`.

**Verification:**
- [x] Focused lint: `npx eslint --max-warnings 0 src/components/core/slider.tsx src/components/core/select.tsx src/components/core/checkbox.tsx src/components/core/switch.tsx`
- [x] Core tests: `npx vitest run tests/smoke/core.test.tsx`

**Dependencies:** None

**Files likely touched:**
- `src/components/core/slider.tsx`
- `src/components/core/select.tsx`
- `src/components/core/checkbox.tsx`
- `src/components/core/switch.tsx`
- `docs/src/lib/component-props.ts`

**Estimated scope:** M (5 files)

---

## Task 7: Clean root ESLint warnings in forms components (`ENG-01`)

**Description:** Clear all 19 unused-variable/prop warnings across `accordion.tsx` (12), `breadcrumbs.tsx` (2), `calendar.tsx` (2), `input-otp.tsx` (2), and `tabs.tsx` (1). Preserve public component props with explicit handling or `_`-prefixed internal parameters only where intentional.

**Acceptance criteria:**
- [x] Zero ESLint warnings remain in all 5 forms component files.
- [x] Public TypeScript prop interfaces remain backwards-compatible.

**Verification:**
- [x] Focused lint: `npx eslint --max-warnings 0 src/components/forms/accordion.tsx src/components/forms/breadcrumbs.tsx src/components/forms/calendar.tsx src/components/forms/input-otp.tsx src/components/forms/tabs.tsx`
- [x] Forms tests: `npx vitest run tests/smoke/forms.test.tsx`

**Dependencies:** None

**Files likely touched:**
- `src/components/forms/accordion.tsx`
- `src/components/forms/breadcrumbs.tsx`
- `src/components/forms/calendar.tsx`
- `src/components/forms/input-otp.tsx`
- `src/components/forms/tabs.tsx`

**Estimated scope:** M (5 files)

---

## Task 8: Clean root ESLint warnings in layout and feedback components (`ENG-01`)

**Description:** Clear all 12 warnings across `navbar.tsx` (3), `popover.tsx` (1), `sidebar.tsx` (6), `tooltip.tsx` (1), and `alert.tsx` (1).

**Acceptance criteria:**
- [x] Zero ESLint warnings remain in all 5 files.
- [x] No public props removed or broken.

**Verification:**
- [x] Focused lint: `npx eslint --max-warnings 0 src/components/layout/navbar.tsx src/components/layout/popover.tsx src/components/layout/sidebar.tsx src/components/layout/tooltip.tsx src/components/feedback/alert.tsx`
- [x] Tests: `npx vitest run tests/smoke/layout.test.tsx tests/smoke/feedback.test.tsx`

**Dependencies:** None

**Files likely touched:**
- `src/components/layout/navbar.tsx`
- `src/components/layout/popover.tsx`
- `src/components/layout/sidebar.tsx`
- `src/components/layout/tooltip.tsx`
- `src/components/feedback/alert.tsx`

**Estimated scope:** M (5 files)

---

## Task 9: Clean root ESLint warnings in data and sonner components (`ENG-01`)

**Description:** Clear all 13 warnings across `data-table.tsx` (2), `table.tsx` (9), and `sonner.tsx` (2).

**Acceptance criteria:**
- [x] Zero ESLint warnings remain in all 3 files.
- [x] Existing table, data-table, and sonner tests pass unchanged.

**Verification:**
- [x] Focused lint: `npx eslint --max-warnings 0 src/components/data/data-table.tsx src/components/data/table.tsx src/components/feedback/sonner.tsx`
- [x] Tests: `npx vitest run tests/smoke/data.test.tsx tests/smoke/feedback.test.tsx`

**Dependencies:** None

**Files likely touched:**
- `src/components/data/data-table.tsx`
- `src/components/data/table.tsx`
- `src/components/feedback/sonner.tsx`

**Estimated scope:** M (3 files)

---

## Task 10: Clean smoke-test ESLint warnings (`ENG-01`)

**Description:** Clear all 7 warnings across the 5 smoke test files: `forms.test.tsx` (1), `hooks.test.tsx` (1), `layout.test.tsx` (1), `navigation.test.tsx` (2), and `overlay.test.tsx` (2). Do not delete assertions or skip tests.

**Acceptance criteria:**
- [x] Zero ESLint warnings remain in the 5 smoke test files.
- [x] Test count stays at or above 88/88 passing.

**Verification:**
- [x] Focused lint: `npx eslint --max-warnings 0 tests/smoke/`
- [x] Tests: `npm test`

**Dependencies:** None

**Files likely touched:**
- `tests/smoke/forms.test.tsx`
- `tests/smoke/hooks.test.tsx`
- `tests/smoke/layout.test.tsx`
- `tests/smoke/navigation.test.tsx`
- `tests/smoke/overlay.test.tsx`

**Estimated scope:** M (5 files)

---

## Task 11: Clean `tests/setup.ts` warning and enforce zero-warning root lint in CI (`ENG-01`)

**Description:** Fix the final lint warning in `tests/setup.ts`, update `package.json#scripts.lint` to fail on any warning (`eslint src tests --max-warnings 0`), and add the root lint step to `.github/workflows/ci.yml` and `.github/workflows/release.yml` (also verify `prepublishOnly` if appropriate).

**Acceptance criteria:**
- [x] `npm run lint` exits 0 with 0 errors and 0 warnings.
- [x] Both `ci.yml` and `release.yml` run `npm run lint` and fail immediately on any error or warning.

**Verification:**
- [x] Root lint: `npm run lint`
- [x] Tests: `npm test`
- [x] Manual check: Inspect `.github/workflows/ci.yml` and `.github/workflows/release.yml` YAML syntax and step ordering.

**Dependencies:** Tasks 4, 5, 6, 7, 8, 9, 10

**Files likely touched:**
- `tests/setup.ts`
- `package.json`
- `.github/workflows/ci.yml`
- `.github/workflows/release.yml`

**Estimated scope:** M (4 files)

---

## Task 12: Enforce strict `npm ci` and single-artifact publish validation (`ENG-02`)

**Description:** Remove `|| npm install` fallbacks in `.github/workflows/ci.yml` and `.github/workflows/release.yml` so lockfile drift cannot be silently masked. In `release.yml`, pack the tarball once, run all validation checks (`publint`, manifest, integration tests) against that exact tarball artifact, and publish that validated artifact (or guarantee identical build output with no rebuild before `npm publish`).

**Acceptance criteria:**
- [x] Neither `ci.yml` nor `release.yml` falls back from `npm ci` to `npm install`.
- [x] `release.yml` validates and publishes the exact same tarball artifact (using `npm publish <tarball>` or verified artifact reuse) on Node 22 while `ci.yml` continues testing Node 20 and 22.
- [x] Document/validate workflow YAML with `actionlint` if installed or manual schema check.

**Verification:**
- [x] Local clean-install dry check: `npm ci --dry-run` (note: check `docs/` lockfile status before changing docs step; coordinate with Task 21 if `docs/` lockfile fails).
- [x] Manual check: Diff `.github/workflows/ci.yml` and `.github/workflows/release.yml`.

**Dependencies:** Task 11

**Files likely touched:**
- `.github/workflows/ci.yml`
- `.github/workflows/release.yml`

**Estimated scope:** S (2 files)

---

## Checkpoint 2: After Tasks 4–12 (Phase 1 complete)

The final verified tarball is **4,127,136 compressed bytes** and **22,088,092 unpacked bytes**. All 88 unit and smoke tests passed. Root and docs lint passed with zero warnings. Publint, manifest verification and packed integration passed. Docs generated 94 pages with the documented Webpack fallback after the local Turbopack worker port was denied.
- [x] `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (≥88/88), `npm run build`, `npm run check:pkg`, `npm run check:manifest`, and `npm run test:integration` all pass.
- [x] Review CI/release workflow diffs before merging Phase 1.

---

# Phase 2: Stabilize Shared Runtime, Overlays, Table & Chart

## Task 13: Add failing mixed-entry SSR and notification identity tests (`PKG-03`)

**Description:** Write TDD tests covering cross-entry identity against the built `dist/` ESM and CJS outputs: root `Dialog` + subpath `DialogTrigger`/`DialogContent`, grouped `oryn-ui/overlay` + individual `oryn-ui/dialog`, `overlayStack` singleton identity across entry points, and `toast` / `sonner` notification delivery across root/grouped/individual entries. Confirm they reproduce `PKG-03` before changing the build graph.

**Acceptance criteria:**
- [x] Tests execute against built `dist/*.mjs` and `dist/*.cjs` outputs (not only `src/`).
- [x] Tests explicitly assert `Dialog` identity equality across root/grouped/individual imports and verify SSR rendering of root `Dialog` + subpath `DialogTrigger`.
- [x] Tests verify `toast` and `sonner` state/subscription sharing across entry points and document current red failures.

**Verification:**
- [x] Run new test file: Expect failure reproducing `PKG-03` before Task 14.

**Dependencies:** Task 1

**Files likely touched:**
- `tests/mixed-entries.test.ts`
- `package.json` (optional `test:entries` script)

**Estimated scope:** S (2 files)

---

## Task 14: Unify shared runtime modules across ESM/CJS entries (`PKG-03`)

**Description:** Refactor `tsup.config.ts` (e.g., `splitting: true` or canonical shared runtime chunks per format, preserving `clean: false` and `"use client"` directives on every emitted entry/chunk) so root, grouped, and individual entry points share a single module instance per format for React contexts (`Dialog`, `Select`, `Tabs`, etc.), `overlayStack`, and notification stores (`toast` / `sonner`).

**Acceptance criteria:**
- [x] All tests from Task 13 pass in both ESM and CJS formats.
- [x] `tsup.config.ts` retains `clean: false`.
- [x] Every emitted chunk/entry carrying React components/hooks/contexts starts with `"use client";`.
- [x] Existing package subpaths and tree-shaking (no unused unrelated components pulled into `oryn-ui/button`) remain intact.
- [x] Fresh Next.js App Router build in `npm run test:integration` passes.

**Verification:**
- [x] Build & mixed-entry tests: `npm run build && npx vitest run tests/mixed-entries.test.ts`
- [x] Full gates: `npm run check:pkg && npm run check:manifest && npm run test:integration`
- [x] Manual check: Verify `head -n 1 dist/*.mjs dist/*.cjs` contains `"use client";` where required and check `dist/button.mjs` chunk graph does not bundle `chart` or `data-table`.

**Dependencies:** Task 13

**Files likely touched:**
- `tsup.config.ts`
- `package.json` (if shared chunk export/files metadata needs adjustment)
- `src/components/feedback/toast.tsx` (only if module boundary requires re-export alignment)

**Estimated scope:** M (2–3 files)

---

## Checkpoint 3: After Tasks 13–14 (Shared runtime identity green)
- [x] Mixed-entry ESM/CJS tests pass for `Dialog`, `overlayStack`, and `toast`/`sonner`.
- [x] Next.js and Vite packed builds pass with zero client-boundary errors.

---

## Task 15: Consolidate `Dialog`, `Drawer`, and `Modal` onto `overlayStack` (`UI-01`)

**Description:** Wire `Dialog`, `Drawer`, and `Modal` to `src/primitives/overlay-stack.ts` instead of independent `keydown` Escape listeners and manual `document.body.style.overflow` writes. Clean up `overlay-stack.ts` (fix stale `Mad UI` header comment, attach/detach the global Escape listener lazily only while the stack is non-empty for SSR/test hygiene, preserve existing inline `overflow`/`paddingRight`, handle React Strict Mode double-mount cleanly, and keep topmost-only dismissal).

**Acceptance criteria:**
- [x] `Dialog`, `Drawer`, and `Modal` have zero independent `document.body.style.overflow` mutations or uncoordinated `Escape` listeners.
- [x] `overlay-stack.ts` attaches its `keydown` listener when the first overlay pushes and removes it when the stack empties.
- [x] Existing `document.body.style.overflow` and `paddingRight` values are restored exactly when the last modal overlay closes, even when parent/child unmount out of order.
- [x] Pressing Escape dismisses strictly the topmost overlay in mixed stacks (e.g., `Modal` → `Drawer` → `Dialog`).

**Verification:**
- [x] Typecheck & lint: `npm run typecheck && npm run lint`
- [x] Overlay smoke tests: `npx vitest run tests/smoke/overlay.test.tsx tests/smoke/layout.test.tsx`

**Dependencies:** Task 14 (requires shared `overlayStack` singleton across entries)

**Files likely touched:**
- `src/primitives/overlay-stack.ts`
- `src/components/overlay/dialog.tsx`
- `src/components/layout/drawer.tsx`
- `src/components/layout/modal.tsx`

**Estimated scope:** M (4 files)

---

## Task 16: Add nested overlay, scroll-lock, and Strict Mode regression tests (`UI-01`)

**Description:** Add focused unit/behavior tests exercising `overlayStack` and mixed nested overlays (`Dialog`, `Drawer`, `Modal`) for topmost Escape dismissal, outside-click handling, focus return, out-of-order unmount cleanup, preserving pre-existing `body` inline styles, and React `<StrictMode>` mount/unmount cycles.

**Acceptance criteria:**
- [x] Tests cover at least: mixed nested stack Escape order, non-modal + modal scroll lock interaction, out-of-order unmount, pre-existing `overflow: scroll` / `paddingRight` preservation, and Strict Mode double-effect safety.
- [x] No listener leaks remain on `window` after all overlays unmount.

**Verification:**
- [x] Focused tests: `npx vitest run tests/smoke/overlay.test.tsx tests/overlay-stack.test.tsx`
- [x] Full suite: `npm test`

**Dependencies:** Task 15

**Files likely touched:**
- `tests/overlay-stack.test.tsx`
- `tests/smoke/overlay.test.tsx`

**Estimated scope:** S (2 files)

---

## Task 17: Enforce stable row identity and document virtualization in `DataTable` (`UI-02`)

**Description:** Eliminate view-index fallback for selectable rows in `src/components/data/data-table.tsx` when the configured key is missing (per the row identity decision). Keep selection bound to stable record IDs across sorting, filtering, pagination, and controlled data refreshes. Clearly document that virtualized mode disables pagination and sorts/filters loaded client records. Add a repeatable 1k/10k-row benchmark script or test note to guide future server-side operations.

**Acceptance criteria:**
- [x] Selected rows remain bound to the same data record across sort order changes, search filtering, page switches, and controlled `data` array updates.
- [x] Missing row keys in selectable mode follow the chosen explicit contract (no silent index-based reassignment bug).
- [x] Virtualization vs pagination behavior is documented in `docs/src/lib/component-props.ts` and component JSDoc.
- [x] 1k and 10k row render/filter/sort timing is recorded in test/benchmark output.

**Verification:**
- [x] Focused tests: `npx vitest run tests/smoke/data.test.tsx`
- [x] Typecheck & lint: `npm run typecheck && npm run lint`

**Dependencies:** None

**Files likely touched:**
- `src/components/data/data-table.tsx`
- `tests/smoke/data.test.tsx`
- `docs/src/lib/component-props.ts`

**Estimated scope:** M (3 files)

---

## Task 18: Add accessible labels, summary, keyboard/touch tooltip, and table fallback to `Chart` (`UI-03`)

**Description:** Extract a cohesive sibling helper (e.g., `src/components/data/chart-a11y.tsx`) so `src/components/data/chart.tsx` (currently 1,357 lines) does not grow further. Provide configurable accessible `title`/`summary` metadata, an accessible visually-hidden or toggleable data table equivalent with units/signed values/missing-data markers, keyboard/touch focusable data point exploration, and `prefers-reduced-motion` support.

**Acceptance criteria:**
- [x] Charts expose meaningful `aria-labelledby`/title and summary rather than only generic chart-type labels.
- [x] Plotted values (including units, negative/signed values, and missing/`null` points) are exposed via an accessible data table or toggleable view.
- [x] Interactive tooltips can be explored via keyboard (Tab/Arrow keys/Escape) and touch, not mouse hover alone.
- [x] Reduced-motion preference disables decorative chart animations.
- [x] `axe-core` audit in `tests/smoke/data.test.tsx` passes with zero violations.

**Verification:**
- [x] Focused tests: `npx vitest run tests/smoke/data.test.tsx`
- [x] Typecheck & lint: `npm run typecheck && npm run lint`
- [x] Manual check: Verify `chart.tsx` stays modular and verify screen-reader announcement structure in DOM output.

**Dependencies:** Task 4 (since Task 4 edits `chart.tsx`)

**Files likely touched:**
- `src/components/data/chart-a11y.tsx` (new sibling module)
- `src/components/data/chart.tsx`
- `tests/smoke/data.test.tsx`
- `docs/src/lib/component-props.ts`

**Estimated scope:** M (4 files)

---

## Checkpoint 4: After Tasks 15–18 (Phase 2 complete)

The mixed-entry tests reproduced unequal Dialog identities in ESM and CJS before the build change. The suite now verifies shared Dialog and toast state, mixed-import SSR, and modal registration through the shared overlay stack. All 97 unit/behavior tests and 10 packed fixture checks passed. The docs Webpack build generated 94 routes.

The DataTable benchmark recorded 1.0/0.7/0.6 ms (mount/filter/sort, 1,000 rows) and 1.6/1.3/0.7 ms (10,000 rows) in the simulated DOM. Browser reflow and scrolling are separate validation.
- [x] `npm run typecheck && npm run lint && npm test && npm run build && npm run check:pkg && npm run test:integration` all pass.
- [x] Verify `DataTable` selection across reorder/filter and `Chart` keyboard/table accessibility manually.

---

# Phase 3: Consumer Matrix, Docs Stability & Baselines

## Task 19: Resolve docs React 18/19 type conflict and verify docs build (`ENG-06`)

**Description:** Reproduce and diagnose the generated route type validation error at `.next/types/app/docs/layout.ts:42` (`ReactNode` mismatch between root React 18 `@types/react` and docs React 19 `@types/react`). Align workspace/docs type resolution without aliasing `oryn-ui` to `../src` in `docs/tsconfig.json`, and verify a full docs production build succeeds (Turbopack where ports are permitted; document `--webpack` check if restricted).

**Acceptance criteria:**
- [x] Root `oryn-ui` stays compatible with React 18 and 19 (`peerDependencies` unchanged).
- [x] `docs/tsconfig.json` does NOT alias `oryn-ui` to `../src`.
- [x] `npm run build && npm --prefix docs run build -- --webpack` (local Turbopack blocked by worker-port permissions) passes route type validation with zero errors.

**Verification:**
- [x] Build & lint docs: `npm run build && npm --prefix docs run build -- --webpack && npm --prefix docs run lint`
- [x] Manual check: Verify `node -e "console.log(require.resolve('@types/react', {paths:['docs']}))"` resolves consistently to docs React 19 types.

**Dependencies:** Task 1

**Files likely touched:**
- `docs/package.json`
- `docs/tsconfig.json` (only if `types`/paths alignment is needed — no `../src` alias)
- `package.json` (only if workspace hoisting adjustment is needed)
- `docs/src/app/docs/layout.tsx` (only if type import fix is required)

**Estimated scope:** M (2–4 files)

---

## Task 20: Self-host docs fonts and fix `docs/scripts/build-package.js` (`ENG-03`)

**Description:** Replace `next/font/google` downloads in `docs/src/app/layout.tsx` with self-hosted licensed font files (`Inter` and `JetBrains Mono` `.woff2` via `next/font/local`) so `docs` builds cleanly with network disabled. Fix `docs/scripts/build-package.js` referencing the nonexistent `scripts/build-css.js` (actual file: `scripts/build-css.cjs`) and check all key outputs/inputs (including `src/`, `scripts/build-css.cjs`, and `dist/index.mjs`, `dist/index.cjs`, `dist/index.d.ts`, `dist/styles.css`, `dist/theme.css`).

**Acceptance criteria:**
- [x] `docs/src/app/layout.tsx` has zero runtime/build-time imports from `next/font/google`.
- [x] Font license notices are committed alongside the self-hosted `.woff2` files.
- [x] `docs/scripts/build-package.js` references `scripts/build-css.cjs` and detects stale or missing outputs across all build formats.
- [x] Docs production build completes with preinstalled dependencies and no external network access.

**Verification:**
- [x] Prebuild & build: `node docs/scripts/build-package.js && npm --prefix docs run build -- --webpack` (verify with network disabled if available, or confirm zero external font requests in build log).
- [x] Docs lint: `npm --prefix docs run lint`

**Dependencies:** Task 19

**Files likely touched:**
- `docs/src/app/layout.tsx`
- `docs/src/fonts/` (self-hosted `.woff2` + `OFL.txt` license files)
- `docs/scripts/build-package.js`

**Estimated scope:** M (3–5 files)

---

## Task 21: Reconcile peer dependencies, lockfile workflow, and `AGENTS.md` install docs (`PKG-05`)

**Description:** Align `AGENTS.md`, `README.md`, and `package.json` regarding `lucide-react` and `tailwindcss` (direct dependencies vs optional `peerDependencies`, per the peers and tooling decision). Resolve the dual `package-lock.json` + `docs/package-lock.json` setup despite npm workspaces, choosing one authoritative clean-checkout install workflow and updating CI to match.

**Acceptance criteria:**
- [x] `package.json`, `AGENTS.md`, `README.md`, and docs installation page agree 100% on required vs optional peer dependencies and the install command.
- [x] One authoritative lockfile/install workflow is verified from a fresh checkout (either root workspace lockfile only or documented separate installs).
- [x] Clean consumer install with compiled CSS (`oryn-ui/styles.css`) works without installing undeclared runtime dependencies.

**Verification:**
- [x] Clean install check in temp clone or `npm ci --dry-run`
- [x] Docs lint & build: `npm --prefix docs run lint && npm --prefix docs run build -- --webpack`

**Dependencies:** Task 19

**Files likely touched:**
- `package.json`
- `AGENTS.md`
- `README.md`
- `docs/package-lock.json` (if consolidated)
- `.github/workflows/ci.yml` (if docs install step changes)

**Estimated scope:** M (3–5 files)

---

## Checkpoint 5: After Tasks 19–21 (Docs & install workflow green)
- [x] Docs builds cleanly with self-hosted fonts and zero React type errors.
- [x] Authoritative install workflow matches `AGENTS.md`, `README.md`, `package.json`, and CI.

---

## Task 22: Expand packed integration matrix (React 18/19, Tailwind 3/4, compiled CSS) (`ENG-02`)

**Description:** Expand `scripts/test-integration.cjs` with pinned versions (no floating live semver drift) covering the real advertised matrix: React 18 consumer, React 19 consumer, compiled CSS (`oryn-ui/styles.css`), Tailwind v3 authoring fixture, and Tailwind v4 authoring fixture (`@source`). Keep runs isolated via unique temp dirs.

**Acceptance criteria:**
- [x] Integration suite verifies pinned React 18 and React 19 installs against the packed tarball.
- [x] Fixtures exercise actual Tailwind v3 and Tailwind v4 CSS authoring (utility generation + zero preflight bleed) in addition to prebuilt `oryn-ui/styles.css`.
- [x] Supported matrix is accurately summarized in `README.md` or `docs/src/app/docs/installation/page.tsx`.

**Verification:**
- [x] Integration suite: `npm run test:integration`

**Dependencies:** Task 3, Task 14, Task 21

**Files likely touched:**
- `scripts/test-integration.cjs`
- `docs/src/app/docs/installation/page.tsx`

**Estimated scope:** M (2 files)

---

## Task 23: Measure consumer bundle/route budgets and test isolated release output (`PKG-04`, `ENG-05`)

**Description:** Create a lightweight measurement script (e.g., `scripts/measure-bundles.cjs`) that bundles realistic minimal consumer apps (button-only, single overlay, mixed imports, chart) using esbuild/Vite to record minified + gzip JS/CSS bytes, tarball compressed/unpacked size, and docs route payload sizes. Also add an isolated release-output check (`npm run clean && npm run build` inside a staging dir or pre-pack script) so removed entries can never linger in published tarballs while keeping `tsup.config.ts` `clean: false` for dev.

**Acceptance criteria:**
- [x] Script outputs raw + gzip JS/CSS for button-only, single overlay, mixed imports, and chart consumer builds plus tarball size.
- [x] Baseline numbers are recorded in a committed markdown/JSON report (`reports/` or `tasks/`), with clear thresholds documented.
- [x] Docs route JS payload baseline identifies whether any large example registry warrants lazy-loading (`ENG-05`).
- [x] Release check verifies no stale files from deleted entries linger in the packed tarball.

**Verification:**
- [x] Run measurement script: `node scripts/measure-bundles.cjs`
- [x] Check pack: `npm run check:pkg`

**Dependencies:** Task 14, Task 20, Task 22

**Files likely touched:**
- `scripts/measure-bundles.cjs` (new)
- `package.json`
- `reports/2026-12-20-production-audit/baselines.md` (new baseline record)

**Estimated scope:** M (3 files)

---

## Task 24: Add focused browser matrix for overlays, forms, charts, and theme startup (`UI-05`)

**Description:** Add a focused Playwright test setup (kept separate from the 88-test simulated-DOM `npm test` baseline) targeting Chromium, WebKit, and Firefox for behaviors that depend on real layout, input, focus, and hydration: nested overlays + focus return, form validation/keyboard use, chart keyboard/touch exploration, theme startup (no flash, `color-scheme`), zoom/narrow viewport reflow, `forced-colors`, and `prefers-reduced-motion`. Include a short manual screen-reader checklist for critical controls.

**Acceptance criteria:**
- [x] Existing 88+ Vitest tests remain untouched and green.
- [x] Browser tests cover overlays, forms, charts, and theme startup across Chromium/WebKit/Firefox (using the CI browser cadence).
- [x] Tests verify keyboard-only operation, `prefers-reduced-motion`, and no horizontal overflow at 375px width.
- [x] Manual screen-reader checklist is documented alongside `tests/BEHAVIOR_CHECKLIST.md`.

**Verification:**
- [x] Focused browser run: `npx playwright test` (at minimum Chromium locally; full 3-browser matrix in CI).
- [x] Baseline suite: `npm test`

**Dependencies:** Task 16, Task 18, Task 20

**Files likely touched:**
- `playwright.config.ts` (new)
- `tests/e2e/critical-flows.spec.ts` (new)
- `tests/BEHAVIOR_CHECKLIST.md`
- `package.json`

**Estimated scope:** M (4 files)

---

## Checkpoint 6: After Tasks 22–24 (Phase 3 complete)

All 97 Vitest tests and 12 packed integration checks passed. The offline Webpack build generated 94 pages. Playwright passed 13 checks across Chromium, Firefox and WebKit. Forced-colors emulation ran in Chromium and was skipped in the other two engines. The exact isolated artifact and route measurements are documented in [bundle baselines](../reports/2026-12-20-production-audit/baselines.md).
- [x] React 18/19, Tailwind 3/4, and compiled-CSS integration checks pass.
- [x] Bundle/route baselines and isolated release output check are recorded.
- [x] Browser matrix passes critical flows and reduced-motion/overflow checks.

---

# Phase 4: Shared Motion & Two Original Docs Recipes

## Task 25: Add shared motion presets and pilot on `Dialog` and `DropdownMenu`

**Description:** Add reusable timing, easing, and reduced-motion tokens/presets to ORYN's existing theme infrastructure (`src/theme/tokens.ts` and stylesheet tokens), inspired by the Transitions.dev benchmark patterns. Pilot them on `Dialog` and `DropdownMenu` while preserving existing presence/focus lifecycles, topmost dismissal, and immediate transitions under `prefers-reduced-motion: reduce`.

**Acceptance criteria:**
- [x] Motion tokens (duration/easing variables) live in `src/theme/tokens.ts` and built CSS with zero new runtime dependencies.
- [x] `Dialog` and `DropdownMenu` handle rapid open/close toggles and interrupted animations without stuck focus, orphaned portals, or broken scroll locks.
- [x] Under `prefers-reduced-motion: reduce`, animations resolve immediately without delaying dismissal or focus return.

**Verification:**
- [x] Build & tests: `npm run build && npm test`
- [x] Browser check: Verify rapid toggle and reduced-motion behavior in `tests/e2e/critical-flows.spec.ts` or targeted run.

**Dependencies:** Task 15, Task 16, Task 24

**Files likely touched:**
- `src/theme/tokens.ts`
- `src/components/overlay/dialog.tsx`
- `src/components/overlay/dropdown-menu.tsx`
- `tests/smoke/overlay.test.tsx`

**Estimated scope:** M (4 files)

---

## Task 26: Build Operations Dashboard docs recipe

**Description:** Create an original Operations Dashboard workflow recipe in the docs app composing `Sidebar`, `DateRangePicker`, `StatCard` (with compact trend/sparkline), `Chart` (with accessible data-table toggle), `DataTable` (with stable row selection and applied filter chips built from `Badge`/`Button`/`MultiSelect`), and `Drawer` details inspector. Demonstrate loading, empty/no-results, error/retry, and populated states with realistic mock data.

**Acceptance criteria:**
- [x] Uses only existing ORYN components and semantic design tokens (no 3rd-party UI libraries, no box-in-box dashed frames, no emojis).
- [x] Supports loading, empty, error/retry, filter removal (with predictable focus after removal), stable selection across sort/filter, and keyboard-navigable details drawer.
- [x] Works cleanly in light/dark modes, 375px mobile reflow (usable chart data), and `prefers-reduced-motion`.

**Verification:**
- [x] Docs lint & build: `npm run build && npm --prefix docs run lint && npm --prefix docs run build -- --webpack`
- [x] Manual/browser check: Test keyboard navigation, filter chip removal, drawer open/close, and mobile viewport.

**Dependencies:** Task 17, Task 18, Task 20

**Files likely touched:**
- `docs/src/lib/examples/operations-dashboard.tsx` (new)
- `docs/src/lib/examples/index.tsx`
- `docs/src/app/docs/examples/page.tsx`

**Estimated scope:** M (3 files)

---

## Task 27: Build Agent Workspace docs recipe

**Description:** Create an original Agent Workspace workflow recipe in the docs app composing `Resizable`, `PromptInput`, `MessageBubble`, `ReasoningDisclosure`, `ToolCallCard`, and `Timeline`. Use deterministic mock data for streaming responses, stop/cancel, retry, tool execution failures, and source disclosures. Keep focus in the composer after send and announce significant status changes via polite live region without announcing every streamed token.

**Acceptance criteria:**
- [x] Uses only existing ORYN components and semantic design tokens with deterministic mock data (zero external API calls).
- [x] Focus remains in `PromptInput` after sending; live region announces status milestones (started/completed/failed/stopped) rather than individual tokens.
- [x] Works cleanly with keyboard, touch, light/dark modes, narrow viewports, and `prefers-reduced-motion`.

**Verification:**
- [x] Docs lint & build: `npm run build && npm --prefix docs run lint && npm --prefix docs run build -- --webpack`
- [x] Manual/browser check: Test send, stop, retry, tool-call expand/collapse, and narrow-screen layout.

**Dependencies:** Task 20 (can run in parallel with Tasks 15–18)

**Files likely touched:**
- `docs/src/lib/examples/agent-workspace.tsx` (new)
- `docs/src/lib/examples/index.tsx`
- `docs/src/app/docs/examples/page.tsx`

**Estimated scope:** M (3 files)

---

## Task 28: Add configurable props preview with reproducible code output (`ENG-05`)

**Description:** Upgrade one recipe showcase (e.g., Operations Dashboard toolbar or filter chips) with editable preview controls, a reset button, and dynamically generated code output derived from the exact same props state. Keep the example URL-addressable and verify its code snippet works under both npm import and source-copy CLI modes. Lazy-load the heavyweight demo only if Task 23 route measurements show it improves payload.

**Acceptance criteria:**
- [x] Changing preview controls updates both the live preview and the displayed copyable code snippet from a single source of state.
- [x] Reset restores default props and URL/code output cleanly.
- [x] Code snippet uses only public ORYN exports (no internal paths) and compiles against the packed tarball.

**Verification:**
- [x] Docs lint & build: `npm --prefix docs run lint && npm --prefix docs run build -- --webpack`
- [x] Manual check: Copy generated snippet, confirm clean imports and expected props.

**Dependencies:** Task 23, Task 26

**Files likely touched:**
- `docs/src/lib/examples/operations-dashboard.tsx`
- `docs/src/components/` (recipe preview wrapper if needed)
- `docs/src/app/docs/examples/page.tsx`

**Estimated scope:** M (3 files)

---

## Checkpoint 7: After Tasks 25–28 (Phase 4 complete)

The docs build generated 96 pages offline using Webpack. All 97 Vitest tests, 13 packed integration checks and 22 browser checks passed. The two forced-colors checks outside Chromium were intentionally skipped. The Operations Dashboard’s generated code compiled in npm and local source-copy modes. The examples index dropped from 466,282 to 240,526 initial gzip JavaScript bytes after deferring the code viewer.
- [x] Shared motion presets verified on `Dialog` and `DropdownMenu` (including reduced motion).
- [x] Operations Dashboard and Agent Workspace recipes work across keyboard, touch, light/dark, and narrow viewports.
- [x] Generated code snippets verified against packed `oryn-ui` package.

---

# Phase 5: Manifest-Driven Registry & Extension Evaluations

## Task 29: Unify mechanical metadata checks around `src/component.manifest.ts` (`ENG-04`)

**Description:** Extend `scripts/verify-manifest.cjs` so `src/component.manifest.ts` acts as the authoritative check source for identifiers, subpaths, source files, CLI registry entries (`scripts/copy-component.cjs`), and docs registry entries (`docs/src/lib/component-registry.ts`), while preserving hand-authored usage prose. Refresh stale version claims and test counts (e.g., 75 vs 76 components, 77 vs 88+ tests) in repo docs through the normal workflow.

**Acceptance criteria:**
- [x] `npm run check:manifest` fails if a component is missing from `package.json#exports`, `scripts/copy-component.cjs`, `docs/src/lib/component-registry.ts`, or disk.
- [x] Stale component/test counts and outdated version claims in `README.md` / `AGENTS.md` / CLI help text are refreshed accurately.

**Verification:**
- [x] Manifest check: `npm run check:manifest`
- [x] Docs lint: `npm --prefix docs run lint`

**Dependencies:** Task 2

**Files likely touched:**
- `scripts/verify-manifest.cjs`
- `scripts/copy-component.cjs`
- `docs/src/lib/component-registry.ts`
- `README.md`
- `AGENTS.md`

**Estimated scope:** M (5 files)

---

## Task 30: Publish machine-readable registry JSON artifact for CLI and docs

**Description:** Generate a validated, static JSON registry artifact from `src/component.manifest.ts` and CLI metadata containing item IDs, categories, subpaths, internal/peer dependencies, docs URLs, example links, and install commands (`npm` + `npx oryn-ui add`). Serve it statically in docs (`docs/public/registry.json` or route) as the prerequisite before evaluating any MCP integration.

**Acceptance criteria:**
- [x] Generated registry JSON validates cleanly against manifest (all 76+ items present with non-empty docs URL, subpath, dependencies, and install command).
- [x] Generation is deterministic (re-running yields zero diff when manifest is unchanged).
- [x] Zero new runtime dependencies added to the published npm package.

**Verification:**
- [x] Generator & manifest check: `node scripts/generate-registry.cjs && npm run check:manifest`
- [x] Docs build: `npm --prefix docs run build -- --webpack`

**Dependencies:** Task 29

**Files likely touched:**
- `scripts/generate-registry.cjs` (new)
- `docs/public/registry.json` (generated)
- `package.json`

**Estimated scope:** S (3 files)

---

## Task 31: Add isolated CSS-first translucent glass toolbar docs experiment

**Description:** Build a standalone, docs-only experiment showcasing an original translucent toolbar over an analytics canvas using ORYN semantic tokens, CSS backdrop blur, and a crisp solid fallback (Liquid Glass benchmark). Do NOT add WebGL or modify the core library package.

**Acceptance criteria:**
- [x] Experiment lives strictly inside `docs/` and adds zero bytes to the published `oryn-ui` package.
- [x] Remains legible in light and dark themes over varying backgrounds, with blur disabled, under `prefers-reduced-motion: reduce`, and with `forced-colors` / high contrast active.
- [x] Includes a short note documenting whether WebGL refraction would justify mobile GPU/context-loss/idle-rendering cost (no WebGL added in this task).

**Verification:**
- [x] Docs lint & build: `npm --prefix docs run lint && npm --prefix docs run build -- --webpack`
- [x] Browser check: Verify the solid toggle, reduced motion, both themes, and Chromium forced colors.

**Dependencies:** Task 26

**Files likely touched:**
- `docs/src/lib/examples/glass-toolbar-experiment.tsx` (new)
- `docs/src/app/docs/examples/page.tsx`

**Estimated scope:** S (2 files)

---

## Task 32: Write extension and follow-up decision memo

**Description:** Capture evidence-backed Go/No-Go decisions based on Phase 1–5 data for the remaining roadmap items: optional chart engine adapters (Recharts/ECharts), promoting applied filter chips to a core primitive, MCP server/docs integration, `toast`/`sonner` store unification, strict CSP compatibility fixture, i18n/RTL/locale validation, and dependency update automation.

**Acceptance criteria:**
- [x] Each item has an explicit decision (Adopt / Defer / Reject), owner/trigger criteria, and link to supporting benchmark or bundle measurement evidence from Tasks 17, 23, 26–31.
- [x] No speculative core APIs are added without documented demand from multiple recipes.

**Verification:**
- [x] Manual check: Review memo against `reports/2026-12-20-production-audit/roadmap.md` and `ecosystem-benchmark.md` to confirm zero open items are dropped.

**Dependencies:** Tasks 17, 23, 26, 27, 28, 30, 31

**Files likely touched:**
- `reports/2026-12-20-production-audit/extension-decisions.md` (new)

**Estimated scope:** XS (1 file)

---

## Final Checkpoint: Full Pre-Push Verification Pipeline

The 32 implementation tasks are complete. The final isolated package passed 13 integration checks and measured 1,191,131 compressed bytes. All 97 unit tests passed. Playwright passed 25 checks across Chromium, Firefox and WebKit, with two skipped forced-colors checks outside Chromium. The docs build generated 97 static pages using the Webpack fallback for the local Turbopack worker-port restriction. The registry generator produced identical output on repeat runs, and isolated fault probes verified that drift fails validation.
- [x] `npm run typecheck` — 0 errors
- [x] `npm run lint` — 0 errors, 0 warnings
- [x] `npm test` — all unit, smoke, mixed-entry, and overlay regression tests pass (≥88 baseline + new tests)
- [x] `npm run build` — ESM, CJS, DTS, and CSS build clean
- [x] `npm run check:pkg` — `publint` exits 0
- [x] `npm run check:manifest` — manifest, exports, CLI, and docs registry aligned
- [x] `npm run test:integration` — React 18/19, Tailwind 3/4, compiled CSS, dual TS resolution, and packed CLI pass
- [x] `npm --prefix docs run lint` — 0 errors
- [x] `npm --prefix docs run build` — static route generation succeeds (note `--webpack` fallback only if sandbox blocks Turbopack port)
- [x] Browser matrix (`npx playwright test`) passes critical flows
- [ ] Human review complete before any version bump, tag, or npm publish
