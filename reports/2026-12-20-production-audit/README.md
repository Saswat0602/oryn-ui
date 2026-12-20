# ORYN UI production readiness audit

**Snapshot** December 20, 2026 · `oryn-ui@3.2.6` · commit `600042d` · 76 registered components.

The findings below describe the audit snapshot. The five remediation phases are recorded in the [task checklist](../../tasks/todo.md). The [extension decisions](extension-decisions.md) capture follow-up work.

ORYN UI is an npm-distributed React component library with its own interaction primitives, grouped and individual imports, a token-based stylesheet, a source-copy CLI, and a Next.js documentation app that consumes the compiled workspace package. The component catalog already covers the building blocks for enterprise dashboards and AI interfaces.

**Recommendation** Fix the package and import boundaries before expanding the public API. In parallel, design two original docs recipes using existing components. Start with an analytics dashboard and an agent workspace.

| Priority | Finding | Evidence |
| --- | --- | --- |
| P0 | Top-level TypeScript metadata points to a missing file | Root build succeeded. Publint rejected `dist/index.d.mts`. The build emitted `index.d.ts` and `index.d.cts`. |
| P0 | Published source-copy CLI cannot copy a component | The package includes the executable and excludes its source inputs. An extracted-tarball dry run printed “Source file missing” and exited successfully. |
| P1 | Compound APIs can fail across entry points | Rendering root `Dialog` with subpath `DialogTrigger` threw a context error. The subpath-only control rendered successfully. |
| P1 | Root lint is red and absent from CI | 10 errors and 57 warnings. Typecheck, 88 tests, root build, manifest, and docs lint passed. |
| P1 | Overlay coordination and table row identity need regression coverage | Source review found independent Escape and scroll-lock effects, and an index fallback for selectable rows after reordering. |
| P1 | Docs production verification is incomplete | Turbopack hit a worker-port permission error. Webpack compiled and then exposed a React type-resolution failure. |
| P2 | Bundle and docs overhead lack measured consumer budgets | The local dry-run tarball was 3.95 MB compressed. Docs production build fetches two fonts at build time. |

- [Engineering findings and verification](engineering-findings.md)
- [Six-library benchmark and adoption opportunities](ecosystem-benchmark.md)
- [Prioritized implementation roadmap](roadmap.md)
- [Phase 3 bundle and consumer baselines](baselines.md)
- [Extension decisions](extension-decisions.md)

The audit covers the npm package and the docs app. The recommendations identify where each change belongs. Findings are based on repository inspection, targeted runtime checks, and public vendor sources. Browser accessibility, mobile GPU behavior, and production route payloads remain validation work.
