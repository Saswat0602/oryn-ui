# Implementation Plan: ORYN UI Production Readiness Remediation

Source audit: [reports/2026-12-20-production-audit/](../reports/2026-12-20-production-audit/README.md) (`oryn-ui@3.2.6`, commit `600042d`, 76 registered components)  
Report index: [reports/README.md](../reports/README.md)  
Task list target: [tasks/todo.md](todo.md)

## Overview

Remediate all verified P0/P1/P2 findings from the December 20, 2026 production readiness audit and execute the five-phase rollout roadmap before expanding ORYN UI's public API. Work proceeds strictly bottom-up: (1) restore release/packaging gates and zero-warning root lint, (2) stabilize shared runtime identity across entry points plus overlay coordination, `DataTable` row identity, and `Chart` accessibility, (3) establish React 18/19 + Tailwind 3/4 consumer fixtures, offline docs builds, bundle budgets, and focused browser tests, (4) ship shared motion presets and two original workflow recipes (Operations Dashboard and Agent Workspace), and (5) unify manifest-driven registry metadata and evaluate optional extensions.

## Architecture Decisions & Guardrails

- **Preserve `clean: false` in `tsup.config.ts`:** Required so rebuilds do not break Next.js Turbopack file-handle watches. Use an isolated staging/release directory when testing clean publish output (Task 23).
- **Preserve subpath `"default"` fallbacks and `"use client"` banners:** Every subpath export in `package.json` must retain `"default": "./dist/<name>.mjs"` to prevent `ERR_PACKAGE_PATH_NOT_EXPORTED`, and client directives must remain intact on built files after shared-chunk refactoring (Task 14).
- **Never alias `oryn-ui` to `../src` in `docs/tsconfig.json`:** Docs must continue consuming pre-bundled ESM/DTS from `dist/` (`npm run build` in root before `npm --prefix docs run build`).
- **Keep `PKG-03` strictly ahead of `UI-01`:** `src/primitives/overlay-stack.ts` holds a module-level singleton (`overlayStack`). Consolidating `Dialog`, `Drawer`, and `Modal` onto it only works across mixed imports once shared runtime modules are deduplicated per format.
- **TDD on build-graph and runtime fixes:** Add failing mixed-entry SSR/identity tests (Task 13) before changing `tsup.config.ts`, and failing regression tests for nested overlays and reordered table rows alongside those fixes.
- **Avoid growing `chart.tsx` (1,357 lines):** Extract accessible chart summary/data-table helpers into a cohesive sibling module inside `src/components/data/` (Task 18).
- **Respect `UI-04` and lint cleanup:** Split ESLint cleanup into cohesive domain batches (<=5 files per task) so every task stays S/M-sized and verifiable.
- **No version bump or npm publish during audit remediation:** Cut a release only after explicit approval and passing the full pre-push verification pipeline.
- **Dependency & licensing hygiene:** For any external inspiration from the six-library benchmark, build original ORYN implementations using existing primitives and design tokens. Record upstream repo/commit/license before reusing any external code.

## Dependency Graph

```text
Phase 1: Release & Packaging Gates
  Task 1 (PKG-01 types) ────────┐
  Task 2 (PKG-02 CLI payload) ──┼─► Task 3 (packed CLI & types test) ─► Checkpoint 1
  Task 4 (lint errs A) ──┐      │
  Task 5 (lint errs B) ──┼──────┼─► Tasks 6–10 (lint warns) ─► Task 11 (root lint in CI) ─► Task 12 (strict npm ci + artifact gate) ─► Checkpoint 2
                         │
Phase 2: Shared Runtime & Core UX
  Task 13 (mixed-entry red tests) ─► Task 14 (PKG-03 shared chunks) ─► Checkpoint 3
                                           │
                                           ├─► Task 15 (UI-01 overlayStack) ─► Task 16 (overlay regression tests)
                                           ├─► Task 17 (UI-02 DataTable identity)
                                           └─► Task 18 (UI-03 Chart a11y) ────► Checkpoint 4

Phase 3: Consumer Matrix, Docs & Baselines
  Task 19 (ENG-06 docs React types) ─► Task 20 (ENG-03 offline fonts + build-package.js)
  Task 21 (PKG-05 peers/lockfile) ──► Checkpoint 5
  Task 22 (ENG-02 React 18/19 + TW 3/4 fixtures) ─► Task 23 (PKG-04/ENG-05 budgets) ─► Task 24 (UI-05 browser matrix) ─► Checkpoint 6

Phase 4: Motion & Original Docs Recipes
  Task 15 + Task 16 ─► Task 25 (shared motion presets on Dialog/DropdownMenu)
  Task 17 + Task 18 ─► Task 26 (Operations Dashboard recipe) ─► Task 28 (configurable props preview)
  Task 20           ─► Task 27 (Agent Workspace recipe) ─────► Checkpoint 7

Phase 5: Manifest Registry & Extension Evals
  Task 2 + Task 29 (ENG-04 manifest-driven verification) ─► Task 30 (machine-readable registry JSON)
  Task 26 ─► Task 31 (CSS-first glass toolbar docs experiment)
  All    ─► Task 32 (extension decision memo: chart adapters, filter toolbar, MCP, toast store, CSP/i18n/RTL) ─► Final Checkpoint
```

## Task List

Detailed tasks with acceptance criteria, verification commands, dependencies, and file lists live in [tasks/todo.md](todo.md).

### Phase 1: Restore Release & Packaging Gates
- [x] Task 1: Align top-level and conditional TypeScript declaration paths (`PKG-01`)
- [x] Task 2: Package manifest-driven CLI source payload with nonzero failure exits (`PKG-02`)
- [x] Task 3: Add packed CLI and dual TS module-resolution checks with unique scratch dirs (`PKG-01`, `PKG-02`, `ENG-02`)
- [x] **Checkpoint 1:** Tarball P0 checks green
- [x] Task 4: Fix root ESLint `no-useless-assignment` errors in core, data, and forms (`ENG-01`)
- [x] Task 5: Fix root ESLint `no-useless-assignment` errors in layout and navigation (`ENG-01`)
- [x] Task 6: Resolve unused prop drift and warnings in core components (`UI-04`, `ENG-01`)
- [x] Task 7: Clean root ESLint warnings in forms components (`ENG-01`)
- [x] Task 8: Clean root ESLint warnings in layout and feedback components (`ENG-01`)
- [x] Task 9: Clean root ESLint warnings in data and sonner components (`ENG-01`)
- [x] Task 10: Clean smoke-test ESLint warnings (`ENG-01`)
- [x] Task 11: Clean `tests/setup.ts` warning and enforce zero-warning root lint in CI (`ENG-01`)
- [x] Task 12: Enforce strict `npm ci` and single-artifact publish validation in CI/release (`ENG-02`)
- [x] **Checkpoint 2:** Phase 1 complete (root lint 0/0, CI & release gates hardened)

### Phase 2: Stabilize Shared Runtime, Overlays, Table & Chart
- [x] Task 13: Add failing mixed-entry SSR and notification identity tests (`PKG-03`)
- [x] Task 14: Unify shared runtime modules across ESM/CJS entries (`PKG-03`)
- [x] **Checkpoint 3:** Mixed-entry identity green
- [x] Task 15: Consolidate `Dialog`, `Drawer`, and `Modal` onto `overlayStack` (`UI-01`)
- [x] Task 16: Add nested overlay, scroll-lock, and Strict Mode regression tests (`UI-01`)
- [x] Task 17: Enforce stable row identity and document virtualization in `DataTable` (`UI-02`)
- [x] Task 18: Add accessible labels, summary, keyboard/touch tooltip, and table fallback to `Chart` (`UI-03`)
- [x] **Checkpoint 4:** Phase 2 complete (runtime, overlays, table, chart green)

### Phase 3: Consumer Matrix, Docs Stability & Baselines
- [x] Task 19: Resolve docs React 18/19 type conflict and verify docs build (`ENG-06`)
- [x] Task 20: Self-host docs fonts and fix `docs/scripts/build-package.js` (`ENG-03`)
- [x] Task 21: Reconcile peer dependencies, lockfile workflow, and `AGENTS.md` install docs (`PKG-05`)
- [x] **Checkpoint 5:** Offline docs build & authoritative install workflow green
- [x] Task 22: Expand packed integration matrix (React 18/19, Tailwind 3/4, compiled CSS) (`ENG-02`)
- [x] Task 23: Measure consumer bundle/route budgets and test isolated release output (`PKG-04`, `ENG-05`)
- [x] Task 24: Add focused browser matrix for overlays, forms, charts, and theme startup (`UI-05`)
- [x] **Checkpoint 6:** Phase 3 complete (consumer matrix, baselines, browser checks green)

### Phase 4: Shared Motion & Two Original Docs Recipes
- [ ] Task 25: Add shared motion presets and pilot on `Dialog` and `DropdownMenu`
- [ ] Task 26: Build Operations Dashboard docs recipe
- [ ] Task 27: Build Agent Workspace docs recipe
- [ ] Task 28: Add configurable props preview with reproducible code output (`ENG-05`)
- [ ] **Checkpoint 7:** Phase 4 complete (motion & recipes verified)

### Phase 5: Manifest-Driven Registry & Extension Evaluations
- [ ] Task 29: Unify mechanical metadata checks around `src/component.manifest.ts` (`ENG-04`)
- [ ] Task 30: Publish machine-readable registry JSON artifact for CLI and docs
- [ ] Task 31: Add isolated CSS-first translucent glass toolbar docs experiment
- [ ] Task 32: Write extension and follow-up decision memo (chart adapters, filter toolbar, MCP, toast store, CSP/i18n/RTL)
- [ ] **Final Checkpoint:** Full pre-push verification pipeline green

## Parallelization Opportunities

- **Safe to parallelize after Phase 1:** Task 27 (Agent Workspace design/mock data) can proceed in parallel with Tasks 15–18 (overlay, DataTable, Chart) since it composes existing components (`Resizable`, `PromptInput`, `MessageBubble`, `ReasoningDisclosure`, `ToolCallCard`, `Timeline`).
- **Safe to parallelize within Phase 1:** Tasks 4 & 5 (lint errors) and Tasks 6–10 (lint warnings) touch disjoint directories and can run in parallel if coordinated around `package.json`/CI (Task 11).
- **Safe to parallelize within Phase 2:** Tasks 17 (`DataTable`) and 18 (`Chart`) are independent of Tasks 15–16 (`overlayStack`) once Task 14 (`PKG-03`) lands.
- **Must be sequential:** Task 13 → Task 14 → Task 15 → Task 16; Task 19 → Task 20; Task 17 + Task 18 → Task 26 → Task 28.

## Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| `tsup` `splitting: true` strips `"use client"` banners or creates invalid CJS/ESM interop chunks | High | Keep Task 13 red tests first; inspect generated chunk headers; verify Next.js App Router client boundaries and both ESM/CJS in Task 14 & Task 22. |
| Changing `outExtension` or `package.json` `types` breaks existing subpath imports | High | Verify every export with `publint`, `tsc --moduleResolution bundler`, and `tsc --moduleResolution nodenext` against a packed tarball (Task 3). |
| Consolidating `docs/package-lock.json` into root workspace shifts React 18/19 hoisting and worsens `ENG-06` | High | Diagnose exact resolution path in Task 19 before removing/changing lockfiles in Task 21; validate with a fresh checkout install and packed React 18 fixture. |
| Bundling CLI source files inflates npm tarball size (`PKG-04`) | Med | Package only the exact manifest-listed component/primitive/hook/lib source files (no tests, docs, or scratch files); measure tarball delta in Task 3 & Task 23. |
| Refactoring `chart.tsx` (1,357 lines) introduces visual or SVG regressions | Med | Extract accessible table/summary helper cleanly into a sibling file; verify existing smoke tests and add browser snapshots in Task 24. |
| Self-hosting fonts alters layout shift / font weights in docs | Low | Match existing `Inter` and `JetBrains Mono` subsets/weights with `next/font/local` and `display: 'swap'`; verify offline build with network disabled. |
| Turbopack worker-port permission error in sandboxed environments | Low | Keep `next build --webpack` documented as fallback for restricted environments; verify standard Turbopack build in GitHub Actions CI where ports are permitted. |

## Decisions applied in Phase 1

- CLI payload ships the required source directories. Build-generated metadata comes directly from the component manifest, and the installer resolves transitive relative imports.
- The deprecated Slider and Select options retain their public types and previous behavior. Docs identify them as no-ops.
- Use shared runtime chunks per format in Phase 2 and verify both formats against the packed consumer fixtures.
- Keep the existing Lucide peer contract while validating it with clean consumers. CI uses the root workspace lockfile. Complete the lockfile and consumer documentation review in Phase 3.
- Docs resolves React types to its React 19 definitions. The root package retains React 18 build types, and docs still consumes the built package.

## Open Questions

1. **CLI source payload (`PKG-02`):** Ship the required `src/` subset directly in `package.json#files` (simpler, zero transform step) or generate a minimal `dist/registry/` payload during build (keeps `src/` out of `files` and excludes dev comments/internal metadata)?
2. **Shared runtime strategy (`PKG-03`):** Enable `tsup` `splitting: true` per format (smallest bundle, deduplicates all shared modules including `overlayStack` and `toast`) vs extracting explicit shared internal modules (`_internal/*`)?
3. **Unused props (`UI-04`):** For `Slider` (`variant`, `showValue`) and `Select` (`position`), should we implement observable behavior or deprecate them in declarations/docs?
4. **Peer dependencies & lockfiles (`PKG-05`):** Should `lucide-react` stay an optional `peerDependency` (matching `package.json`) with `AGENTS.md`/`README.md` updated, or become a direct `dependency`? Confirm whether to delete `docs/package-lock.json` and standardize on root npm workspaces.
5. **`DataTable` row identity contract (`UI-02`):** When `selectable` is enabled without an explicit `rowKey` and no `id` field exists on row data, should `DataTable` throw in dev, emit a warning and disable selection, or fall back with a documented contract?
6. **Toast store unification (`roadmap.md`):** After `PKG-03`, keep `toast` forwarding to `sonner` with its own store, or merge into a single shared notification store?
7. **Browser matrix cadence (`UI-05`):** Run Chromium/WebKit/Firefox Playwright checks on every PR, or Chromium on PR and full 3-browser matrix on nightly/release?
8. **CSP / i18n / RTL / dependency automation:** Confirm which of these lower-priority roadmap follow-ups should be promoted into Phase 3 vs deferred to Task 32's memo.
