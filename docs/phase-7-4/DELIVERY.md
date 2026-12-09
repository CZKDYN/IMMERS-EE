# Phase 7.4 delivery report

All 14 scientific activities now pair their interactive figures with selectable Blender equipment. Local acceptance passed on the production build served by Wrangler. The unchanged lesson routes, controls and readouts let students compare the physical representation with the scientific result. [Per-lesson interactions, files, sizes and results](INVENTORY.md)

## Recovery and changes

The development branch began at the Phase 7.3.1 merge `6e7ab61`. The curriculum audit and shared bench landed in `ee4b2d3` and `c9e3de1`. Batches B, C and D landed in `f822c34`, `f095c6f` and `ceb6122`. At `b18bb4a`, all 14 masters, exports, website integrations, studio previews and Tutor readings already existed. The interrupted worktree contained the tablet top-view framing fix and a test-file whitespace edit.

Recovery verified the Blender MCP connection and compared the published GLBs with the saved exports. All 14 hashes matched. The existing Blender re-import reports identify teaching nodes and triangle counts. The versioned source library and earlier revisions remain available locally. The topology, signal traces and appearance of the stored models were reviewed without regenerating the masters.

Commit `36a0bc6` completes the tablet framing correction, selected-station leader lines, edge-aware callouts and workspace fullscreen. Browsers with an unavailable fullscreen API can expand the bench in the page. Desktop and touch regressions cover camera gestures and controls. Commit `864f164` exercises all 14 scientific lessons when WebGL is unavailable.

## Validation results

| Check | Result and scope |
|---|---|
| Application build | ESLint, TypeScript client and Worker projects, production Vite build and corpus consistency passed. The existing vendor split produced a 582.00 kB Three.js chunk (147.77 kB gzip) and a 560.86 kB entry chunk (173.86 kB gzip). |
| Cloudflare | Wrangler 4.171.0 dry run read 354 static files. The Worker measured 428.44 KiB, or 76.98 KiB gzip. Bindings were ASSETS and AI_TUTOR_MODE set to reference. The local settings endpoint returned `mode: reference` and `generation: false`. Wrangler reported an available CLI update. |
| Bench interactions | 42/42 browser cases passed across 14 lessons at 1440, 768 and 390 CSS pixels. Each exercised station selection and description, raycast picking, parameter changes, camera presets, orbit, pan, zoom, fullscreen entry/exit, reset, overflow and lightweight view. The cases completed without an uncaught page error. |
| Mobile and accessibility | A separate 390 × 844 emulated touch run exercised two-finger pinch, one-finger orbit, reset, numeric and slider synchronization, playback, pause and the collapsible scientific diagram. The bench matrix used reduced motion. Existing keyboard and responsive-layout suites also passed. |
| Software fallback | With WebGL context creation disabled, 14/14 lessons loaded the studio poster, showed station information and retained their scientific readings, with zero GLB requests. Switching to lightweight view after successful 3D loading also passed all 42 matrix cases. |
| Scientific behavior | The nine power/protection and five instrumentation/renewables activities passed at 1440 and 390 px. Checks covered scenarios, trace samples, path changes, energy balance, playback and reset. The Node suite compared server/client readings across enumerated choices and numeric boundaries. |
| Tutor | 31/31 Node tests passed, including PDF extraction. The checked corpus has 159 documents and 782 passages, including 39 station descriptions. Browser suites exercised captured context, direct answers, citations, retry, persistence, composer and mobile layout in Reference Mode. |
| Curriculum and learning records | Five active categories, seven archived categories and 40 lesson routes passed inventory/navigation checks. Desktop and phone layouts covered all 40 routes. Component assessments covered 26 equipment lessons. Existing equipment suites exercised GLBs, supported poses and fallbacks. Ten guided labs, nine formula explorers, 24 calculators, local progress and report exports passed. The retained transformer sample includes a PDF and CSV. |
| Browser coverage | Chromium ran the complete bench matrix. Separate Chromium, Firefox and WebKit regression runs covered representative app navigation, keyboard interaction, model and camera checks across three widths. Layout regressions included widths from 360 to 1920 px. |

An early generic equipment runner invocation omitted its required lesson argument. The per-equipment runs supersede it. The initial circuit-breaker check also failed during build-directory turnover. Its isolated release run passed both widths and decoded all three fallback images. Earlier tablet and touch test failures led to a camera framing correction and checks of the actual rendered canvas after each gesture. The retained logs include those earlier attempts.

## Scientific spot checks

- Transmission uses normalized unit input power. At 2 pu sending voltage the current is 0.5 pu, line loss is 0.15 pu and received power is 0.85 pu.
- Selective protection leaves one of two branches supplied. Common interruption leaves zero. The teaching path and numerical branch count agree.
- At 20 fictional input units the solar, wind and geothermal examples produce 6, 10 and 12 useful units respectively. Useful output plus the remainder equals the input in every tested case.
- Current sample four reads 1.3 A. A one-unit instrument bias shifts the sample mean by one unit while preserving sample spread and standard error.
- At the tested cursor, the dip reads 0.318 pu and interruption reads zero. The ideal AC inverter reaches 0.8 pu at the tested positive peak. The station explanation uses the captured cursor and scenario.

## Measured loading and rendering

All bench GLBs together occupy 17,211,672 bytes. Individual files range from 455,932 to 2,040,600 bytes. Each tested route requested one GLB. Station, scenario and camera changes reused that asset. Each paused, visible bench recorded zero indexed WebGL draws during its 180 ms sample. Offscreen and hidden-document checks gate the renderer. Unmount aborts the load and disposes listeners, geometries, materials, textures, controls and renderer resources.

| Chromium viewport | Local navigation to ready equipment, min / median / max |
|---|---|
| 1440 px | 878 / 914 / 1331 ms |
| 768 px | 878 / 898.5 / 964 ms |
| 390 px | 872 / 899.5 / 975 ms |

The timer includes navigation, scrolling the lazy bench into view and waiting for its ready state. Each width used one browser page and 14 successive direct route loads, with local networking and browser caching. These figures describe this run only. The two-animation-frame wait in the raw results measures scheduling, not sustained playback FPS. [All 42 measured cases](benchmarks.json)

## Visual inspection

The 14 native studio previews and 42 integrated captures show the equipment, terminals, paths and selected-station callout in context. In the checked default framing, the models fit the viewport and the selector, readout and Tutor link remain accessible. The denser branch benches and the four-stage overview use smaller in-scene text on phones. Selection exposes the full description and reading below the canvas, and pinch or fullscreen allows closer inspection. The studio material finish and scale are consistent across the benches. Relay curves, plant thermodynamics, transient voltages and installation details are outside these models' scientific scope. [Per-lesson limits](INVENTORY.md)

The comparison sheets place the previous scientific activity beside the new equipment bench. The original scientific diagram is still available in each integrated activity.

- [Transmission, distribution and protection](comparison-1.webp)
- [Power systems, generation, power quality and bonding](comparison-2.webp)
- [Faults, measurements and geothermal energy](comparison-3.webp)
- [Renewable conversion and inverters](comparison-4.webp)

## Readiness and evidence

Local acceptance supports owner review of this branch. Physical Android and iOS devices, sustained thermal and battery behavior, field-network latency and independent electrical engineering review remain outstanding. Hosted checks and preview availability are tracked on the pull request. Production release requires owner approval. [Proposed 7.4.1 priorities](ROADMAP.md)

The native root documented in the inventory contains `Validation_Reports` with release, browser and Blender logs, `Preview_Renders` with the full-size images, and `Development_Checkpoints` with the accepted revisions. To reproduce the browser checks against a local release Worker, set `BASE_URL` and `CHROMIUM_PATH` and run the scripts below from the checkout. Set `BENCH_RESULT` to retain measurements and `IMMERSEE_BENCH_OUTPUT` to retain screenshots.

```sh
node tests/hybrid-laboratory-flow.mjs
node tests/hybrid-touch-flow.mjs
node tests/hybrid-fallback-flow.mjs
```
