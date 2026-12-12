# ImmersEE · Phase 10 modernization report

The three revisions build on the initial interface pass in [PR #28](https://github.com/CZKDYN/IMMERS-EE/pull/28). The previous and revised screens below are from the same route at matched widths. All comparisons use local builds and new browser profiles.

## Release lineage

| Release | Reviewed implementation | Main | Live checks |
| --- | --- | --- | --- |
| [10.1 · PR #29](https://github.com/CZKDYN/IMMERS-EE/pull/29) | `311d046` | `1d78b82` | GitHub and Workers passed. Production served `index-DyrHW1XH.js`. |
| [10.2 · PR #30](https://github.com/CZKDYN/IMMERS-EE/pull/30) | `0cc7107` | `a55aa5f` | Both checks passed. Production served `index-DMgGRQ7g.js`. |
| 10.3 | `447e3c8` | See the linked pull request for the resulting merge commit and hosted checks. | This report records local checks before publication. |

For the first two releases, the Git trees matched the reviewed heads. Chromium checked the live homepage, on-demand motor cutaway, navigation, 40-item lesson directory, transformer lab and Tutor. Phase 10.2 also checked changing the transmission voltage and retaining it after focus. The preview’s compact lab intentionally omits the desktop next-step caption. The smoke test was corrected to check for that distinction. Production reported hybrid generation. Browser checks did not send student questions to production.

## What changed

1. [Visual identity, comparisons and measurements](../phase-10-1/REVIEW.md). The homepage introduces a real equipment preview with explicit 3D loading. Navigation, search, lessons and categories share the updated type, spacing, theme and keyboard conventions.
2. [Lesson and lab comparisons](../phase-10-2/REVIEW.md). Direct lesson sections and a focus control keep the current model and readings mounted. Shared equipment lighting, camera fitting, labels, scientific controls, lab steps and print styles were refined. Both Tutor presentations make context, calculations and supporting sources easier to read.
3. My Learning now links to the relevant saved sections and identifies the current experiment step. Calculator topic filtering preserves the active form. Pathways show completion and the next unfinished lesson. Glossary definitions have subject and model context even on a cold page load. About explains scope and review status, Support distinguishes proposals from existing services and Feedback explains local storage. Upcoming categories, missing routes, page errors, loading and footer navigation offer clearer next steps.

| View and width | Phase 10.2 | Phase 10.3 |
| --- | --- | --- |
| dashboard · 1440 | [Before](screens/baseline-dashboard-1440.png) | [After](screens/updated-dashboard-1440.png) |
| calculator · 390 | [Before](screens/baseline-calculator-390.png) | [After](screens/updated-calculator-390.png) |
| sequence · 390 | [Before](screens/baseline-sequence-390.png) | [After](screens/updated-sequence-390.png) |
| glossary · 1440 | [Before](screens/baseline-glossary-1440.png) | [After](screens/updated-glossary-1440.png) |
| feedback · 390 | [Before](screens/baseline-feedback-390.png) | [After](screens/updated-feedback-390.png) |
| missing · 390 | [Before](screens/baseline-missing-390.png) | [After](screens/updated-missing-390.png) |

## Scope and verification

The [lesson registry audit](../phase-10-2/inventory.json) covers five active and seven upcoming categories, all 40 lessons, 26 equipment integrations with 29 models, 14 scientific benches, 10 guided experiments, 26 component assessments and 11 links to nine formula explorers. The five pathways, 24 calculators and 30 glossary terms use existing educational content. The implementation preserves Blender files, equations, local record formats and the Tutor service.

- ESLint, app and Worker type checks, production build, dependency audit (zero reported vulnerabilities), 782-passage corpus validation, all 63 Tutor tests and Wrangler dry run passed. The controlled follow-up matrix covers 40 × 3 × 4 = 480 English, Filipino and Taglish follow-ups.
- Browser checks covered navigation, lazy loading, direct lessons and quizzes, search, theme persistence, bookmarks, import/export/reset, attempts, saved labs, feedback, printable PDF and CSV. Calculator tests verified numerical examples, validation, reset and conversion methods. The new topic test accounts for all 24 tools and verifies input retention. Its first draft read the glossary before URL updates committed. The final test waits for the restored list.
- All 29 equipment assets passed the mobile catalog. Camera, touch, selection, callout separation, inspection, fullscreen, reset and WebGL fallback were exercised. Scientific checks included waveform and energy balance, controlled parameter changes, generator readings and the nine formula explorers. Component assessments covered metadata, feedback and a WebGL picking check.
- Embedded reference answers, lab context, automatic hybrid fixtures, citation disclosure, language handling, saved history, opt-out, keyboard focus, retry, service unavailability and private routes were tested locally. Provider and billing configuration are unchanged.
- Direct navigation covered 155 distinct URLs twice, at 430 px in light mode and 1280 px in dark mode. Each returned a heading without page errors or root overflow, including unavailable report states in a fresh session. The separate reflow suite passed 301 combinations across 320, 360, 375, 390, 414, 430, 480, 768, 844 landscape, 1024, 1280, 1440 and 1920 px. Browser interaction checks ran in Chromium, Firefox and WebKit at 390, 768 and 1440 px, including keyboard activation. WebKit used explicit focus.
- Axe with WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags returned no violations across 20 representative pages in each of two configurations, dark desktop and light phone. Automated checks marked some contrast, ARIA and label matching cases incomplete. Verify them with assistive technology and human judgment. These results do not certify conformance.

## Performance

| Metric | Before 10.1 | 10.1 | 10.2 | 10.3 |
| --- | ---: | ---: | ---: | ---: |
| Entry JS gzip, kB | 176.38 | 177.39 | 177.41 | 177.45 |
| Entry CSS gzip, kB | 8.65 | 9.58 | 9.58 | 9.69 |
| Three.js gzip, kB | 147.77 | 147.77 | 147.77 | 147.77 |
| Default motor image, bytes | 188,854 | 126,764 | 126,764 | 126,764 |

The initial motor AVIF keeps the WebP alternative. Calculator, dashboard and glossary code stays route-loaded. Three.js and model downloads remain deferred on unrelated pages. The 43 existing packed assets total 18,119,858 bytes compared with 58,217,860 bytes for the originals. All 42 bench samples (14 at each of three widths) measured zero additional draws in a 180 ms idle window. Local navigation to equipment averaged 1,113 ms, ranging from 871 to 2,245 ms under concurrent load. Treat timing differences as machine-dependent.

### Mobile loading investigation

With 100 ms emulated latency and 375,000 bytes/s throughput in a 390 × 844 window, the footer first appeared under the loading indicator, then moved below the screen. The trace attributed about 0.211 layout shift to the footer. The pending route now reserves the full small viewport height (100svh), keeping the footer below the fold. These are individual software-rendered samples with variable host load.

| Route | Initial CLS | Final CLS | Final viewer ready | Additional frames in 250 ms idle |
| --- | ---: | ---: | ---: | ---: |
| DC motor | 0.211 | <0.001 | 5.65 s | 0 |
| Electrical transmission | 0.211 | 0 | 5.29 s | 0 |
| Introduction to inverters | 0.211 | 0 | 4.10 s | 0 |

A supplemental mobile reset check initially failed on the breaker. Before and after had four identical projected anchors. One of 466,440 screenshot pixels differed by a single channel level. The corrected test uses the existing exact projected-anchor comparison for the breaker and still requires visible orbit and reset changes. The nine-model sweep passed. A local Wrangler watcher served temporary 404 responses when Vite replaced its output directory. Restarting the local Worker against the rebuilt assets restored routing. All four affected checks passed on rerun. The full route matrix preceded the final loading-height adjustment. The targeted rerun covered mobile performance, camera poses, study tools and the shared navigation suite.

Across three fresh, unthrottled, local Chromium sessions per page at 390 px, median largest contentful paint changed from 176 to 164 ms on the home route, 424 to 420 ms on My Learning, 416 to 424 ms for calculators and 412 to 416 ms for the glossary. All four medians for layout shift were zero. No Three.js or GLB requests occurred in those four routes. The small timing differences are within expected local variability. Fonts remained at 266,452 bytes in the entire build. Summed JS gzip grew from 518,311 to 519,835 bytes and CSS gzip from 36,479 to 37,574 bytes across all chunks.

[Recorded local checks](checks.json) lists 38 browser runs, including the mobile benchmark, and seven build, type, corpus, test, audit and dry-run checks. The mobile reflow scan, registry crawl and accessibility inspection supplement functional tests. Historical equipment scripts that require explicit model IDs and comparison scripts that need separate historical builds were excluded from this count.

## Acceptance limits

These are browser and software-rendering results. They cannot predict physical phone GPU limits, real keyboard occlusion, Safari on iOS, thermal behavior or field Core Web Vitals. Retest on physical Android, iPhone, tablet and laptop devices over varied networks. Check keyboard, screen reader, contrast and text scaling manually. Qualified instructors should independently review the scientific simplifications, assessment explanations and multilingual grounding. No student results or endorsements are implied. See the [evaluation guide](../../PRELIMINARY_EVALUATION_GUIDE.md).

The local evidence root is `BLENDER 3D/Phase 10 - UI UX Modernization`. Open `10.3/index.html` for comparisons, with logs and metrics under `10.3/reports` and sample synthetic PDF/CSV under `10.3/sample-report`. Screenshots in this repository are documentation assets, outside the production asset directory.
