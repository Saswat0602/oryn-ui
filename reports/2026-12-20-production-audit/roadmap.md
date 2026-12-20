# Production hardening and rollout

| Phase | Work | Completion evidence |
| --- | --- | --- |
| 1. Restore release checks | Fix the declaration path and packed CLI payload. Add source-copy fixture, root lint gate, and strict lockfile installs. Use unique temporary directories for fixture runs. | Publint and packed CLI pass. Root lint has zero errors and warnings. CI and release validate the same package artifact. |
| 2. Stabilize the shared runtime | Make compound and shared state exports resolve consistently within each ESM/CJS graph. Wire overlay ownership for Escape, focus and scroll. Address DataTable identity and chart data access. | Mixed-entry SSR and hydrated tests pass. Nested overlays close one at a time. Selection stays bound to records after reordering. Charts expose accessible labels and values. |
| 3. Establish consumer baselines | Verify React 18/19, Tailwind 3/4 and compiled-CSS usage in packed consumer fixtures. Resolve docs React type resolution, remove the build-time font network requirement and simplify build freshness. Measure actual consumer payloads and docs routes. | The supported matrix is documented and runnable. Docs builds from a clean checkout with committed fonts and preinstalled dependencies. Track initial gzip JS/CSS, build time and install size against a recorded baseline. |
| 4. Ship two original recipes | Build the operations dashboard and agent workspace. Apply verified motion presets and add a configurable preview to one recipe. | Both examples work with keyboard, touch, reduced motion, light/dark and narrow viewports. Code samples run with the packed package. Use mock data for loading, empty, error/retry, and completion states. |
| 5. Evaluate extension points | Generate registry metadata and pilot one composable filter toolbar or chart comparison feature. Assess glass and optional chart adapters separately against performance and user demand. | Every public item has a validated docs entry and dependency list. Local usage data or repeated recipe needs justify a new API. Experiments have isolated entry points and measurable acceptance checks. |

## Status of the earlier roadmap

| Area | Implemented in the current tree | Remaining work |
| --- | --- | --- |
| Core and forms | Shared primitives, composable forms, Kbd, Spinner, PasswordInput, NumberInput, ButtonGroup, InputGroup, MultiSelect and EmptyState exist. | Verify public props and extend keyboard, hydration and forced-colors coverage. |
| Workflow and data | DateRangePicker, TimePicker, Stepper, FileUpload, StatCard, Timeline, Banner, TreeView, and DataTable virtualization exist. | Fix table row identity and chart data access. Validate internationalized date and number presentation, translated labels, RTL layouts, and narrow-screen reflow. |
| Agent UI and notifications | PromptInput, MessageBubble, ReasoningDisclosure and ToolCallCard exist. Toast forwards events to Sonner and retains its own state. | Ship a complete agent workspace example. Test notification delivery across entry points and decide whether to consolidate the stores while preserving existing APIs. |
| Tooling and docs | Compiled ESM/CJS, client directives, token CSS, a theme builder, package-manager install tabs, unit tests and release workflows exist. | Resolve the packed types and installer failures, complete browser and visual regression coverage, and verify full docs production builds. |

Keep lower-priority follow-ups scoped to evidence. Check strict CSP compatibility in a consumer fixture where required, review dependency update automation, and evaluate new catalog items through the workflow examples before scheduling public APIs.

## First implementation sequence

1. Repair package types and prove the fix from a fresh tarball in both TypeScript module-resolution modes.
2. Repair CLI payload and exit status. Test the executable outside the workspace with a no-write dry run and an actual copy.
3. Add mixed-entry tests before changing the build graph. Preserve existing package subpaths and React client directives.
4. Resolve root lint and put the checks into CI. Add behavioral tests alongside overlay and row-identity fixes.
5. Build the dashboard example once stable selection and chart accessibility are ready. The agent-workspace recipe can be designed from existing components while package work is underway.

Use the full repository verification pipeline before a commit, tag or push. Include the packed integration suite and root lint as acceptance checks for this roadmap. No version bump or release is required for the audit itself.
