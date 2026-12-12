# Phase 10 review record

The branch starts at `b74309ec2ed8323a77e8c7d35cb2396ed32bccee` on main, including Phase 9.4. This is a review build. The application changes are confined to presentation, directory controls, progress display and route loading. No dependency, Worker, billing, AI policy, educational formula, GLB or storage schema changes.

## Review screens

| Screen | Phase 9.4 | Phase 10 |
| --- | --- | --- |
| Home, desktop | [Before](screens/before-home-1440.png) | [After](screens/after-home-1440.png) |
| Home, phone | [Before](screens/before-home-390.png) | [After](screens/after-home-390.png) |
| DC motor, desktop | [Before](screens/before-lesson-1440.png) | [After](screens/after-lesson-1440.png) |
| Experiment, phone | [Before](screens/before-lab-390.png) | [After](screens/after-lab-390.png) |

The comparison screens use static previews for reproducibility. [An interactive model capture](screens/interactive-1440.png) shows the selected commutator, callouts and docked Tutor with WebGL enabled. The local Phase 10 evidence folder contains a comparison gallery, checkpoint captures, tablet and light-theme views, real browser test output and a sample synthetic report. These review screens are outside the deployed app assets.

## Verified locally

| Area | Evidence |
| --- | --- |
| Build | ESLint, TypeScript, Vite production build, corpus check, 63 of 63 AI tests and Wrangler dry run passed. npm audit reported zero known vulnerabilities. |
| Content | 40 active lessons, five active and seven upcoming categories. Corpus check found 159 documents and 782 passages. The new directory test decoded all 40 previews and checked 26 equipment and 14 simulation results. |
| Navigation and storage | Search, keyboard navigation, dropdown dismissal and focus, direct routes, 404 handling, saved bookmarks, progress migration, repeat quiz attempts, import/export, reset and dashboard pathways passed. |
| Layout | 267 route and viewport combinations across 12 sizes from 320 to 1920 px including a short landscape viewport. No document overflow. Separate lesson layout testing covered all 40 lessons at 390 and 1440 px plus representative intermediate and small widths. |
| Accessibility | axe-core 4.14.1, WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags, 14 routes in dark desktop and light mobile layouts. Corrected eight visible-name mismatches per theme. Repeat scans reported zero automated violations in 28 page states. Keyboard, reduced-motion, touch and focus checks ran separately. |
| Engines | Playwright Chromium 159, Firefox 159 and WebKit 27.2 at 390, 768 and 1440 px passed keyboard activation, model and camera checks. WebKit used explicit focus for activation. |
| WebGL | Mobile catalog exercised all 29 equipment files, three poses, selection, isolation and reset. Additional tests covered raycasting, callout collisions, animation, camera gestures, fullscreen, theme and static fallback. The individual equipment fixture was rerun with its required lesson ID `dc-motor`. |
| Simulations | All 14 benches passed at 390, 768 and 1440 px. All retained a poster, station selector and readings without WebGL. Scientific tests covered waveforms, energy balance, measurement uncertainty, input changes, playback and reset. |
| Experiments and tools | Ten guided experiments, component assessments, draft isolation, historical attempts, CSV data, print layout, a one-page sample PDF, 24 calculators, formula explorers, glossary and study tools passed. |
| Tutor | Reference responses on all 40 lessons and 10 labs, nine distinct formula explorers, citations, selected-component context, immutable retry, long threads, history, keyboard, mobile drawer and source restoration passed. Local fixtures covered automatic hybrid selection, opt-out, language, topic continuity and provider failure. No live inference was requested. |

Tests used local production builds during the checkpoints. The final pass repeated build checks, directory interactions, curriculum navigation, engine coverage, layout, mobile interaction, model catalog, guided laboratory and automatic Tutor checks after the directory was split out of the entry bundle. The older generic machine and equipment runners require explicit legacy IDs and their empty runs are excluded from coverage.

## Asset and runtime comparison

| Metric | Phase 9.4 | Phase 10 |
| --- | ---: | ---: |
| Main JavaScript, Vite gzip | 175.81 kB | 176.38 kB |
| Three.js, Vite gzip | 147.77 kB | 147.77 kB |
| Home resources including offscreen images | 493,365 B | 656,851 B |
| Homepage WebGL canvases before inspection | 0 | 0 |

The main bundle increased by 0.57 kB compressed. The homepage grew by 163,486 bytes, mostly from the higher-detail existing motor illustration. The resource measurement sums browser resource entries with lazy images forced to decode on a fresh local homepage. It excludes the HTML document and is not a network speed or first-paint benchmark. Inspection still defers the GLB and Three.js. All 42 bench samples registered zero draw calls in their 180 ms idle windows.

## Reproduction and boundaries

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm run ai:corpus:check`, `npm run test:ai`, `npm run build`, `npm audit` and `wrangler deploy --dry-run`. For browser tests set `BASE_URL` to the locally served build and `CHROMIUM_PATH` to a compatible executable. Use a local reference-only Worker with no remote AI binding and a separate disabled local Worker for `DISABLED_URL` in the AI browser suite. The hybrid tests use fixtures. Run `node tests/modernization-flow.mjs`, `node tests/mobile-accessibility-layout.mjs`, `node tests/mobile-accessibility-interactions.mjs`, `node tests/mobile-equipment-catalog.mjs` and `node tests/cross-browser-flow.mjs` for focused regression coverage.

The accessibility sweep used the home, modules, explore, machines directory, DC motor, transmission, Tutor, dashboard, calculators, lab directory, transformer lab, pathways, glossary and transformer quiz routes. Scan after loading with WebGL disabled. Inspect keyboard and screen-reader use separately. Automated scans do not certify WCAG conformance. Physical devices, assistive technology review, sustained performance on low-end GPUs and real network timings remain unverified. Browser PDF output can vary by print engine.

## Checkpoints

| Phase | Commit | Work |
| --- | --- | --- |
| 10.1 | `077f79e` | Shared design system |
| 10.2 | `f79d875` | Homepage and navigation |
| 10.3 | `6fdba7b` | Directory |
| 10.4 | `eedb353` | Lesson workspace |
| 10.5 | `fcae053` | Laboratory |
| 10.6 | `3f28247` | Tutor |
| 10.7 | `75ceab6` | My Learning and calculators |
| 10.8 | This review commit | Accessibility fixes, lazy loading, regression tests and evidence |

See the [interface guide](DESIGN_SYSTEM.md) for design tokens and the page inventory.
