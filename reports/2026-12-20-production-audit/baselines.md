# Phase 3 bundle and consumer baselines

Measured with Node 24.18.0, esbuild 0.28.2, and the offline Next.js 16.4.6 Webpack build. Consumer measurements include minified ORYN and its runtime utilities, with React and React DOM supplied by the host. Docs measurements sum unique initial script and stylesheet references per route, gzip each asset individually, and exclude fonts and later navigation.

| Consumer | JS bytes | Gzip JS bytes | Gzip JS budget |
| --- | ---: | ---: | ---: |
| Button subpath | 32,215 | 10,646 | 12,000 |
| Dialog subpath | 53,754 | 16,874 | 18,000 |
| Root and subpath overlay imports | 56,112 | 17,666 | 25,000 |
| Chart subpath | 54,632 | 17,428 | 30,000 |

All four fixtures loaded the same compiled CSS, **68,851 minified bytes / 11,928 gzip bytes**. The gzip CSS budget is 15,000 bytes. The isolated release tarball measured **1,190,049 compressed bytes / 6,143,557 unpacked bytes**, with a 1,600,000-byte compressed budget. The release script starts from an empty output directory. A sentinel placed in the local development output did not appear in the isolated tarball.

| Docs route | Initial JS bytes | Initial gzip JS bytes | Initial gzip CSS bytes |
| --- | ---: | ---: | ---: |
| Home | 725,910 | 222,332 | 20,524 |
| Getting started | 1,326,532 | 443,165 | 20,524 |
| Button docs | 2,098,029 | 621,441 | 20,524 |
| Chart docs | 2,098,029 | 621,441 | 20,524 |
| Examples | 1,414,105 | 466,282 | 20,524 |

Button and Chart load the same route payload. Component docs import a combined examples registry, so per-component lazy loading is a measurable optimization candidate. Keep the new workflow recipes independently loaded and measure the initial examples route again after adding them.

Run a production docs build, then `node scripts/measure-bundles.cjs`. Set `ORYN_CHECK_BUDGETS=1` to enforce the consumer, stylesheet, and package thresholds. The docs numbers are a comparison baseline because route payloads depend on the Next.js bundler.

## Phase 4 follow-up

The examples index now loads the code viewer on demand and links to two independently loaded workflow routes. Its initial gzip JavaScript decreased from 466,282 to 240,526 bytes, a reduction of about 48%. The consumer, CSS and isolated package budgets all still passed.
