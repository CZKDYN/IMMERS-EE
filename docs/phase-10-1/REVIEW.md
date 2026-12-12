# ImmersEE · Phase 10.1 visual identity review

This is the first of the three briefs supplied after PR #28. The baseline is the deployed tree at `551f724`. The implementation and regression test are in `78287fa`. The [design system](../phase-10/DESIGN_SYSTEM.md) records the current tokens, interaction patterns and breakpoints.

## Screen comparisons

| Screen | Released version | Proposed revision |
| --- | --- | --- |
| Homepage · 1440, dark | [Before](screens/baseline-home-1440-dark.png) | [After](screens/updated-home-1440-dark.png) |
| Homepage · 768, light | [Before](screens/baseline-home-768-light.png) | [After](screens/updated-home-768-light.png) |
| Homepage · 390, dark | [Before](screens/baseline-home-390-dark.png) | [After](screens/updated-home-390-dark.png) |
| Directory · 1440, light | [Before](screens/baseline-modules-1440-light.png) | [After](screens/updated-modules-1440-light.png) |
| Categories · 390, light | [Before](screens/baseline-explore-390-light.png) | [After](screens/updated-explore-390-light.png) |

The local gallery adds both themes for four routes at 360, 390, 768, 1024, 1440 and 1920 px. It also includes full-page home comparisons at 390, 768 and 1440 px. All 54 comparison pairs decoded. The local production-build baseline uses the same tree as PR #28. Live homepage captures at 390, 768 and 1440 px are stored separately.

## Changes by destination

- **Shared header.** [Learn](screens/menu-1440.png) groups categories, modules and pathways. Tools groups calculators and glossary. Search, the slash shortcut, theme, My Learning, About and mobile links remain available. Escape returns focus to the button. Tabbing or tapping outside now closes an open menu.
- **Homepage.** The labeled induction motor remains a static image until inspection. Registry data supplies the four curriculum totals. Category tiles include completion counts for returning learners. The [3D lesson picker](screens/featured-390.png) offers one real render for each active category. No automatic cycling or live model loading occurs in the picker.
- **Lab, Tutor and tools entry points.** The [sample panels](screens/showcases-1440.png) link to the existing ideal-transformer experiment and Tutor. The chart uses the ideal turns-ratio relationship at a fixed 1 pu primary peak. Its two trials are illustrative, separate from saved observations. The Tutor panel shows example questions and does not send requests. The page also links to calculators, glossary and pathways, explains how to study and distinguishes upcoming content from the active library.
- **Explore and category pages.** Cropping and vertical rhythm use the common card treatment. Category progress uses local quiz records. All seven upcoming categories keep their availability rules.
- **Modules.** The [resume shortcut](screens/resume-390.png) selects the latest visited lesson without a quiz result. New learners have a compact motor suggestion on larger screens. The directory distinguishes new, in-progress, completed and bookmarked records. Descriptions and previews come from the existing curriculum. No estimated completion times are added.

## Performance

| Resource or behavior | Released | Proposed |
| --- | ---: | ---: |
| Main JS, Vite gzip | 176.38 kB | 177.39 kB |
| Main CSS, Vite gzip | 8.65 kB | 9.58 kB |
| Three.js, Vite gzip | 147.77 kB | 147.77 kB |
| Motor artwork | 188,854 B WebP | 126,764 B AVIF |
| Home resource bodies, all default images decoded | 656,851 B | 573,933 B |
| WebGL canvases and GLB requests before inspection | 0 | 0 |

The AVIF export keeps the original 1380 × 920 dimensions. The WebP remains available through the picture element. The export used Sharp 0.34.5 outside the application with quality 68, effort 6 and 4:4:4 chroma. The project dependency graph is unchanged. Only the selected lesson render is mounted. Local Chromium measured 82,918 fewer bytes (12.6%) across resource entries after decoding default homepage images. Measurements exclude the HTML document, alternate lesson choices and interactive inspection. These are size comparisons, not field speed or Core Web Vitals estimates.

## Verification

| Check | Result |
| --- | --- |
| Static and packaging checks | ESLint, browser and Worker TypeScript checks, production build and Wrangler deployment dry run passed. npm audit reported zero known vulnerabilities. |
| Discovery and saved learning | Search and keyboard navigation, archive restrictions, all 40 thumbnails, 26 equipment and 14 simulation filters, bookmarks, latest unfinished lesson, category counts, quiz attempts, migration, export, import and reset passed. |
| Browser coverage | Chromium 159, Firefox 159 and WebKit 27.2 passed the existing checks at 390, 768 and 1440 px. WebKit activation used explicit focus. The expanded directory suite passed at 390, 820 and 1440 px. |
| Responsive coverage | All 48 compared states fit the document. A separate 22-width sweep passed at 320–1920 px, including breakpoints. The 12-viewport suite reported no overflow in 267 route and viewport combinations. All 40 lesson layouts were exercised at 390 and 1440 px. |
| Accessibility | axe-core 4.14.1 checked 14 routes in dark desktop and light mobile states with WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags. Zero automated violations in 28 scans. Focus return, tabbing away, menu dismissal, keyboard search, touch, reduced motion and WebGL fallback were checked separately. |
| Preserved destinations | All ten guided experiments, component assessments, pathways, glossary, 24 calculator tools, mobile model and bench controls, and local progress tests passed. |
| Tutor | All 63 automated tests passed. The corpus check covered 782 passages. Controlled hybrid fixtures verified topic handling, citations, reference-only preference and reload. No production inference was needed. |

Run the existing npm scripts for lint, typecheck, build, AI tests and corpus checks. With a local reference Worker serving the build, set `BASE_URL` and `CHROMIUM_PATH`, then run `node tests/modernization-flow.mjs`, `node tests/curriculum-flow.mjs`, `node tests/progress-flow.mjs`, `node tests/cross-browser-flow.mjs` and both mobile accessibility scripts. The final menu adjustment was followed by new screenshots, browser checks, the accessibility scan and a fresh build and dry run.

An initial screenshot command ran during a build and was repeated once the output was ready. The first Tutor test run skipped a PDF case until the local Poppler tools were added to the process path. The completed run had no skips. A width check detected overhanging custom hints on the search and theme buttons. Native hints now avoid that issue. Automated checks do not certify accessibility, physical device behavior or educational accuracy. Hardware, assistive technology and independent instructor reviews remain outstanding.

No models, simulation logic, lab data, assessment content, Tutor provider settings, usage policies, Worker configuration or billing were changed. The learning workspace and final product refinement briefs are separate approval-gated work.
