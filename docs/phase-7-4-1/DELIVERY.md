# ImmersEE Phase 7.4.1 delivery

The review branch contains 29 equipment GLBs for 26 lessons and 14 scientific benches. The 43 revisions cover 40 active lessons across five categories. The comparison baseline is Phase 7.4 at `7177c9d` (PR #19).

## What changed

Original node hierarchies, pivots, component IDs and animation channels carry forward. Surface details attach to the existing mesh primitives, so bolts, vents, shaft journals and connectors follow the correct component through a pose change. The material pass adjusts metalness and roughness for painted enclosures, electrical steel, copper alloys, ceramics and insulation. Each asset has a separate versioned editable scene, GLB, component or station metadata, quality record and rendered preview.

On applicable equipment the learner can make an enclosure translucent and select through it, isolate a component, return to the full machine, and ask the reference Tutor about the selected part. For example, isolating the DC motor commutator retains its component citation. Benches use studio reflections, contact shadows, and direction indicators aligned with the modeled paths. Contact blades track the logical supply state in the protection examples. The scope cursor, trace and numerical readout follow the lesson clock.

## Scientific checks

The existing calculations drive the equipment. Regression coverage includes induction speed and slip, transformer ratios, line losses and received power, normalized distribution, protective isolation, power-quality disturbances, uncertainty and conversion balances. The geothermal lesson distinguishes useful heat from electric generation. The inverter display follows its DC or ideal AC trace. Flow markers illustrate direction, and conceptual protection examples show the condition selected in the lesson. Their timing does not specify real equipment trip settings.

## Inventory and visual comparisons

Each comparison shows the previous desktop viewer, the revised desktop viewer, a revised phone-width viewer and the Blender studio pose. The 11 sheets cover all 43 assets. In the comparison, new end-shield fasteners are visible on the motors, the relay has a vented cover, and the darker benches show their conductors and station boundaries more clearly. The phone images preserve the main callouts; the station selector provides full-sized readings where lettering on a wide bench is small. Full-resolution captures and studio PNGs are saved locally.

| Category | Equipment GLBs | Benches | Comparison sheets |
| --- | ---: | ---: | --- |
| Electrical Machines | 8 | 0 | [Sheet 1](comparison-1-1.webp) · [Sheet 2](comparison-1-2.webp) |
| Power Systems | 6 | 5 | [Sheet 1](comparison-2-1.webp) · [Sheet 2](comparison-2-2.webp) · [Sheet 3](comparison-2-3.webp) |
| Electrical Protection | 4 | 4 | [Sheet 1](comparison-3-1.webp) · [Sheet 2](comparison-3-2.webp) |
| Instrumentation and Measurement | 6 | 2 | [Sheet 1](comparison-4-1.webp) · [Sheet 2](comparison-4-2.webp) |
| Renewable Energy | 5 | 3 | [Sheet 1](comparison-5-1.webp) · [Sheet 2](comparison-5-2.webp) |

The [asset inventory](progress.json) maps every lesson to its GLB, metadata, local master, animation source and verified download hash. The [integrity record](integrity.json) contains native-file and source-master hashes.

## Browser cost

| Metric | Phase 7.4 | Phase 7.4.1 |
| --- | ---: | ---: |
| All 43 GLBs, decimal MB | 50.96 | 58.22 |
| Unique mesh triangles across the inventory | 1,882,409 | 2,017,073 |
| GLB primitives across the inventory | 2,062 | 2,678 |
| Median local route-to-viewer readiness, 1440 px | 2,511 ms | 4,200 ms |
| Median local route-to-viewer readiness, 390 px | 1,813 ms | 3,001 ms |
| Maximum draw calls during the 180 ms settled samples | 0 | 0 |

Only the selected lesson loads its GLB. The totals describe the catalog. Each asset row in the [performance data](performance.json) records geometry, materials, downloaded bytes, camera interaction and readiness at both widths. Readiness includes navigation and viewer setup on localhost. Software WebGL and concurrent local work affect these timings. Treat the before/after values as observations rather than physical-device or network benchmarks.

### Renderer samples

The paired 390 px samples below use the same software renderer and initial lesson view on the two builds. Calls count draws in one sampled frame and may include a shadow refresh. Frame timing varies under software rendering. Texture counts come from Three.js. The second renderer run sampled the two releases consecutively on one workstation after the full browser suite finished. The logical byte estimate in the JSON counts exposed image dimensions and formats, and excludes driver-private allocations. Playback samples count rendered frames during the recorded interval.

| Lesson | Draw calls, previous → revised | Renderer textures, previous → revised | Active frames, previous → revised |
| --- | ---: | ---: | ---: |
| dc-motor | 54 → 70 | 5 → 5 | 4 → 5 |
| electrical-transmission | 53 → 68 | 5 → 6 | 14 → 10 |
| circuit-breakers | 48 → 60 | 5 → 5 | 9 → 8 |
| oscilloscope | 44 → 61 | 6 → 6 | 7 → 6 |
| renewable-energy-conversion | 39 → 55 | 4 → 5 | 10 → 3 |

In a second, sequential run with the broader regression suite stopped, median route-to-ready time across these five phone-width examples was 2,143 ms on the previous build and 2,157 ms on the revision. This is one observation per view and build. See the per-view values in the performance data.

Surface detail adds primitives across the catalog. The two sampled benches each allocate one additional renderer texture for their studio environment. These measurements support keeping the lightweight preview and measuring real devices before setting a mobile performance budget.

## Regression coverage

The [test results](QA.md) cover lesson navigation, the 14 scientific benches, 26 component assessments, 10 guided labs, nine formula explorers, 24 calculators, quizzes, playback, local progress, pathway views, PDF/CSV exports and contextual Tutor answers. All 321 files in the final static build matched the local staging distribution byte for byte. The oscilloscope mobile test found a 55 px layout shift as the GLB loaded. Reserving the inspection controls fixed it, and the regression passed at 390 px and 1440 px. The local Worker returned mode reference and generation false.

## Editable files and review limits

The local delivery root is `08 - Phase 7.4.1 Advanced Equipment` under the designated Blender directory. Folders 01–05 contain equipment masters, 06 contains bench masters, 08 contains comparison sheets, 09 contains measurements, 10 contains test logs and screenshots, and 12 contains the delivery report and release build. Each revision is stored in its own `v001` folder. Each v001 folder contains the revised master, local GLB, hierarchy notes and a byte/geometry comparison. The audit folder contains the original published GLBs.

The editable revisions start from the approved GLB scene and add native Blender detail meshes. Source-only modifiers in earlier native masters remain available in those original projects. All 43 published GLBs were re-imported in Blender and checked in-browser. Native masters were fully decompressed and checked for scene data, schema, detail geometry and end-of-file. A fresh-process interactive reopening of each .blend remains unverified.

Hardware-specific GPU memory, sustained frame rate, physical Android/iOS touch behavior and independent engineering review remain open. Visualizations illustrate the approved educational relationships. They do not supply device ratings, installation procedures or protection settings.
