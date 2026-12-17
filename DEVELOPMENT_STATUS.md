# ImmersEE development status

## Phase 11.0 · Restricted Tutor review

[Offline follow-up](docs/phase-11-0/OFFLINE_REFINEMENT.md) at `625bb30` improved acceptance from 5/13 to 9/13 on reconstructed drafts. All 104 negative replays, 72 AI tests and six Tutor browser suites passed. The full 150-case matrix retains its two Filipino lexical flags. The new writer has no live measurements. Preserve production Hybrid and the exhausted live evaluation budget.

Branch `feature/phase-11-0-generative-tutor` builds on #31 at `f61fa7c`. [Delivery and reproduction](docs/phase-11-0/PHASE_11_0_DELIVERY.md) covers controlled multi-source composition, language and topic continuity, speed and slip calculations, source checking and UI provenance. Production stays Hybrid and branch previews stay reference-only.

The branch passed 68 AI tests, 29 browser suites, types, lint, build, 782-passage validation, dependency audit and Wrangler dry run. The separate offline evaluation scored 148/150 per condition. Two held Filipino keyword checks remain flagged. The [restricted Workers Free trial](docs/phase-11-0/LIVE_EVALUATION.md) subsequently used all 15 authorized calls. Five drafts passed and ten fell back, including every Taglish follow-up. The median round trip was 1.109 s. All displayed replies contained the expected source. Hold public activation pending generation improvements and independent educational and language review.

## Phase 10.3 · Product refinement

[PR #29](https://github.com/CZKDYN/IMMERS-EE/pull/29) landed at `1d78b82` and [PR #30](https://github.com/CZKDYN/IMMERS-EE/pull/30) at `a55aa5f`. Both main builds and production browser checks passed. The second release served `index-DMgGRQ7g.js` on both phone-sized and desktop Chromium, with hybrid generation enabled. No production questions were sent.

The final interface pass covers personal learning records, the 24 calculators, pathways, the glossary, educational scope, supporting pages and recovery states. [Delivery evidence](docs/phase-10-3/REPORT.md) records checks and limitations. Existing progress schemas, models, calculations and Workers configuration remain unchanged.

## Phase 10.2 · Learning workspace

Based on the deployed Phase 10.1 merge `1d78b82`. Shared focus and lesson navigation, equipment framing and labels, responsive scientific panels, laboratory progress, printable reports and Tutor presentation now cover all active routes. See the [workspace review](docs/phase-10-2/REVIEW.md) and [40-lesson audit](docs/phase-10-2/inventory.json). Existing Blender files, formulas, saved data, Worker configuration and inference limits are unchanged. Testing used local reference responses and controlled hybrid fixtures.

## Phase 10.1 of 10.3 · Visual identity revision after PR #28

Based on deployed main `551f724`. Implementation `78287fa` updates the homepage, shared visual tokens, navigation, category progress and module discovery. The previous 10.1–10.8 entries below describe the earlier PR #28 release.

[Design system](docs/phase-10/DESIGN_SYSTEM.md) · [Review evidence, comparisons and limitations](docs/phase-10-1/REVIEW.md)

The branch passed local build, lint, type, corpus, Tutor, navigation, progress, responsive, accessibility and Wrangler dry-run checks. Production configuration and educational assets remain unchanged. Physical testing and instructor review are still outstanding. Phase 10.2 requires approval and the merged 10.1 baseline.

## Phase 10.8 · Validate responsive layouts and defer directory code

Completed 267 reflow checks, the 29-model mobile sweep, all 14 scientific benches, keyboard and browser tests, 63 AI tests and the Wrangler dry run. See [the Phase 10 review record](docs/phase-10/VALIDATION.md) and [interface guide](docs/phase-10/DESIGN_SYSTEM.md) for scope, screen comparisons, performance and remaining device checks. Review branch only. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.8.

## Phase 10.7 · Improve My Learning and searchable calculators

Add local-data progress bars and a resume card, shorten the mobile tool list, and make calculator input units, formulas and worked examples easier to scan. Browser data and export formats are unchanged. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.7.

## Phase 10.6 · Polish Tutor conversations and mobile access

Refine suggestions, citation targets, equations, wait and error states, mobile composer access and drawer spacing. No change to automatic hybrid assistance, privacy preferences, sources or limits. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.6.

## Phase 10.5 · Clarify guided laboratory progress and observations

Show the current experiment step, resume point and equipment preview. Refine prediction inputs, chart contrast, numeric tables and report print breaks while retaining saved drafts and export logic. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.5.

## Phase 10.4 · Refine interactive lesson workspace and model controls

Compact lesson navigation and parameter readouts, enlarge tall desktop stages and add native disclosure panels. Existing camera, lighting, fullscreen and component mapping stay intact. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.4.

## Phase 10.3 · Organize categories and searchable lesson previews

Filter by category, format, saved progress or objective. Chrome decoded all 40 lesson thumbnails from the existing assets. Upcoming categories remain separate. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.3.

## Phase 10.2 · Make equipment and learning routes easier to discover

Reused the 3D motor illustration with component leaders and an on-demand GLB preview. Simplified desktop navigation, added a keyboard-accessible Explore menu and linked the facts strip to the active registry. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.2.

## Phase 10.1 · Unify theme tokens and shared controls

Added shared typography, spacing, color, surface, control, loading and focus treatments for dark and light themes. Captured the baseline on main b74309e before editing. Desktop and phone captures are in the Phase 10 evidence folder under checkpoint 10.1.

## Phase 9.4 · Automatic hybrid assistance

[Phase 9.4 automatic hybrid Tutor](docs/phase-9-4/AUTOMATIC.md) enables automatic selection on supported production questions, with reference-only answers available in settings. The Tutor now follows linked questions in English, Filipino and Taglish and provides 40 lesson-specific illustrations in each language. Local checks cover 480 follow-ups, automatic selection, topic switches, citation integrity, opt-out and quota fallback. Shared limits and the deployed Worker configuration are unchanged.

## Phase 9.3 · Hybrid Tutor

[Phase 9.3 hybrid Tutor](docs/phase-9-3/HYBRID.md) covers the 40-lesson multilingual matrix, five-category live sample, safeguards and rollback. Production offers optional Workers AI selection with deterministic reference answers by default. Previews and loopback remain in Reference Mode. The final five live selections passed with a median round trip of 1,385 ms. Automated tests cover source integrity and context routing. Broader language and instructor review remains open.

## Phase 9.2 · Multilingual repair and expanded trial

Local implementation 0693357 resolves the previously incomplete Filipino and Taglish slip definition in the lab and with the cutaway stator selected. All four prior misses passed live. The expanded trial made 20 restricted calls across five categories. The evidence gate accepted 17 generated answers. Three localized reference fallbacks gave the correct definitions. All 37 inline citation markers matched the reviewed sources. The trial used 236.6816 Neurons. Production stayed in Reference Mode.

55 automated tests, three browser suites, lint, type checks, corpus verification, production build, dependency audit and Wrangler dry run passed. Independent language and instructor review remain open. [Expanded trial and limitations](docs/phase-9-2/EXPANDED_EVALUATION.md) · [Answer review](docs/phase-9-2/EXPANDED_ANSWERS.md)

## Phase 9.2 · Initial restricted live Tutor evaluation

The 12 December 2026 loopback trial tested dc79ff6 with only the Cloudflare Workers AI binding remote. All ten admitted calls returned grounded answers with 20 matching citation occurrences. Fourteen other requests used no inference. Cloudflare recorded 127.6544 Neurons for this trial. The temporary Worker is stopped, its local credentials removed and production verified in Reference Mode.

A separate Taglish fallback in the motor lab omitted the slip ratio. An offline comparison reproduced the incomplete definition in Filipino and Taglish when the lab was active. The expanded trial above documents the repair and retest. No production changes are included.

[Evaluation and limitations](docs/phase-9-2/EVALUATION.md) · [Answer review](docs/phase-9-2/ANSWERS.md) · [Provider metrics](docs/phase-9-2/metrics.json)

## Phase 9.1 · Laboratory Tutor integration

Ready for review on `feature/phase-09-1-intelligent-simulation-tutor` from Phase 9.0 main. The existing Tutor now reads typed lesson and lab snapshots, proposes student-confirmed viewer actions and compares verified observations. The 40 lessons retain their existing equipment and scientific engines. The calculator panel supports local comparisons.

Local validation passed with 51 Tutor tests, 21 browser workflows and one navigation benchmark. Public inference remains disabled. No model revisions, production settings changes or live model calls were needed. Physical-device checks and independent educational review remain open.

[Batch manifest](docs/phase-9-1/PROGRESS.md) · [Results and screenshots](docs/phase-9-1/EVALUATION.md) · [Security](docs/phase-9-1/SECURITY.md) · [Performance](docs/phase-9-1/PERFORMANCE.md)

## Phase 9.0 restricted Tutor research

The restricted implementation is ready for code review. All 43 automated Tutor tests and seven local browser suites passed. Production remains in Reference Mode. Live model trials and independent educational validation are pending.

[Progress and test scope](docs/phase-9-0/PROGRESS.md) · [Paired results](docs/phase-9-0/EVALUATION.md) · [Provider configuration](docs/phase-9-0/PROVIDERS.md)

## Phase 7.6 mobile compatibility and accessibility

The mobile review branch starts at the deployed Phase 7.5 commit `5146efc`. This phase covers responsive reflow, touch navigation, 3D graphics controls and recovery, scientific inputs, and the compact Tutor drawer. [Delivery and test evidence](docs/phase-7-6/DELIVERY.md) · [Development checkpoints](docs/phase-7-6/PROGRESS.md)

## Phase 7.5 mobile 3D performance

The production build adds byte-identical compressed transports for the 43 existing GLBs. Bench updates apply at render time and skip offscreen work. Lower-power equipment viewers refresh shadows less often during motion and render the full shadow when the view settles. [Performance and verification](docs/phase-7-5/PERFORMANCE.md)

<!-- phase-741-start -->
## Phase 7.4.1 advanced equipment

43 of 43 asset revisions passed Blender re-import and their lesson-level browser check. The baseline is PR #19 at `7177c9d`. The 86 desktop and phone-width baseline captures are preserved. Release checkpoint — The 43 asset revisions are ready for review. The delivery report records release tests and the remaining physical-device and native-file checks.

Sources, versioned masters, rendered poses and test evidence are in `08 - Phase 7.4.1 Advanced Equipment` beneath the local Blender asset directory. The native export retains published component identities, calibrated anchors and existing animation tracks. [Per-asset progress and working files](docs/phase-7-4-1/progress.json) · [Delivery report](docs/phase-7-4-1/DELIVERY.md)
<!-- phase-741-end -->

## Phase 7.4 development branch

Fourteen Blender benches now use the controls, readings and playback clock of their existing scientific lessons. Coverage remains 40 lessons across five active categories, with seven archived categories. The branch adds 14 bench GLBs alongside the 29 equipment GLBs. Versioned Blender masters and full-resolution evidence are in `08 - Interactive Simulation Enhancement`. The production baseline for this work is the Phase 7.3.1 merge. [Checkpoint](PHASE_7_4_CHECKPOINT.md) · [Delivery report](docs/phase-7-4/DELIVERY.md)


Phase 7 starts from the Phase 6 production merge `1d96c3b` on `feature/phase-07-ai-tutor`. The active registry still includes five active and seven upcoming categories, 40 active lessons, 26 equipment lessons, 29 GLBs, 14 scientific simulations, 24 calculators, ten guided laboratories, 26 component assessments, nine formula explorers, 30 glossary terms and five pathways.

The tutor adds 743 approved curriculum passages, lesson and component context, deterministic formula cards, local formative practice and local reference intake. The production Worker serves reference search with live inference off. The optional hosted evaluator configuration uses individually revocable and expiring invites. See the [architecture](AI_TUTOR_ARCHITECTURE.md), [security controls](AI_SECURITY.md), [evaluation](AI_EVALUATION_REPORT.md) and [setup guide](AI_SETUP_GUIDE.md).

The 50-question retrieval suite found the expected lesson in the first four passages for every question. The authorized Workers Free beta now selects evidence IDs for server-rendered quotations and matching Filipino and Taglish translations. The eleven-call retest returned eight grounded answers across the ten shared questions, one grounded response to a benign instruction-handling control, and two appropriate fallbacks. Public inference stays disabled. Independent educational and physical-device review remain pending. [Draft PR #13](https://github.com/CZKDYN/IMMERS-EE/pull/13) · [Retest](AI_EVALUATION_REPORT.md#reference-grounding-retest)

## Phase 1 development status

Development branch: `feature/immersee-complete-platform`, created from main at `8551618`. All educational content is pending expert review. Routes, identifiers, activity inputs, outputs and verification are recorded below as checkpoints finish.

| Checkpoint | Scoped lesson checklist |
|---|---|
| 01 | Introduction to electricity · Voltage, current, and resistance · Ohm’s Law |
| 02 | Electrical power and energy · Alternating current and direct current · Conductors, insulators, and semiconductors |
| 03 | Series circuits · Parallel circuits · Series-parallel circuits |
| 04 | Kirchhoff’s Current Law · Kirchhoff’s Voltage Law · RC and RL circuits |
| 05 | RLC circuits · AC circuit fundamentals |
| 06 | Three-phase induction motor · Single-phase induction motor · DC motor |
| 07 | Synchronous motor · Electrical generator · Alternator |

## 00 — Shared architecture

The existing motor workspace, five-question assessment, motor progress keys, DC circuit practice activity, calculators and Workers routing were inspected. The motor and practice activity keep their original routes. The existing quiz engine accepts lesson-specific questions. New lessons use a typed registry, shared renderer, activity controls, local progress and a generated directory. The module dashboard also reads existing motor records. No new topics marked complete at this checkpoint.

Changed files: src/courses/{types,registry,CourseLinks,CoursePage,courses.css}, src/{App,Home,Learning,catalog}, package manifests, tests/course-flow.mjs and this log. Run the browser suite against Vite with `node tests/course-flow.mjs [lesson IDs...]`. Set BASE_URL and CHROMIUM_PATH to override the local defaults. New modules are checked for input-driven graphic changes, playback where applicable, reset, assessment feedback, persistence and navigation. Physical equipment validation is outside these conceptual activities.

Checkpoint 00 verified: TypeScript and the focused legacy route and missing-lesson browser checks passed. Next: 01.

## 01 — verified
- `/learn/introduction-to-electricity` · VIS · `introduction-to-electricity-lab` · field direction → carrier drift
- `/learn/voltage-current-resistance` · VIS · `voltage-current-resistance-lab` · V and R → current in diagram
- `/learn/ohms-law` · VIS · `ohms-law-lab` · V and R → slope and operating point

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons. All three passed input, reset, bookmark, five-question scoring, reload and dashboard checks. Timed drift also passed play/pause. Shared graphics, question authoring and browser test updated.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block01* and registry.ts. Next checkpoint: 02.

## 02 — verified
- `/learn/power-and-energy` · VIS · `power-and-energy-lab` · power and duration → shaded energy rectangle
- `/learn/ac-and-dc` · VIS · `ac-and-dc-lab` · frequency, amplitude, time → AC/DC traces
- `/learn/material-carriers` · VIS · `material-carriers-lab` · material and time → representative population and speed

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block02* and registry.ts. Next checkpoint: 03.

## 03 — verified
- `/learn/series-circuits` · VIS · `series-circuits-lab` · two resistances → shared current and drops
- `/learn/parallel-circuits` · VIS · `parallel-circuits-lab` · two branch resistances and time → current division and carrier markers
- `/learn/series-parallel-circuits` · VIS · `series-parallel-circuits-lab` · network topology values → terminal equivalent, lead and branch quantities

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block03* and registry.ts. Next checkpoint: 04.

## 04 — verified
- `/learn/kirchhoffs-current-law` · VIS · `kirchhoffs-current-law-lab` · feed and share → branch flow arrows and conservation residual
- `/learn/kirchhoffs-voltage-law` · VIS · `kirchhoffs-voltage-law-lab` · rise and drop fraction → signed node potentials and closure
- `/learn/rc-rl-circuits` · VIS · `rc-rl-circuits-lab` · storage state and normalized τ → capacitor voltage or inductor current rise

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block04* and registry.ts. Next checkpoint: 05.

## 05 — verified
- `/learn/rlc-circuits` · VIS · `rlc-circuits-lab` · frequency ratio, damping and scan → resonance plot and cursor
- `/learn/ac-circuit-fundamentals` · VIS · `ac-circuit-fundamentals-lab` · peak, frequency, phase and time → sinusoid and phasor projection

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block05* and registry.ts. Next checkpoint: 06.

## 06 — verified
- `/learn/induction-motor` · 3D · `induction-motor-lab` · legacy cutaway, explode and playback → field arrow and cage rotation at 8% illustrative slip
- `/learn/single-phase-induction-motor` · 3D · `single-phase-induction-motor-lab` · phase and field representation → resultant or counter-rotating vectors
- `/learn/dc-motor` · 3D · `dc-motor-lab` · angle and current → rotating armature and commutated torque trace

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons. The existing induction-motor activity retains its specialized viewer at /learn/induction-motor and /quiz. All three passed software WebGL selection, camera, play/pause/reset, assessment, persistence and mobile diagram fallback. Changed legacy Lesson, MotorViewer, motorModel, shared machine viewer and tests.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block06* and registry.ts. Next checkpoint: 07.

## 07 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/synchronous-motor` | 3D · `synchronous-motor-lab` | Rotor lag, component selection and playback | Coupled field and rotor vectors turn at equal speed with a fixed offset. The diagram and readout show the chosen load angle and normalized torque. |
| `/learn/electrical-generator` | 3D · `electrical-generator-lab` | Starting angle, angular speed, ideal output circuit, component selection and playback | A rotating loop with flux and emf readouts, a synchronized voltage trace and a power plot. The fictitious load draws power equal to the mechanical input in the lossless model. |
| `/learn/alternator` | 3D · `alternator-lab` | Starting angle, angular speed, component selection and playback | A two-pole rotor and three selectable phase windings, with phase emf readouts and three plotted waveforms displaced by 120 electrical degrees. |

All three lessons have objectives, a worked example, a guided investigation, a reference, and five explained assessment questions. They are pending expert review. The references point to MIT OpenCourseWare and OpenStax. Live link checks from the cloud workspace were blocked by the network proxy.

Changed files include `src/courses/block07.tsx`, `src/courses/block07Content.ts`, `src/courses/MachineLab.tsx`, `src/courses/graphics.tsx`, `src/courses/registry.ts`, `tests/machine-flow.mjs`, and this status log.

- `node tests/course-flow.mjs synchronous-motor electrical-generator alternator` passed input-driven diagram updates, reset, five-question scoring and feedback, saved bookmarks and quiz results, and navigation.
- `node tests/machine-flow.mjs induction-motor single-phase-induction-motor dc-motor synchronous-motor electrical-generator alternator` passed Chromium software WebGL and mobile fallback checks on all six machine routes. It exercised selection, orbit, zoom, pan on the shared viewer, the original motor's exploded view, and playback and reset. The new model checks confirmed zero torque at zero synchronous load angle, 2 W of generator power at 90° with the ideal load, and balanced alternator voltages of +2 V, −1 V and −1 V.
- `npm run lint`, `npm run typecheck`, and `npm run build` passed. The local production preview listed all six machine routes and 21 directory entries (20 scoped lessons and the existing DC practice activity). The alternator opened from search and rendered after a direct reload.

Prompt 1 is complete through Checkpoint 07. Checkpoint 08 is the next task for Prompt 2 after approval. The production branch and deployment are outside this checkpoint.

## 08 — Electrical Machines verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/single-phase-transformer` | 3D · `single-phase-transformer-lab` | Phase, ideal turns ratio, part selection and playback | Selectable core and two winding groups, a signed flux marker and normalized input/output traces. |
| `/learn/three-phase-transformer` | 3D · `three-phase-transformer-lab` | Phase, part selection and playback | Selectable core and three winding groups, animated flux directions and per-limb readings with a zero-sum check. |

Both lessons are pending expert review and use ideal core models and relative geometry.

- The course-flow suite passed input changes, animation, reset, navigation, five explained questions, bookmarks and quiz persistence for both routes.
- Type-checking and the Chromium software WebGL suite passed for both transformers and the existing single-phase induction motor. Checks included component selection, orbit, zoom, pan, play/pause/reset and mobile diagram fallback. The transformer checks verified 1 pu in → 2 pu out at ratio 2 and fluxes +1, −0.5, −0.5 pu at phase 0°.

The change adds `block08*`, transformer geometry and views, and a shared equipment viewer extracted from the machine viewer. The registry and WebGL tests include both routes. Checkpoint 09 follows.

## 09 — Power Systems verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/introduction-to-power-systems` | VIS · `introduction-to-power-systems-lab` | System stage and playback | Highlighted stage and an animated marker on the selected transfer path. |
| `/learn/power-generation` | VIS · `power-generation-lab` | Energy source and playback | Four distinct conversion paths and a conserved energy split using fictional values. |
| `/learn/electrical-transmission` | VIS · `electrical-transmission-lab` | Normalized sending voltage and playback | Animated conceptual transfer, current readout, delivered power and resistive loss. |

All three lessons are pending expert review. Each has a guided observation, worked example, five explained assessment questions and a reading reference. The focused Chromium course-flow suite passed input-driven visualization, animation, reset, navigation, explanations, bookmarks, and saved quiz results for all three. Changes add `block09*` and register the power category in the course types and registry. Checkpoint 10 follows.

## 10 — Power Systems verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/electrical-distribution` | VIS · `electrical-distribution-lab` | Study branch and playback | A marker traces a selected branch, with individual fictional demands and a conserved total. |
| `/learn/electrical-substations` | 3D · `electrical-substations-lab` | Energy path segment, part selection, camera and playback | Selectable generic objects with an animated marker and diagram at each abstract transfer stage. |
| `/learn/transmission-towers-and-insulators` | 3D · `transmission-towers-and-insulators-lab` | Overlay selection, part selection and camera | Rotatable tower, conductors, and insulator discs with an optional qualitative field overlay and matching diagram. |

All three are pending expert review. Chromium course-flow checks passed for controls, reset, relevant playback, navigation, five explained quiz questions and persisted bookmarks and results. Software WebGL checks passed for both 3D scenes, including camera movement, selection, substation playback and an observed change in the tower overlay pixels. Both diagram fallbacks fit the 390-pixel viewport. Changes add `block10*` and `GridViewer.tsx`, and update the registry and machine-flow tests. Checkpoint 11 follows.

## 11 — Power Systems verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/distribution-transformers` | 3D · `distribution-transformers-lab` | Cutaway or enclosed view, part selection, camera and playback | Selectable housing, core and winding groups, with animated flux and energy-transfer markers and a matching diagram. |
| `/learn/introduction-to-power-quality` | VIS · `introduction-to-power-quality-lab` | Waveform example and cursor playback | Comparison of an ideal reference against a dip, third harmonic, or interruption, with explanatory text. |

Both lessons are pending expert review. Focused Chromium course-flow tests passed controls, animation, reset, navigation, five-question feedback, bookmarks and quiz persistence. Software WebGL passed enclosure pixel changes, component selection, camera, playback and reset. The transformer fallback passed with WebGL disabled at mobile width. Changes add `block11*` and `DistributionTransformerViewer.tsx` and update the registry and machine-flow tests. Checkpoint 12 follows.

## 12 — Electrical Protection verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/fundamentals-of-electrical-protection` | VIS · `fundamentals-of-electrical-protection-lab` | Fictional scenario | Before-and-after interruption on an upper, lower, or shared path. |
| `/learn/circuit-breakers` | 3D · `circuit-breakers-lab` | Observed state, camera, part selection and playback | Selectable contacts and housing, contact separation, and a flow marker that stops before the gap in the protective state. |
| `/learn/fuses` | 3D · `fuses-lab` | Observed element state, camera and part selection | Selectable cutaway with an intact link or visible gap. |

All three lessons are pending expert review. Focused course-flow checks passed navigation, input-driven diagram changes, reset, applicable playback, five explained questions and quiz and bookmark persistence. The initial fuse WebGL test exposed a cutaway facing away from the camera. The rerun verified canvas changes for both interruptions, component selection, camera controls, applicable playback, reset, and mobile fallbacks. Changes add `block12*` and `ProtectionViewer.tsx`, extend the registry and category type, and update machine-flow tests. Checkpoint 13 follows.

## 13 — Electrical Protection verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/protective-relays` | 3D · `protective-relays-lab` | Fictional signal case, component selection, camera and playback | Selectable enclosure and sensing, decision and response blocks, with an animated signal path and matching diagram. |
| `/learn/surge-protection-devices` | 3D · `surge-protection-devices-lab` | Steady or transient case, component selection and camera | Selectable conceptual limiter and transient highlight, with normalized input and reduced-peak traces. |
| `/learn/grounding-and-bonding-concepts` | VIS · `grounding-and-bonding-concepts-lab` | Purpose overlay | Shared potential band or conceptual earth reference plane, with distinct explanations. |

All three are pending expert review. The focused course-flow checks passed navigation, input response, applicable playback, reset, five-question feedback and local persistence. The relay and surge model passed software WebGL selection, camera, their respective signal animation or transient pixel change, reset and mobile fallback. Changes add `block13*` and `SignalProtectionViewer.tsx`, and update the registry and machine-flow tests. Checkpoint 14 follows.

## 14 — Electrical Protection verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/overcurrent-and-fault-concepts` | VIS · `overcurrent-and-fault-concepts-lab` | Fictional condition | Ordinary flow, a thicker arrow on the intended path for overload, or a highlighted unintended path for fault. |
| `/learn/protection-coordination-fundamentals` | VIS · `protection-coordination-fundamentals-lab` | Fictional outcome | Branch-only gap or common-path gap, with status labels for both branches. |

Both lessons are pending expert review. The diagrams use qualitative indicators and fictional outcomes. Focused Chromium course-flow checks passed state changes, reset, navigation, five explained questions and quiz and bookmark persistence. Changes add `block14*` and register both routes. Checkpoint 15 follows.

## 15 — Electronics verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/resistors` | 3D · `resistors-lab` | Cross-section, modeled resistance, part selection and camera | Generic shell and exposed resistive material, with a live I–V line and current at the marked voltage. |
| `/learn/capacitors` | 3D · `capacitors-lab` | Target voltage, layer selection, camera and playback | Selectable plate and dielectric geometry, visibly changing opposite charges and an ideal charging curve. |
| `/learn/inductors` | 3D · `inductors-lab` | Final current, coil/core selection, camera and playback | Magnetic field overlay changes with the ideal current rise. A marker tracks the same response on the graph. |

All three are pending expert review. Focused Chromium checks passed input response, reset, applicable playback, navigation, five-question feedback and quiz and bookmark persistence. Software WebGL passed part selection, camera controls, resistor cutaway pixels, plate charge and field animation, numeric checks, and mobile diagram fallbacks. Changes add `block15*`, `PassiveComponentViewer.tsx`, and shared step-response math. They extend category types, the registry and machine-flow tests, and exclude invisible geometry from equipment picking.

## Prompt 2 completion

Checkpoints 08–15 are complete for all 21 scoped lessons. Each checkpoint has a development commit. Earlier commits in this phase are `74c62d5` (08), `183bd6a` (09), `ac3e3be` (10), `ec4f7c3` (11), `2ffb616` (12), `d8f76f0` (13), and `c0bc2f6` (14). Checkpoint 15 and this phase record share the final commit.

- `npm run lint`, `npm run typecheck`, and `npm run build` passed.
- The production preview passed direct loads and mobile-width checks for all 21 new routes, the four affected category lists, global search, and reload. The directory contained 41 lessons plus the existing DC practice activity.
- The 12 new 3D lessons were exercised in Chromium software WebGL and with WebGL disabled for fallback checks. GPU coverage describes this software renderer, and the models remain conceptual.
- Live verification of the 13 external reference URLs was blocked by the cloud network proxy. Educational review remains pending across the phase.

The next work is Checkpoint 16 in Prompt 3 after owner approval.

## 16 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/diodes` | 3D · `diodes-lab` | Normalized bias, part selection and camera | Junction barrier geometry and a live current characteristic |
| `/learn/transistors` | 3D · `transistors-lab` | Abstract input, part selection and camera | Emitter, base and collector cross-section with a bounded response plot |
| `/learn/leds` | 3D · `leds-lab` | Normalized input, part selection, camera and playback | Animated outward markers and labeled emitting layers |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Software WebGL pixel checks passed orbit, zoom, pan and input-driven geometry for all three, with LED animation and mobile fallbacks. The chart primitive now supports signed horizontal axes. Changed files are recorded in this checkpoint commit. Checkpoint 17 follows.

## 17 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/operational-amplifier-fundamentals` | VIS · `operational-amplifier-fundamentals-lab` | Signal, reference and model gain | Signed bounded transfer curve and current output marker |
| `/learn/rectification-and-filtering-concepts` | VIS · `rectification-and-filtering-concepts-lab` | Transformation and playback | Original, rectified or averaged waveforms with a moving cursor |
| `/learn/digital-logic-fundamentals` | VIS · `digital-logic-fundamentals-lab` | Gate and two binary inputs | Live gate symbol, output and highlighted truth-table row |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. The logic activity highlights the active truth-table row and the two waveform activities describe their ideal math. Changed files are recorded in this checkpoint commit. Checkpoint 18 follows.

## 18 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/solar-photovoltaic-systems` | 3D · `solar-photovoltaic-systems-lab` | Illustrative light, layer selection, camera and playback | Panel stack, falling light markers and relative output |
| `/learn/solar-cell-operating-principles` | 3D · `solar-cell-operating-principles-lab` | Incident light, layer selection, camera and playback | Photon markers, separated carrier markers and normalized output |
| `/learn/wind-energy-systems` | 3D · `wind-energy-systems-lab` | Relative wind, part selection, camera and playback | Rotating blades, glowing nacelle marker and relative cubic output |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Software WebGL passed rotating blades and photovoltaic marker animation, model updates, camera and part selection. All three diagram fallbacks passed at 390 px. Removed the two stale upcoming cards from the module page because both lesson topics are available in the registry. Changed files are recorded in this checkpoint commit. Checkpoint 19 follows.

## 19 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/hydroelectric-energy` | 3D · `hydroelectric-energy-lab` | Relative water flow, part selection, camera and playback | Water markers, rotating runner and normalized electrical output |
| `/learn/geothermal-energy` | VIS · `geothermal-energy-lab` | Geothermal stage and playback | Highlighted thermal stage and heat-flow marker |
| `/learn/battery-energy-storage-concepts` | 3D · `battery-energy-storage-concepts-lab` | Fictional balance, part selection, camera and playback | Abstract cell layers and a changing normalized stored-energy gauge |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Hydro and storage passed software WebGL selection, orbit, zoom, pan, model-state pixel changes, animation, reset, and mobile fallbacks. The geothermal lesson reuses the three-stage flow diagram. Changed files are recorded in this checkpoint commit. Checkpoint 20 follows.

## 20 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/renewable-energy-conversion` | VIS · `renewable-energy-conversion-lab` | Source scenario, fictional input energy and playback | Animated conversion paths, normalized output fraction and conserved energy readouts |
| `/learn/introduction-to-inverters` | VIS · `introduction-to-inverters-lab` | Waveform view and playback | Steady DC reference, alternating sine trace and moving sample marker |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Both animated VIS activities keep normalized or fictional scales. Changed files are recorded in this checkpoint commit. Checkpoint 21 follows.

## 21 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/introduction-to-industrial-automation` | VIS · `introduction-to-industrial-automation-lab` | Process stage and playback | Highlighted information blocks and animated signal movement |
| `/learn/programmable-logic-controllers` | 3D · `programmable-logic-controllers-lab` | Fictional input and permission, part selection and camera | Generic enclosure with functional blocks and live input and output indicators |
| `/learn/sensors` | 3D · `sensors-lab` | Stimulus, sensor concept, part selection and camera | Three conceptual sensor forms and live response indicator |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. PLC and sensor passed software WebGL input-state pixel changes, part selection, camera controls, reset, and mobile fallbacks. Changed files are recorded in this checkpoint commit. Checkpoint 22 follows.

## 22 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/actuators` | 3D · `actuators-lab` | Position request, part selection, camera and playback | Linear shaft motion and virtual displacement readout |
| `/learn/relays-and-contactors` | 3D · `relays-and-contactors-lab` | Observed contact state, device comparison, part selection, camera and playback | Generic magnetic control and moving contacts with continuity animation |
| `/learn/variable-frequency-drives` | 3D · `variable-frequency-drives-lab` | Model frequency, block selection, camera and playback | Functional blocks, qualitative rotating marker and ideal normalized sine |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. All three passed software WebGL for camera and part selection, input-driven model pixel changes, animation and reset. The diagrams passed mobile fallback checks. Changed files are recorded in this checkpoint commit. Checkpoint 23 follows.

## 23 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/human-machine-interfaces` | VIS · `human-machine-interfaces-lab` | Synthetic baseline, comparison target and playback | Fictional display, moving value bar and labeled status indicator |
| `/learn/automated-control-concepts` | VIS · `automated-control-concepts-lab` | Feedback case, fictional target and playback | Process/target plot and animated measurement return |

The two lessons are pending expert review. Focused Chromium checks passed input response, playback, reset, navigation, five explained questions and quiz and bookmark persistence for both. Changes add `block23*` and register the two lessons.

## Prompt 3 completion

Checkpoints 16–23 are complete for all 22 scoped lessons. The checkpoint commits are `fa11b0b` (16), `27e446e` (17), `01a9a02` (18), `08ffe5c` (19), `168e220` (20), `5a81265` (21), and `8006d7b` (22). Checkpoint 23 and this phase record share the final commit.

- `npm run lint`, `npm run typecheck`, and `npm run build` passed.
- Twenty-two new routes passed focused lesson exercises. The 13 new 3D lessons also passed Chromium software WebGL tests for camera, part selection, visual state change, applicable playback and reset. The fallback diagrams loaded at 390 pixels with WebGL disabled.
- The production preview passed direct visits to all 22 new routes, the three category lists, global search and reload, mobile layout, and numeric checks for amplifier clipping, XOR, normalized wind power, and the simulated PLC output. The directory showed 63 lessons and the existing DC practice activity.
- The cloud network proxy blocked live checks of all 17 external reference URLs. All content remains pending educational expert review. WebGL results describe Chromium software rendering.

Checkpoint 24 is the first task of Prompt 4 after owner approval.

## 24 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/electrical-measurement-fundamentals` | VIS · `electrical-measurement-fundamentals-lab` | Quantity and synthetic sample | Unit, numeric reading and highlighted sample bar |
| `/learn/voltmeter` | 3D · `voltmeter-lab` | Synthetic sample, part selection and camera | 3D digit changes and an accessible voltage readout |
| `/learn/ammeter` | 3D · `ammeter-lab` | Synthetic sample, part selection and camera | 3D number updates with current in amperes |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Software WebGL passed input-driven digit changes, part selection, camera and reset for both meters. Their text and diagram fallbacks passed at mobile width. Changed files are recorded in this checkpoint commit. Checkpoint 25 follows.

## 25 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/ohmmeter` | 3D · `ohmmeter-lab` | Synthetic resistance sample, part selection and camera | 3D digits and an equivalent reading in ohms |
| `/learn/digital-multimeter` | 3D · `digital-multimeter-lab` | Simulated display example, part selection and camera | Shared instrument display with distinct values and units in the fallback |
| `/learn/oscilloscope` | 3D · `oscilloscope-lab` | Mathematical amplitude and frequency, part selection, camera and playback | Animated 3D screen trace and labeled time-domain fallback |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Software WebGL passed part and camera controls, pixel changes for both meter displays and the scope waveform, scope playback, and mobile fallbacks. Changed files are recorded in this checkpoint commit. Checkpoint 26 follows.

## 26 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/wattmeter` | 3D · `wattmeter-lab` | Synthetic RMS dataset, part selection and camera | Updating watt readout and explanation of power factor |
| `/learn/measurement-accuracy-and-uncertainty` | VIS · `measurement-accuracy-and-uncertainty-lab` | Noise scale, sample count and added offset | Synthetic scatter, reference, mean and uncertainty band |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. The wattmeter passed software WebGL display pixel changes, part selection, camera and reset, plus its mobile fallback. The uncertainty scatter uses a deterministic, repeatable sequence and an illustrative standard error. Changed files are recorded in this checkpoint commit. Checkpoint 27 follows.

## 27 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/electric-fields` | 3D · `electric-fields-lab` | Distance, bearing, source sign, selection and camera | Movable positive test marker, directed arrow and inverse-square strength |
| `/learn/magnetic-fields` | 3D · `magnetic-fields-lab` | Overlay density, direction indicators, selection and camera | Additional exterior field curves and optional arrows from N to S |
| `/learn/electromagnetic-induction` | 3D · `electromagnetic-induction-lab` | Motion amplitude, part selection, camera and playback | Moving magnet, fixed coil, and synchronized signed response |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Software WebGL passed geometry changes, part selection, camera controls, magnet playback and reset. All three mobile diagram fallbacks rendered with WebGL disabled. Changed files are recorded in this checkpoint commit. Checkpoint 28 follows.

## 28 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/faradays-law` | VIS · `faradays-law-lab` | Flux amplitude, frequency and synchronized playback | Side-by-side flux and negative-derivative traces |
| `/learn/lenzs-law` | VIS · `lenzs-law-lab` | Growth or shrinkage of inward or outward flux | Opposing directed arrows with an explicit outward reference |
| `/learn/magnetic-flux` | 3D · `magnetic-flux-lab` | Surface angle, field magnitude, part selection and camera | Rotated surface, field and normal arrows, projected area and signed flux |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. The flux model passed software WebGL rotation, camera controls, state change, reset and the mobile diagram fallback. The Faraday graphs share their playback clock. Changed files are recorded in this checkpoint commit. Checkpoint 29 follows.

## 29 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/electromagnetic-force` | 3D · `electromagnetic-force-lab` | Two vector directions, part selection and camera | Rotating motion and field vectors, computed normal force and signed fallback |
| `/learn/magnetic-circuits` | VIS · `magnetic-circuits-lab` | Normalized magnetic drive and reluctance | Flux-path width, numeric comparison and live linear relationship plot |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. The force scene passed camera and part controls, software WebGL vector changes, reset and mobile fallback. The circuit has normalized academic parameters. Changed files are recorded in this checkpoint commit. Checkpoint 30 follows.

## 30 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/electrical-engineering-symbols` | VIS · `electrical-engineering-symbols-lab` | Symbol shape | Instant match highlight and meaning |
| `/learn/schematic-diagram-interpretation` | VIS · `schematic-diagram-interpretation-lab` | Selected function | Highlighted relationships beside a fictional schematic symbol |
| `/learn/single-line-diagrams` | VIS · `single-line-diagrams-lab` | Grouped stage and playback | Highlighted functional group and animated high-level energy path |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. The three diagram activities use a fictional glossary and abstract links. The single-line path also passed the playback check. Changed files are recorded in this checkpoint commit. Checkpoint 31 follows.

## 31 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/wiring-diagram-concepts` | VIS · `wiring-diagram-concepts-lab` | Informational overlay | Matching abstract identifiers or highlighted relationship marks |
| `/learn/electrical-load-fundamentals` | VIS · `electrical-load-fundamentals-lab` | Demand category and fictional activity factor | Relative demand bars, selected share and comparison total |
| `/learn/conceptual-electrical-layouts` | VIS · `conceptual-electrical-layouts-lab` | Diagram layer and selected zone | Functional zones and optional conceptual relationships |

All three lessons are pending expert review. Focused Chromium checks passed input-driven diagram changes, reset, navigation, five explained questions, bookmarks and quiz persistence. Changes add `block31*` and register all three lesson routes.

## Prompt 4 completion

Checkpoints 24–31 are complete for all 22 scoped lessons. The earlier checkpoint commits are `3b63b95` (24), `c1369e2` (25), `f9b2b79` (26), `2c000b9` (27), `241369e` (28), `7b40865` (29), and `f3b4b18` (30). Checkpoint 31 and this phase record share the final commit.

- `npm run lint`, `npm run typecheck`, and `npm run build` passed.
- All 22 lessons passed the focused course flow. All 11 new 3D lessons passed Chromium software WebGL camera, selection, model-state changes, applicable playback and reset checks. Mobile diagram fallbacks rendered at 390 pixels with WebGL disabled.
- The production preview passed direct visits for all 22 new routes, the three affected category lists, search and reload, and the 390-pixel layout. The directory showed 85 lessons and the original DC practice activity. Numeric checks matched the expected wattmeter result, inverse-square strength, perpendicular flux, collinear force, and relative demand total.
- The cloud network proxy blocked live checks of all 14 distinct external reference URLs. Educational expert review remains pending. The WebGL checks cover Chromium software rendering.

Prompt 5 begins at Checkpoint 32 after owner approval. Its final eight checkpoints cover the remaining ten lesson topics from the 95-topic plan.

## 32 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/engineering-design-documentation` | VIS · `engineering-design-documentation-lab` | Document section | Highlighted section and its purpose |
| `/learn/electrical-safety-and-design-principles` | VIS · `electrical-safety-and-design-principles-lab` | Fictional situation and response | Safer or unresolved outcome and explanation |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Changed files are recorded in this checkpoint commit. Checkpoint 33 follows.

## 33 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/introduction-to-control-systems` | VIS · `introduction-to-control-systems-lab` | Abstract input and playback | Animated block path and a first-order response |
| `/learn/open-loop-control` | VIS · `open-loop-control-lab` | Fixed command, disturbance and playback | Time trace and unchanged command reference |
| `/learn/closed-loop-control` | VIS · `closed-loop-control-lab` | Feedback state, signed disturbance and playback | Comparison traces, error readout and measurement-return arrow |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Changed files are recorded in this checkpoint commit. Checkpoint 34 follows.

## 34 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/feedback-systems` | VIS · `feedback-systems-lab` | Correction gain, measurement offset and playback | Return arrow, measured error trend and actual-output readout |
| `/learn/transfer-function-fundamentals` | VIS · `transfer-function-fundamentals-lab` | Transfer preset, gain, time scale and playback | Updated ideal step response and final-value reference |
| `/learn/system-response` | VIS · `system-response-lab` | Damping, relative natural frequency and playback | Time response, peak-time indicator and overshoot readout |

Focused Chromium course-flow checks passed input, reset, playback, quizzes, progress and navigation for all three lessons. Educational review is pending. Next: checkpoint 35.

## 35 — verified

| Lesson route | Mode and activity | Inputs | Visible outputs |
| --- | --- | --- | --- |
| `/learn/stability-concepts` | VIS · `stability-concepts-lab` | Response preset and initial displacement | Response curve, playback marker and signed rate |
| `/learn/pid-controller-fundamentals` | VIS · `pid-controller-fundamentals-lab` | Unitless P, I and D coefficients | Numerical output trace, peak and reference |

All lessons are pending expert review. Focused Chromium course-flow checks passed input-driven visualization, reset, applicable playback, navigation, five-question feedback, and persisted bookmarks and quiz results. Changed files are recorded in this checkpoint commit. Checkpoint 36 follows.

## 36 — verified

Added 12 academic tools to the existing calculator workbench. The first six cover capacitive and inductive reactance, series impedance, ideal resonant frequency, and RC and RL time constants. The second six cover synchronous speed, motoring slip, efficiency, single-phase apparent power, reactive-power magnitude and pure-sine RMS/peak conversion.

Chromium calculator-flow passed reference examples for all 24 tools, changed-input calculations and reset for the 12 new tools, both RMS directions, alternate legacy methods and conversion, numeric and domain validation, and 390 px layout. Models are ideal academic examples. Changed files: `src/Calculators.tsx`, `src/academicCalculators.ts`, `tests/calculator-flow.mjs` and this log. This checkpoint also normalizes checkpoint 35 controls through the shared typed constructors. Next: checkpoint 37.

## 37 — verified

My Learning now uses a versioned local snapshot. It migrates prior lesson records, motor bookmarks, motor quiz scores and motor section progress. Category completion is computed from the 95 lessons. The dashboard handles bookmark removal, recent lessons, up to 50 quiz attempts per lesson, JSON export, explicit replacement on import, and confirmed reset. Feedback retains voluntary local export and now offers local deletion. Quiz history previously contained only the latest result per lesson, so migration can preserve only that earlier result. The dashboard and feedback require no account or backend.

Focused Chromium progress-flow passed legacy migration, category totals, restored motor section, bookmark removal, multiple quiz attempts, persistence, export/import, cancellation, reset, and local feedback save/export/delete. Focused course-flow also passed for stability and PID with the new progress store. Changed files: `src/{App,Dashboard,Learning,Lesson,Community,progress,download,learning.css}`, course registry and types, the three progress-aware browser suites, and this log. Next: checkpoint 38.

## 38 — verified

- Inventory audit matched all 95 documented lesson paths to the library and the 12 category pages, with 42 3D lessons and 53 VIS lessons. The separate DC circuit practice is excluded. Search found all 95. Chromium verified keyboard search, Escape dismissal, skip-link focus, phone-width layouts, reduced-motion DC practice, direct lesson and quiz navigation, and unknown-route handling.
- The 94 shared lessons passed Chromium course-flow checks for visible input response, reset, playback where provided, five-question assessment feedback, bookmarks, saved scores and reload. The specialized induction motor passed its separate WebGL, exploded-model, assessment and persistence checks.
- Software WebGL exercised all 42 3D lesson routes for camera movement, component selection and scene interaction. The shared activity diagrams were exercised at 390 px with WebGL disabled. The induction motor passed its dedicated mobile fallback check. Hardware GPU and physical touch-device testing are outside this environment’s coverage.
- The 24 calculator tools and local progress and feedback suites passed. Full `npm run lint`, `npm run typecheck` and `npm run build` passed. Educational review is pending.
- Changed files: `src/App.tsx` restores single-Escape keyboard dismissal of search, `tests/curriculum-flow.mjs` audits the published library, `tests/{course-flow,equipment-flow,machine-flow}.mjs` extend browser coverage, and this log. Next: checkpoint 39.

Local Wrangler generates a `.wrangler/` cache. Git and ESLint now ignore that generated directory. Lint and type checking passed with the local Worker running.

## 39 — release review ready

Wrangler 4.171.0 dry-run accepted the production `dist/` directory (72 files). Local Wrangler browser tests passed library/search, category routes, keyboard and mobile behavior, direct navigation and refresh on deep lesson and quiz URLs, calculators, local progress, feedback and the induction motor’s mobile fallback. The existing `wrangler.jsonc` is unchanged from the start of this phase and `public/_redirects` is absent. The remote account’s `workers.dev` setting was unavailable for inspection. The live endpoint request stopped at a proxy CONNECT HTTP 403.

Updated `README.md`, `RELEASE_NOTES.md` and this log. The development branch is ready for a pull request targeting `main`. Remaining after Prompt 5: expert content review, owner approval for merge and deployment, then live verification of the released routes where accessible.

## 3D equipment realism

Branch: `feature/improve-3d-realism`, based on `main` at `e391363`.

| Model and lesson routes | Geometry and finish |
| --- | --- |
| Three-phase induction motor · `/learn/induction-motor` | Refined the existing sectional assembly with beveled cooling fins and cast edges, fan-guard fasteners, enamel roughness and a terminal-box nameplate. Retained the finned enclosure, stator, copper windings, cage rotor, shafts, fan, cutaway, exploded view and rotating-field animation. |
| Single-phase, three-phase and distribution transformers · `/learn/single-phase-transformer`, `/learn/three-phase-transformer`, `/learn/distribution-transformers` | Added lamination seams, yoke clamps, winding bobbins, copper turns, insulation and hardware. The distribution model adds an enclosed tank, radiator fins, lid and ribbed insulators. Retained signed flux and distribution energy markers and the distribution cutaway toggle. |
| Photovoltaic panel · `/learn/solar-photovoltaic-systems` | Added an aluminum frame, coated glass, 60-cell pattern with collectors, backsheet and rear junction enclosure. The new assembled/exploded selector separates the glass, cell array and backing for inspection. The light control and normalized output model are unchanged. |
| Circuit breaker · `/learn/circuit-breakers` | Added a molded cutaway housing with recessed fasteners, pivoting copper contact arm, contact faces, mechanism support and selectable arc chamber. Preserved the normal/protective state and path marker. |
| Wind turbine · `/learn/wind-energy-systems` | Added a tapered tower with base and flange details, streamlined nacelle and spinner, and three smoothly shaded blades with spanwise taper and twist. Preserved the illustrative relation between wind input, rotation and relative power. |
| Digital multimeter · `/learn/digital-multimeter` | Added a handheld housing, protective rubber, side grip ribs, recessed sockets, rotary selector and LCD. Synthetic mode selection updates both the dial indicator and displayed number and unit. |
| Oscilloscope · `/learn/oscilloscope` | Added a beveled bench enclosure, feet, vents, a recessed graticule, dials, buttons and connector recesses. The screen uses a single dynamic line for the same synthetic waveform. |

Priority scenes now use a procedural studio environment, warm key and cool rim light, sRGB output, ACES tone mapping, 512² shadows on parts and the ground, and a depth gradient. Shared viewers fit each model to the viewport and preserve the existing camera and selection controls. Motor camera reset clears pending drag inertia. The other lesson models keep their lighting.

Performance decisions: geometry stays procedural and viewer modules remain lazy-loaded. Repeated hardware, winding turns and enclosure details are instanced. Lightweight local canvas textures provide the nameplate, PV grid, surface roughness and instrument markings, with no asset downloads. Draws are coalesced to one animation frame, the motor stops scheduling frames at rest, and the shadow map is refreshed when casting geometry changes. The studio caps pixel ratio at 1.35 on coarse pointers and 1.65 otherwise. The new geometry and shadow pass add GPU work at interaction time. Build comparison against `e391363`: all JavaScript chunks together increased by approximately 7 KB gzipped, with the root entry increasing by less than 0.1 KB.

Further refinement: the other machine, energy, protection and instrumentation models remain candidates for an equipment-specific pass. This pass uses generic educational approximations. Manufacturer-specific dimensions and professional content validation remain outside the completed work.

Verification: lint, type checking and production build passed. Chromium with software WebGL passed desktop camera orbit, zoom, pan, part selection and model state checks on the nine updated lesson routes. The motor retained exploded view, cutaway, projected labels, animation and quiz persistence. The 390 px touch suite passed orbit and reset on all nine routes, plus the motor and PV layer controls. The 390 px WebGL-disabled suites verified accessible diagrams and the shared assessments, bookmarks and persisted scores. Physical touch devices and hardware GPU frame rates were outside this test coverage.

## Blender transformer integration

`feature/blender-transformer-integration` starts from `main` at `bd6260c`. The new inspector is scoped to `/learn/three-phase-transformer`. The signed phase-flux diagram, lesson content, assessment, navigation and browser-local learning progress use the existing course architecture. The editable Blender master and full-resolution previews remain in the local ImmersEE assets folder.

| Area | Previous procedural viewer | Blender GLB viewer |
| --- | --- | --- |
| Visual quality | Open active assembly with procedural core, windings and hardware | Finished oil tank, porcelain bushings, radiator banks, nameplate and cutaway copper layers. Studio and dark presets share the existing site theme and lighting helpers. |
| Model payload | Zero dedicated model download. Geometry was generated from JavaScript. | 2,155,312-byte GLB, 29.9 kB of component metadata, and three 40–59 kB WebP fallback previews served only as needed. The GLB shares four families of matching phase geometry across distinct nodes. |
| Interactivity | Orbit, pan, zoom, reset, and four component groups. The phase activity animated the flux markers. | 29 individually addressable nodes including four cutaway variants, three views, reversible assembly motion, play/pause, fullscreen, raycast picking, a component information panel, and projected callouts. The lesson activity still animates the signed flux diagram. |
| Performance | Smaller payload and simpler scene. Camera redraws settled to zero at rest. | 87,551 unique triangles and 126,147 visible assembled triangles. The richer scene increases drawing work and initial download size. The GLB loads near the viewer, rendering settles to zero at rest, and playback uses lower pixel density and less frequent shadow refreshes. Offscreen and background tabs suspend rendering. |

The built-in GLB clip drives assembly motion. The manifest maps component IDs to descriptions, local label anchors, camera framing and visibility in each state. The viewer hides omitted nodes from drawing and picking, and routes buried parts to a state where they can be inspected. Hosts without WebGL 2 show the selected camera preview with the same component explanations. The GLB and its metadata are under `public/models/transformer/` and the GLB byte hash matches the editable master's export.

`npm run lint`, `npm run typecheck`, `npm run build` and the Wrangler 4.171.0 deployment dry run passed. The production build's shared Three.js chunk is 603 kB minified (155 kB gzip), slightly above Vite's 600 kB advisory. It was 543 kB minified (139 kB gzip) on the baseline. Software Chrome measured zero idle draws on both, with 61 draws for a camera reset on the older 934 × 390 stage and 98 on the new 932 × 560 stage. Those counts describe the tested scene and do not measure hardware GPU speed.

Local Wrangler served the production lesson and quiz deep links and the GLB with `model/gltf-binary`. `tests/transformer-flow.mjs` passed desktop and emulated mobile checks for asset isolation, progress, picking and highlighting, state changes, playback and pause, callout spacing, touch, camera reset, fullscreen, refresh, and the three WebGL-disabled previews. `tests/course-flow.mjs three-phase-transformer` passed the existing five-question assessment, bookmarking and progress after a refresh. Set `BASE_URL` and `CHROMIUM_PATH` to reproduce the suites. Production deployment requires owner approval.

## Phase 1 — Blender electrical machines

Baseline `3af126b` on `feature/blender-phase-01`. See [BLENDER_WORKFLOW.md](BLENDER_WORKFLOW.md) for local source locations, versioned backup rules and the checkpoint process.

### A1 — Three-phase induction motor

The `/learn/induction-motor` lesson uses an original finned motor with an enclosed fan, separate bearings, a laminated stator, three winding groups, a laminated rotor, cage bars, and a keyed shaft. The viewer opens on the cutaway and updates the original lesson component information. Assembly, cutaway, and conceptual rotating-field motion use three clips and 25 selectable meshes. The 2,405,044-byte GLB was re-imported and inspected separately in Blender. The original lesson content, quiz, saved progress and homepage demonstration retain their existing behavior.

Verified lint, type checking, production build and Wrangler 4.171.0 dry run. Software Chromium passed the 1440 px and 390 px viewer tests, all fallback images, camera interaction, the motor assessment, bookmarks and progress persistence. The three-phase transformer regression suite passed. Vite reported the existing shared Three.js size advisory.

### A2 — Single-phase induction motor

The `/learn/single-phase-induction-motor` lesson uses a compact capacitor-run motor with individually selectable main and auxiliary windings and a frame-mounted capacitor. The existing lesson isolates the main winding and keeps the cage stationary. Its phase slider and representation selector drive the GLB's pulsating resultant or counter-rotating component vectors and the original end-view diagram. The 2,492,612-byte GLB contains 26 selectable nodes and three clips. The editable master, three studio renders and six backups are in the designated equipment folder.

The model was re-imported into a separate Blender scene. The desktop and mobile checks exercised lesson-driven motion and view controls. All three fallback images decoded. The existing five-question assessment, bookmarks and local progress passed, along with the three-phase induction viewer regression. Lint, type checking, production build and Wrangler dry run passed.

### A3 — Brushed DC motor

The `/learn/dc-motor` lesson uses an original motor with a cast oxide-enamel frame, stationary field poles, armature core and windings, copper split ring, and stationary graphite brushes. The existing angle input turns the armature. The signed current input changes the direction of the conceptual torque arrow and the original torque plot and calculation. The 1,666,952-byte GLB has 22 selectable nodes and three clips. A separate Blender import preserved the component IDs and clips. The native master, versioned backups and all three studio renders are in the DC Motor equipment folder.

ESLint, TypeScript, production build and Wrangler dry run passed. The 1440 px and 390 px browser checks passed for part selection, scene modes, motion, signed torque reversal, camera, theme, labels and fullscreen. All three fallbacks decoded. The original five-question assessment and local progress checks passed in Chromium.

### B1 — Synchronous motor

The `/learn/synchronous-motor` lesson uses an original cast-frame synchronous motor with an upper cooler, brushless exciter, selectable excitation windings, three stator winding groups and a salient-pole rotor. The existing load-angle slider controls the gap between the teal stator field and amber rotor axis. The two vectors turn at the same illustrative speed. The original end-view diagram and torque calculation follow the same lesson controls.

The 2,108,188-byte GLB re-imported into a separate Blender scene with 25 named, selectable meshes and three clips. The editable master and six numbered backups include the assembled and cutaway studio scenes. All three studio previews also have lightweight WebP versions for the website.

ESLint, TypeScript, production build and Wrangler dry run passed. The 1440 px and 390 px browser checks verified lesson-driven motion, model states, selection, camera, labels, theme and fullscreen. All three WebGL fallback previews decoded. The existing assessment, bookmark and learning progress persisted in Chromium.

### B2 — Electrical generator

The `/learn/electrical-generator` cutaway exposes a rotating copper loop, opposed stationary poles, continuous slip rings and graphite collector brushes. The existing angle and speed controls drive the GLB rotation and remain synchronized with the voltage and power plots. The ideal-load setting displays current direction through both half-cycles. Open circuit retains induced voltage with zero load current.

The 945,068-byte GLB has 21 selectable nodes and three clips. Separate Blender re-import preserved the nodes and clips. The editable master, six backups and the three studio renders are in the Electrical Generator asset folder.

ESLint, TypeScript, production build and Wrangler dry run passed. Software Chromium passed both viewport sizes, the three WebGL fallback previews, load-current reversal, the 90° voltage and power readings, component controls, the assessment and persisted learning progress.

### B3 — Alternator

The `/learn/alternator` lesson now uses an original industrial alternator with an ochre barrel, ventilation grille, drive flange and output enclosure. Its sectioned stator exposes all three winding groups and the revolving two-pole rotor, excitation windings and brushless exciter. The existing angle and speed controls drive the rotor and the moving field marker alongside the three phase-displaced waveforms.

The 2,234,856-byte GLB has 24 selectable components and three clips. A separate Blender import preserved each component and the clips. The native master, six revision backups and assembled, exploded and cutaway PNGs remain in the Alternator equipment folder.

Lint, type checking, production build, Wrangler dry run, 1440 px and 390 px interaction checks, WebGL fallback and the existing assessment and progress checks passed.

### C1 — Single-phase transformer

The `/learn/single-phase-transformer` lesson now uses an original dry-type transformer with a louvered guard, terminal groups, laminated E-I core, compression frames, insulation and separate copper windings. The cutaway exposes both windings on the shared center limb. The phase control reverses the 3D flux indicator at zero crossings and the turns-ratio control scales the existing output curve without changing its frequency.

The 1,068,956-byte GLB has 15 selectable components and three clips. The refined master, numbered revisions through v008, and three PNG studio renders are in the Single-Phase Transformer equipment folder. A separate Blender re-import preserved all component IDs and the assembly, cutaway and flux clips.

Lint, type checking, production build and Wrangler dry run passed. The desktop and mobile browser checks verified flux reversal, turns ratio, model modes, selection and all fallback images. Assessment and learning progress passed.

### C2 — Distribution transformer

The existing `/learn/distribution-transformers` lesson uses a cylindrical pole-mount transformer with a domed steel cover, ribbed porcelain bushings, pressed cooling surfaces, sectional oil region, a laminated core and paper-wrapped winding groups. The housing selector and viewer controls stay synchronized across all three views. The existing energy-transfer animation moves the diagram cursor and a selectable 3D indicator in the enclosed and cutaway views.

The GLB is 1,411,620 bytes with 20 selectable nodes and three clips. The stand-alone Blender master, six versioned backups and all three PNG renders are in the Distribution Transformer equipment folder. The re-import preserved the named meshes and all clips.

ESLint, TypeScript, production build and Wrangler dry run passed. Chromium verified energy motion, view synchronization, component selection, desktop and mobile controls, all three fallback images, assessment and persisted progress. The existing three-phase transformer passed the full viewer regression, including no idle renders and mobile touch interaction.

### Revised MVP catalog and curriculum audit

The registry exposes 40 lessons across Electrical Machines, Power Systems, Electrical Protection, Electrical Instrumentation and Renewable Energy. Each category has eight lessons. There are 26 lessons registered as 3D and 14 as scientific visualizations or simulations. All eight Electrical Machines lessons have verified Blender assets. The distribution transformer under Power Systems is the ninth verified Blender lesson across the five categories. The [curriculum and interactive simulation inventory](CURRICULUM_INVENTORY.md) records actual routes, controls, assessments, asset sizes, test coverage and remaining equipment work.

`src/categoryAvailability.ts` governs category access. Electrical Fundamentals, Electrical Circuits, Electronics, Industrial Automation, Electromagnetism, Electrical Design and Control Systems are Coming Soon. Their lessons stay in the source registry. Previous lesson, assessment and circuit-practice links open the matching category page. Active counts, recommendations, search and dashboard omit archived lessons, and progress import and export retain their records.

Chromium verified input response, reset, assessment and progress across all 40 active lessons, including the dedicated induction motor assessment. It also verified archived routes, search, mobile width, progress import and export, and all 24 calculators. Lint, TypeScript, Vite production build and Wrangler 4.171.0 dry run passed. A local Worker served direct lesson and quiz paths, the component manifest and the GLB with its expected MIME type. Shared Three.js code remains above Vite’s 600 kB advisory by about 3 kB minified. Physical-device performance and instructional expert review remain open.

Phase 2 work is scoped in the inventory. The phase branch targets `main` for review.

## Phase 2 — Electrical Protection and Power Systems

`feature/blender-phase-02` starts from `main` at `9dfd906`, the merged Phase 1 baseline. Runtime registry inspection confirmed five active categories, seven Coming Soon categories, 40 active lessons and 26 equipment-based 3D lessons. Nine Blender integrations are present. Phase 2 covers 16 lessons, with six procedural equipment lessons to upgrade, nine scientific simulations to refine and the distribution transformer already verified. The current transformer, voltage transformer and disconnect switch will be study components in the existing substation lesson, with dedicated Blender assets.

PR #6's hosted failure occurred after the site build, when the preview command rejected the missing Wrangler `previews` block. The one-file preview fix passed the hosted check in [PR #7](https://github.com/CZKDYN/IMMERS-EE/pull/7). Phase 2 carries the same verified preview configuration so its branch can run the hosted check.

### A1 — Molded-case circuit breaker

The existing `/learn/circuit-breakers` activity uses an original molded three-pole assembly with separately selectable fixed and moving contacts, terminal wells, insulating barriers, mechanical linkage and arc chambers. The normal and protective options synchronize the contact-bank clip, continuity marker and SVG readout. The simulation models the ideal gap.

The 654,444-byte GLB contains 14 selectable nodes, 24,678 triangles and three clips. The local equipment folder includes the editable master, six numbered backups and the assembled, exploded and cutaway PNGs. Separate Blender re-import, desktop and mobile Chromium, all fallback views, assessment, progress, ESLint, TypeScript, production build and local Wrangler dry run passed.

Pushed as `697cf3e`.

### A2 — Ceramic cartridge fuse

The `/learn/fuses` lesson uses an original ceramic cartridge with metallic ferrules, separately selectable element sections and a conceptual mineral filler. The existing selector changes the actual center-element geometry and the continuity diagram together. The 484,052-byte GLB contains 10 selectable nodes, 21,243 triangles and three clips, all verified through Blender re-import. The local master, six backups and three studio PNGs are in the Fuse equipment folder.

The 1440 px and 390 px Chromium suites passed the visual-state switch, selection, camera controls and the WebGL-disabled preview of each state. Assessment and progress persistence, ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `8ef8d97`.

### A3 — Panel-mounted protective relay

The `/learn/protective-relays` lesson uses an original industrial chassis with a read-only face, terminal banks, board supports and separately selectable sensing, decision and response boards. The reference case keeps the marker in sensing. A recognized fictional event extends the same marker through decision to the response stage. The lesson retains its original distinction between a response signal and physical interruption.

The 896,476-byte GLB contains 14 selectable nodes, 33,611 triangles and three clips. The local Blender master, numbered backups through v008 and assembled, exploded and cutaway PNGs include the improved board supports. Separate Blender re-import verified the named nodes and the signal animation.

Desktop and mobile Chromium passed the lesson-driven motion, viewer controls and diagram fallback. Assessment, progress, lint, types, production build and Wrangler dry run passed. Pushed as `697a075`.

### B1 — Top-core current transformer

The existing `/learn/electrical-substations` lesson offers a **Current transformer** equipment study alongside its substation overview. The model exposes a one-turn primary conductor, steel toroidal core, copper secondary winding, sectioned porcelain column and secondary signal leads. The three study stages highlight the relevant part and animate the corresponding primary, magnetic or secondary path. The overview continues to use its existing energy path controls.

The 916,320-byte GLB contains 14 selectable nodes, 36,472 triangles and three clips. The local Current Transformer folder contains the Blender master, numbered backups through v006, metadata, and three studio renders. Independent Blender re-import verified the exported equipment and animations.

Desktop and mobile Chromium verified that the overview leaves the GLB unloaded, the stage selector moves the teaching marker and highlights each named part, and WebGL-disabled mode can display all three studio previews. The existing substation assessment, local progress, ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `624b7f3`.

### B2 — Single-pole inductive voltage transformer

The **Voltage transformer** study in `/learn/electrical-substations` adds an original ribbed steel tank and porcelain entrance. The cutaway exposes the laminated rectangular magnetic core, separate copper windings, core clamps, primary feedthrough and secondary sensing leads. The study traces the applied voltage, magnetic coupling and scaled secondary signal, with stage-specific component highlighting. The current transformer study and substation overview remain available through the same equipment selector.

The 915,444-byte GLB contains 16 selectable meshes, 36,263 triangles, 16 materials and three clips. The local Voltage Transformer folder contains the Blender master, numbered backups through v006, metadata and three studio renders.

Independent Blender re-import verified the exported meshes and clips. Desktop and mobile Chromium confirmed all three sensing stages, selection, model motion, studio mode controls and the three fallback images. The existing substation assessment, browser-local progress, lint, type-check, production build and Wrangler dry run passed.

Pushed as `8f4db0b`.

### B3 — Center-break disconnect switch

The **Disconnect switch** study in `/learn/electrical-substations` uses a fictional single pole with two glazed support columns and separate contact arms. The connected study traces a continuous metal path. The visible-gap study pivots the two arms apart and synchronizes the same motion with a diagram. The cutaway exposes the mechanical drive shafts, gears and link.

The 795,604-byte GLB contains 12 selectable meshes, 27,732 triangles, 14 materials and three clips. Separate Blender re-import passed, including both arm animation channels. The local Disconnect Switch folder includes the editable master, numbered Blender backups through v006, metadata and three studio PNGs.

Desktop and mobile Chromium verified the contact geometry change, arm motion during playback, component selection, the studio modes and all three WebGL fallback images. The substation lesson assessment and browser-local progress passed, along with lint, type-check, production build and the local Wrangler dry run.

Pushed as `e89f23a`.

### C1 — Fictional electrical substation

The `/learn/electrical-substations` overview uses a fictional teaching yard with selectable arrival and departure gantries, insulated buses, conductors, a voltage conversion transformer, sensing and isolation bays, and a separate teaching platform. The cutaway exposes the conversion transformer’s core and windings. The existing Arrival, Voltage conversion and Departure selector highlights the relevant component and moves the transfer marker through the matching stage.

The native Blender master keeps full-detail original geometry and reuses appropriate source parts from the ImmersEE distribution transformer, voltage transformer and disconnect switch. The optimized GLB contains 17 selectable meshes and three clips. Selective simplification and shared materials reduced the export from 3,324,840 to 2,010,368 bytes, from 125,144 to 75,367 triangles and from 41 to 22 materials. The exploded view separates the center transformer and both windings above the site platform. The cutaway camera frames the transformer at a closer scale to reveal the core and windings.

The final GLB passed independent Blender re-import. Desktop and mobile browser tests passed the three learning stages, selection, playback, fallback views, assessment and local progress. ESLint, TypeScript, production build and Wrangler dry run passed. The editable asset includes backups through v008 and the archived earlier exploded revision.

Pushed as `f9c55ed`.

### C2 — Lattice transmission tower and suspension insulators

The existing `/learn/transmission-towers-and-insulators` lesson uses an original tapered suspension tower with galvanized legs, diagonal bracing, crossarms, individual porcelain suspension strings, clamps and shortened sagging conductor spans. The cutaway focuses on one suspension string and its fittings. The original overlay selector reveals qualitative electric-field curves and a trace that students can play and pause.

The 1,786,488-byte GLB contains 14 selectable meshes, 64,620 triangles, nine materials and three clips. In the final revision the cutaway shows separate metal fittings divided by porcelain. The local Transmission Tower folder contains the editable Blender file, numbered source and export backups, component metadata and three studio PNGs.

The final revision passed separate Blender re-import, desktop and mobile Chromium checks, all three WebGL fallback views, the existing assessment and local learning progress. ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `f9dd4b3`.

### C3 — Polymer-housed surge arrester

The `/learn/surge-protection-devices` lesson uses an original arrester with molded silicone sheds, a grading ring, distinct electrodes, fiberglass supports and a selectable metal-oxide disc stack. The existing trace scenario selector exposes the transient path in cutaway. The waveform cursor and GLB marker advance together while preserving the original normalized waveform functions and attenuation factor.

The 846,444-byte GLB contains 12 selectable meshes, 33,263 triangles, ten materials and three clips. The local Surge Protection Device folder contains the native master, numbered backups, component metadata and three studio PNGs.

Independent Blender re-import passed after recovery. Desktop and mobile Chromium confirmed that the trace scenario activates the cutaway overlay and playback moves the marker. All three WebGL fallback previews, the existing assessment, local progress, ESLint, TypeScript, the production build and the Wrangler dry run passed.

Pushed as `8b8a784`. The [hosted Workers check for the equipment checkpoint](https://github.com/CZKDYN/IMMERS-EE/runs/146098685880) passed.

### D — Scientific simulations and complete category coverage

All five Power Systems simulations now expose responsive readouts tied to the selected study. Students can trace the four transfer stages, reconcile the fictional energy balance for different generation sources, compare normalized current and resistive loss, inspect assigned distribution shares, and compare reference and measured waveforms with event shading. All four Electrical Protection simulations add corresponding readouts for branch availability, bonding and ground reference, intended and unintended current paths, and coordination outcomes.

An audit of the live lesson registry confirmed **40 active lessons, 26 equipment activities, 14 scientific activities, five active categories, and seven Coming Soon categories**. Across the MVP there are **15 verified Blender lesson routes**, plus three selectable substation studies. The two Phase 2 categories contain 16 lessons. The six refreshed equipment lessons and preserved distribution transformer cover all seven equipment routes. The remaining nine lessons now have reviewed scientific simulations. There is no additional equipment route to model for Phase 2.

The final audit reopened every Phase 2 Blender master in background mode, re-imported all nine GLBs into isolated scenes and matched the runtime GLB hashes to the local exports. Chromium covered all 16 lesson activities, five-question assessments and browser-local progress. Desktop and mobile simulation checks exercised every scenario, the waveform comparisons, generation balance, distribution shares, transmission square-law loss and playback reset. The curriculum and progress suites, targeted WebGL regressions for the substation, arrester and preserved distribution transformer, ESLint, TypeScript, production build and the Wrangler dry run passed. [Lesson inventory](CURRICULUM_INVENTORY.md)

Chromium used software WebGL and emulated touch. Physical-device performance, cross-browser validation and independent educational review remain open. The build retains Vite’s size advisory for the shared Three.js chunk. Phase 2 is on `feature/blender-phase-02` for owner review.

Wrangler’s local Worker served direct and refreshed lesson and quiz URLs. The surge arrester’s GLB served as `model/gltf-binary` with its expected size and component metadata.

## Phase 3 — Renewable Energy and Electrical Instrumentation

[PR #8](https://github.com/CZKDYN/IMMERS-EE/pull/8) is merged. Phase 3 starts from `main` at `0c2049c` on `feature/blender-phase-03`. The prior phase’s 16 lesson audits and its nine Blender exports are recorded in the local inventory. GitHub Actions and the Workers preview passed on the verified Phase 2 head. [GitHub Actions](https://github.com/CZKDYN/IMMERS-EE/actions/runs/47655639258/job/146101277620) · [Cloudflare Workers](https://github.com/CZKDYN/IMMERS-EE/runs/146101214421)

The opening registry audit confirmed five active and seven Coming Soon categories, 40 active lessons, 26 equipment activities and 14 science activities. Fifteen lesson routes start Phase 3 with verified Blender integrations, alongside three additional substation studies. Renewable Energy and Electrical Instrumentation contain the 11 remaining equipment routes and five scientific simulations. Existing category availability, assessments and learning progress are retained.

### A1 — Crystalline photovoltaic module

The `/learn/solar-photovoltaic-systems` lesson uses a 60-cell crystalline module on an angled teaching support, with separate glass, encapsulant films, backsheet, cell array, collection fingers, busbars and junction housing. The original light input controls an incident-light overlay and a relative-output readout. Assembled, exploded and cutaway modes share the same reusable viewer and metadata structure.

The 917,320-byte GLB contains 17 named meshes, 34,400 triangles, 14 materials and three clips. The final revision adjusts the glazing so the silicon cells and collection grid remain visible through the cover. The standalone Blender master, studio renders and numbered backups are stored in the Solar Photovoltaic Systems equipment folder.

The final GLB passed independent Blender re-import, desktop and mobile viewer tests, touch orbit and camera reset, and three WebGL fallbacks. The activity’s existing assessment and browser-local progress passed alongside ESLint, TypeScript, the production build and Wrangler dry run.

Pushed as `9efcf82`.

### A2 — Photovoltaic cell cross-section

The `/learn/solar-cell-operating-principles` lesson examines an enlarged conceptual silicon cell with separate absorber, emitter, junction, front and rear contacts, and antireflection surface. The three model states expose the layers at different levels of detail. The incident-light input drives the original ideal relative output and the photon, electron and hole illustration.

The 302,460-byte GLB contains 13 named meshes, 10,569 triangles, 15 materials and three clips. Its editable source and previews are stored in the Solar Cell Operating Principles folder.

Independent Blender re-import passed. Desktop and mobile Chromium verified the three poses, selection, the incident-light response and moving carrier traces. The studio fallbacks, assessment, local progress, ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `06d2abc`.

### B1 — Geared wind turbine

The `/learn/wind-energy-systems` lesson uses a geared turbine with three swept composite blades, a bolted tubular tower and a sectioned nacelle. The cutaway exposes the main shaft and bearing, speed-conversion gears and finned generator. The original speed parameter controls rotor motion, while the graph and cursor show the ideal cubic relationship between relative wind speed and relative power.

The 628,420-byte GLB contains 14 selectable meshes, 21,134 triangles, 11 materials and three clips. The editable model and three studio renders are in the Wind Energy Systems folder.

Blender re-import, desktop and mobile Chromium, all pose fallbacks, rotor motion and the cubic readout passed. The original assessment and saved progress, linting, type-checking, the production build and the Wrangler dry run passed.

Pushed as `07df2f2`.

### B2 — Hydroelectric teaching unit

The `/learn/hydroelectric-energy` activity uses a fictional teaching skid with a sectioned waterway, guide vanes, bronze runner, coupled shaft and generator rotor and windings. The final Blender revision opens the outlet and details the generator endplates. The original relative-flow slider synchronizes the water marker, runner, shaft and generator rotor with the lesson’s 0.7 × flow output.

The 895,420-byte GLB contains 16 selectable meshes, 31,853 triangles, 15 materials and three clips. The native master, three studio renders and backups through v007 are in the Hydroelectric Energy folder.

The final model passed independent Blender re-import. Desktop and mobile Chromium verified the water-flow response, three poses, output readout, viewer controls and WebGL fallbacks. The assessment, local progress, ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `8bb72d6`.

### B3 — Battery energy storage cabinet

The `/learn/battery-energy-storage-concepts` lesson uses a rack-mounted teaching cabinet with a ventilated shell, three storage modules, separate monitoring electronics and a sectioned cell sample. The display follows the original fictional energy balance. The inward and outward markers show the direction of energy transfer in the selected study.

The 703,524-byte GLB contains 25 selectable meshes, 25,036 triangles, 16 materials and three clips. The Battery Energy Storage Concepts folder contains the editable master, three studio renders and six numbered backups. The exported model passed independent Blender re-import.

Desktop and mobile Chromium verified the three poses, energy readings, animated transfer, viewer controls and fallback images. The assessment, browser-local progress, ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `62e6741`.

### C1 — Digital panel voltmeter

The `/learn/voltmeter` lesson uses a painted panel instrument with an inset display, membrane buttons, vented cover, conditioning group and conversion package. All four original synthetic samples update the embedded screen and accessible readout. The cutaway animation follows a virtual reading through the measurement stages.

The 687,284-byte GLB contains 12 selectable components, 24,712 triangles, 15 materials and three animation clips. The Voltmeter asset folder contains the Blender master, the three studio renders and backups through v010. Earlier exports and studio previews are retained in the visual review backups.

Blender re-import and multi-angle visual inspection passed. Desktop and mobile Chromium verified all four readings, the screen update, three poses, operating animation and fallback previews. The original assessment and local progress passed, along with ESLint, TypeScript, the production build and the Wrangler dry run.

Pushed as `74bc7d5`.

### C2 — Digital current indicator

The `/learn/ammeter` lesson presents an upright ammeter with a circular graphite bezel, amber indication and a visible copper shunt in cutaway. The model and accessible readout follow the original four readings in amperes. The operating clip traces the fictional measurement from the shunt to the processor and display.

The 408,012-byte GLB has 11 selectable components, 14,317 triangles, 15 materials and three animation clips. The Ammeter folder contains the Blender master, three studio renders, component metadata and numbered backups.

Blender re-import and studio review passed. Desktop and mobile Chromium verified the four current samples, 3D screen and pose changes, component controls and fallback images. Lint, type-checking, the production build, Workers dry run, assessment and saved progress passed.

Pushed as `3522ec3`.

### C3 — Bench resistance meter

The `/learn/ohmmeter` lesson uses a violet bench enclosure with an indexed control wheel, transport grip and blue resistance display. The cutaway exposes the reference resistor network and conversion processor. The embedded and accessible displays present the same four original synthetic samples in ohms.

The 863,280-byte GLB has 13 selectable components, 31,497 triangles, 16 materials and three animation clips. The Ohmmeter folder contains the master, metadata, three studio renders and six numbered backups.

Independent Blender re-import and visual review passed. The shared viewer now reserves the screen area when laying out component labels. Desktop and mobile Chromium verified all four readings and the viewport updates. The three poses, fallback previews, assessment, saved progress, ESLint, TypeScript, build and Wrangler dry run passed.

Pushed as `46461a0`.

### D1 — Handheld digital multimeter

The `/learn/digital-multimeter` lesson uses a handheld instrument with a ribbed elastomer overmold, kickstand, soft keys and a rotary selector. The selector and embedded screen follow the original voltage, current and resistance modes. The cutaway exposes a shared board, conceptual sensing blocks and display encoding processor.

The GLB is 559,072 bytes with 13 selectable components, 19,567 triangles, 17 materials and three clips. The master, three studio renders and numbered backups are stored in the Digital Multimeter folder.

Independent Blender re-import and studio review passed. Desktop and mobile Chromium verified the three mode readings, screen updates, poses, animation, WebGL fallbacks, assessment and learning progress. ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `6ea9fef`.

### D2 — Digital storage oscilloscope

The `/learn/oscilloscope` lesson uses a bench scope with a carrying grip, grouped channel controls, and sections for acquisition and timebase processing. The mounted waveform and accessible graph use the lesson's original periodic signal. Both respond to amplitude, frequency and playback over the same two-unit window.

The 1,298,368-byte GLB contains 14 selectable components, 49,300 triangles, 17 materials and three clips. The editable Oscilloscope asset and three renders are saved with numbered checkpoints.

Separate Blender re-import and multi-angle review passed. Desktop and mobile Chromium verified the embedded waveform, amplitude and frequency, playback, the three poses, the conceptual cutaway animation and the fallback images. The assessment, saved progress, ESLint, TypeScript, production build and Wrangler dry run passed.

Pushed as `afa8f7a`.

### D3 — Digital bench wattmeter

The `/learn/wattmeter` lesson uses a green industrial power meter with distinct conceptual voltage and current stages and a real-power computation module. The model display follows all three fictional RMS datasets. The accessible comparison uses the same RMS product and power factor to distinguish watts from volt-amperes.

The 688,608-byte GLB has 14 selectable components, 25,254 triangles, 16 materials and three clips. The Wattmeter folder contains the editable asset, metadata, assembled, exploded and cutaway renders, and numbered backups.

Independent Blender re-import passed. Desktop and mobile Chromium verified all three watts and volt-ampere comparisons, the cabinet poses, operating clip and fallback renders. Assessment, browser-local progress, ESLint, TypeScript, production build and the Wrangler dry run passed. A separate file audit matched all 11 Phase 3 web GLBs to their native exports and verified component metadata, preview files and backup presence.

Pushed as `7d113bd`.

### E and F — Scientific simulations

| Lesson route | Updated activity |
| --- | --- |
| `/learn/geothermal-energy` | Animated heat-source, transfer and useful-output stages with a description of the energy at the selected stage. |
| `/learn/renewable-energy-conversion` | Input, converted output and remainder are shown as proportional branches and synchronized readouts against the existing fictional fractions. |
| `/learn/introduction-to-inverters` | Live cursor voltage, steady DC and alternating AC traces, and visible extrema in normalized units. |
| `/learn/electrical-measurement-fundamentals` | Unit-aware comparisons of four samples per quantity, with the selected reading and sample range. |
| `/learn/measurement-accuracy-and-uncertainty` | Ordered samples, a binned distribution, signed mean error, sample spread and an illustrative standard-error band. |

The five activities use SVG and reuse the original controls and mathematical relationships. Desktop and mobile Chromium exercised every scenario and unit, including conservation of the fictional energy balance, signed waveform extrema, and the separate effects of noise, count and offset. The 39 registered lesson flows and legacy induction assessment passed, including navigation, bookmarks, quiz feedback and browser-local progress. The nine Phase 2 science tests, curriculum navigation, progress migration, import/export and reset also passed.

### Active MVP coverage

| Category | Active lessons | Verified Blender lesson routes | Reviewed science lessons |
| --- | ---: | ---: | ---: |
| Electrical Machines | 8 | 8 | 0 |
| Power Systems | 8 | 3 | 5 |
| Electrical Protection | 8 | 4 | 4 |
| Electrical Instrumentation | 8 | 6 | 2 |
| Renewable Energy | 8 | 5 | 3 |
| **Total** | **40** | **26** | **14** |

The registry and inventory list 29 unique GLBs. Three assets share the substation lesson as additional studies covering the current transformer, voltage transformer and disconnect switch. The seven Coming Soon categories retain their archived material and current access rules. [Curriculum inventory](CURRICULUM_INVENTORY.md)

The Phase 3 local asset root contains 11 editable Blender masters, three studio previews per equipment model, metadata, versioned backups and asset reports. Their runtime GLBs total 7,951,768 bytes and load by lesson. The local development logs hold before-and-after screenshots, asset SHA-256 verification and lesson-by-lesson test evidence. [Blender workflow](BLENDER_WORKFLOW.md)

### Final validation

All 11 equipment lessons passed desktop and mobile asset loading, pose transitions, component selection, playback, camera controls, labels, fullscreen and preview fallback. Real touch gestures were emulated for the photovoltaic module, multimeter and oscilloscope. The touch test waits for the viewer to restore the projected anchor positions before checking the oscilloscope reset.

ESLint, TypeScript, the production build and Wrangler 4.171.0 deployment dry run passed. A local Wrangler Worker also served direct and refreshed lesson and quiz URLs, preserved lazy asset loading on the modules page and returned the tested GLBs as `model/gltf-binary` with the expected byte sizes.

The browser audit used software WebGL and emulated touch. Physical-device performance, additional browsers and independent instructional review remain open. Vite reports the existing size advisory for the shared Three.js chunk.

## Phase 4 — Final MVP refinement

### A · Source and layout audit

Phase 3 PR #9 passed GitHub Actions and Cloudflare Workers preview at `f5789fc` and merged into `main` at `8af0647`. Phase 4 begins from that merge on `feature/blender-phase-04`. The baseline inventory records 40 active lessons, 26 equipment routes, 14 science simulations and three extra substation equipment studies. [Phase 3 pull request](https://github.com/CZKDYN/IMMERS-EE/pull/9)

Direct navigation to the induction motor loaded the GLB viewer but omitted the lesson stylesheet. The former procedural viewer owned that import after it moved out of the lesson. In the 1440 px baseline, the legacy wrapper filled the viewport and its bookmark had a browser-default square border. This depended on route history because the home page could load the procedural viewer and its shared stylesheet first.

### B and C · Lesson stylesheet ownership and shared presentation

The induction lesson now imports its own layout rules. The home-page procedural model owns a separate viewer stylesheet. Both lesson implementations use the same centered shell with breadcrumbs, category and progress, bookmark control, assessment entry and links to adjacent lessons. The interaction area has a wide model column and supporting lesson guidance beside it on desktop. At smaller widths the panels stack. The existing induction section history, explanations, equipment selection and assessment route remain in use.

The layout regression test passed in Vite development and production preview. It covers all 40 direct lesson routes at 390 and 1440 px, plus representative routes at 360, 768, 1024 and 1920 px. The test checks the legacy stylesheet, centered widths, overflow, bookmark keyboard focus and persistence, and the induction assessment link.

### D · Equipment framing and callouts

The viewer frames the active model using its projected part bounds and the existing pose-specific camera presets. Component labels look for nearby free space along the projected equipment outline, skip crowded positions, and leave instrument screens clear. Students can show all available labels, pin the selected label, or hide labels. The GLB masters and exports retain their verified geometry.

Desktop and mobile equipment checks passed for the induction motor, electrical generator, oscilloscope and substation, including fallbacks, camera controls, label limits and fullscreen. Emulated touch orbit and camera reset passed on the induction motor, transformer, PV panel, multimeter and oscilloscope.

### E and F · Scientific figures and generator operating point

Shared figures use theme-aware plot frames, grid lines, axis labels, line-style legends and keyboard or pointer inspection. Live markers continue to follow the lesson input and playback. The generator derives its 3D loop position, rotor diagram, voltage waveform, power waveform and operating metrics from the same angle and speed.

Chromium verified ±3 V at 90° and 270° with the speed set to 3 rad/s. The open circuit delivered 0 W and the ideal 2 Ω load delivered 4.5 W at both peaks. Chart inspection, synchronized live markers, camera motion, pause and reset passed at 390 and 1440 px. The early science regression covered all 14 simulation lessons.

### G through J · Category dashboards

- Electrical Machines shows signed current and torque for the DC motor, the standstill field decomposition for the single-phase motor and named winding or phase legend entries in waveform comparisons.
- Power Systems uses a shared proportional energy balance for generation and line losses, with named measured and reference traces in Power Quality.
- Electrical Protection shows the relay stage and the fictional decision in its readout. The coordination diagram identifies supplied and interrupted branches with symbols as well as text.
- Electrical Instrumentation couples the oscilloscope display and accessible trace to the same amplitude and frequency. The timebase readout provides period and window length. The existing sample distribution and uncertainty charts use the shared presentation.
- Renewable Energy labels the steady and alternating inverter traces, identifies the wind power curve and pairs the hydroelectric flow and output indicators with the fixed-head relationship.

The category suite passed the nine Power Systems and Protection studies, all five Phase 3 science studies, and focused equipment and lesson flows for the DC motor, single-phase motor, relay, scope and hydro unit.

### K · Loading, playback and accessibility

Active activity implementations load by related lesson group. The lesson shell and assessment remain available while the lab loads. Standard playback has a labeled rate control, and pauses when the activity leaves the viewport or its tab is hidden. Interactive figures expose keyboard cursor movement and accessible values with units.

The production check verified that the distribution transformer and oscilloscope still mount their separately lazy-loaded viewers. It also verified offscreen pause, resume, rate changes and reset. The local Wrangler Worker served direct and refreshed lesson and assessment routes with correct GLB responses. Wrangler finished its deployment dry run.

### L · Browser acceptance and baseline comparison

The production curriculum run passed all 40 lesson routes and assessments, search and navigation, archive handling, local progress, bookmark persistence, and 24 academic calculators. The science run passed all 14 standalone activities, generator synchronization and the playback lifecycle. The layout matrix exercised 360, 390, 768, 1024, 1440 and 1920 px and both site themes. The raw reports and paired browser captures use the verified Phase 3 build from `8af0647` as the baseline.

Repeated solar-panel camera and pose changes uncovered a one-frame label collision caused by the site's reduced-motion rule starting CSS transitions on label position updates. Labels and leaders now update from a fixed origin with positional transitions disabled. The repeated solar test cleared both 390 and 1440 px. The viewer also reserves its camera and label controls during GLB loading. The mobile oscilloscope test held the GLB response and confirmed equal layout dimensions with the controls disabled and after they were enabled. Observed layout shift for that route fell from 0.197 to zero in the mobile benchmark.

The main minified JavaScript chunk decreased from 586.9 kB to 551.2 kB. Median desktop induction-motor callout readiness improved from 5,955 to 4,661 ms and its longest observed callout decreased from 507 to 34 px. The tested 3D viewers all recorded zero idle draw calls. Mobile generator and oscilloscope callout readiness increased under software WebGL. The raw report retains load time, JavaScript heap, layout shifts and WebGL allocation counts for each sampled route.

Blender MCP responded to a read-only scene check. The runtime audit found 29 distinct GLBs, including three additional substation studies, and all 202 local asset inventory entries matched their expected sizes. The runtime asset files and Cloudflare routing configuration match the Phase 3 Git tree. The original Blender files remain in their inventory locations.

The equipment matrix passed desktop and mobile interaction and WebGL fallback on all 26 equipment lesson routes and the three substation studies. Five representative assets also passed emulated touch orbit and camera reset. The transformer tests validate rendered anchor locations and synchronized playback. The distribution-transformer check waits for its diagram to advance before sampling a model frame.

### M · Release records and publication

The local development logs contain the curriculum and asset audit, simulation inventory, browser test summary, raw benchmark, 12 pairs of screenshots and the Phase 4 delivery report. ESLint, TypeScript, the production build, local Workers routing and the Wrangler deployment dry run passed.

The Phase 4 pull request tracks GitHub Actions and the hosted Cloudflare Workers preview for release review. Physical-device testing in Safari and Firefox and independent instructional review remain part of preliminary evaluation. The browser benchmark used software WebGL. Actual device performance and GPU memory usage need physical-device validation.

## Phase 5 — Learning experience and virtual laboratory

### A · Baseline

Development begins from deployed main commit `e6da791`, the merge of PR #10. The registry and model inventory cover five active and seven upcoming categories, 40 lessons, 26 equipment integrations, 14 standalone simulations and 29 GLBs. The release includes 24 calculators. Phase 4 reports identify generator and oscilloscope first-callout readiness as targets for comparable measurements. Phase 5 work is isolated on `feature/phase-05-learning-experience`.

### B · Homepage and identity

The homepage uses the original motor cutaway preview and opens its existing model on demand. Three featured lessons, category cards, registry counts, the virtual laboratory, calculators, and an optional tour provide learning entry points. Initial homepage and directory visits requested zero GLBs at 360, 768 and 1440 px.

### C through H · Guided laboratory and five categories

The laboratory shares the existing lesson activity controls and scientific views. Drafts carry predictions, trial settings, reflected observations and progress. Completion saves the interpretation result, and repeating an experiment preserves the prior result and lesson history.

- D · Compare the ideal transformer turns ratio and the field-versus-rotor speed of a four-pole induction motor.
- E · Identify stages in a conceptual substation and quantify resistive losses at fixed sending power.
- F · Compare simulated contact continuity with fictional signal recognition.
- G · Compare one-period oscilloscope readings and the effect of an offset in repeated synthetic measurements.
- H · Compare idealized photovoltaic and wind output.

All ten activities passed prediction, hint, both trial controls, distinct synthetic outputs, reflection, assessment, refresh and repeat checks.

### I · Component identification

The assessment mode disables model callouts and explanatory labels before submission. Both mesh clicks and an accessible list use manifest component IDs for scoring. After submission, the viewer identifies and highlights the expected component and the result is saved locally. The ten laboratory assessments and three additional equipment checks passed manifest validation, right and wrong feedback, fallback and retry tests. The single-phase transformer also passed the 3D camera and raycast test.

### J and K · Pathways and My Learning

The five pathways re-order the registered lessons for study and keep every activity open. The dashboard adds guided lab progress, component scores, earned achievements and a downloadable personal study summary. The version 2 progress reader accepts older exports and adds optional laboratory records.

Chromium verified all five pathways, the optional tour and light theme, achievement thresholds, and a progress export/import round trip containing earlier lesson results and new component records.

### L · Scientific relationships

The oscilloscope highlights a period in the displayed time window. Guided samples and existing visuals share the line balance, measurement statistics and wind power functions. The induction comparison computes field and rotor speeds from four poles and the selected slip. Diagram motion remains qualitative.

### M · Accessibility and loading

The guided workspace places sample capture next to the numerical readings and retains each trial’s supporting settings. Component check controls follow the model and equivalent list. The workspace shares the lesson control styling. The generator and oscilloscope load their viewer dependencies without an intermediate activity request. An offline prototype is deferred until cache revisioning, update behavior and browser storage can be tested together.

The homepage renders with the initial app bundle and requests a GLB only when its equipment preview opens. This reduced the candidate’s measured desktop startup layout shift from 0.119 to 0.001. Median cold homepage readiness was 189 ms in Phase 5 and 181 ms in Phase 4. The main minified chunk is 557.0 kB, up from 551.2 kB. Generator and oscilloscope callouts took 2.47 s and 2.28 s in the final mobile viewport samples, up from 2.38 s and 2.25 s. The local report records encoded JavaScript transfer, idle draws and JavaScript heap for software WebGL.

### N · Instructor review readiness

The local Phase 5 instructor inventory includes objectives, source concepts, model paths, working examples, controls, outputs, assessment answers and references for all 40 active lessons. It records equations and example readings for the ten guided activities plus accepted manifest IDs for all 13 component assessments. The preliminary evaluation guide includes voluntary student tasks, instructor checks and device coverage. Independent validation remains pending.

### O · Acceptance and review

The full regression matrix covered all 40 original lesson routes and assessments, 26 equipment integrations, three embedded substation studies, 14 standalone simulations, and 24 calculators. The layout matrix passed from 360 to 1920 px after moving the compact navigation breakpoint to accommodate the added links. Distribution-transformer and wind tests passed focused reruns. Emulated touch tests verified camera reset against rendered component anchors.

The final build passed lint, type-checking and Wrangler’s deployment dry run. Existing GLBs, preview assets, model manifests, and Workers routing configuration match the Phase 4 Git tree. Desktop and mobile comparisons, test results and the benchmark are stored in the Phase 5 local reports. GitHub Actions and the branch preview are tracked on the Phase 5 pull request.

## Phase 6 — Advanced laboratory and product readiness

### A · Verified baseline

Phase 6 starts from main commit `bbf592d`, the merge of PR #11. The production homepage returned HTTP 200 and served the verified Phase 5 application bundle. The curriculum and asset audit confirmed five active and seven upcoming categories, 40 lessons, 26 equipment lessons, 14 standalone simulations and 29 GLBs. Phase 5 adds ten guided laboratories, 13 component assessments and five study pathways to the existing 24 calculator tools. Phase 6 work proceeds on `feature/phase-06-product-readiness`.

### B · Seven-step laboratories

All ten labs now separate concept review, prediction, equipment exploration, trial capture, analysis, explanation and assessment. A recorded trial keeps all parameter settings and its derived reading. The analysis view plots trial readings with an equivalent table. Repeat attempts and comparisons preserve existing completion and component scores. Earlier drafts resume at the corresponding step, and complete Phase 5 submissions with saved trials are available for comparison. Chromium verified all ten workflows, reduced-motion fallback, reload, repeat and Phase 5 migration.

### C · Laboratory reports

Completed attempts have a dedicated report with an optional name, A4 print layout, synthetic settings and observations, graph, written responses, assessment and model limitations. CSV uses separately named parameter columns and observation units. The name stays in report-page memory. Chromium verified report history navigation, print controls, privacy and CSV content. The exported A4 example was rendered and inspected.

### D · Equipment assessments

There are now 26 component assessments across the 26 equipment lessons. Thirteen existing checks retain their questions and IDs. The new checks cover starting windings, commutation, excitation, stationary generation windings, protective elements, instrument signal paths, photovoltaic cells, a hydroelectric conversion chain and battery storage. The single-phase motor check uses both cutaway and assembled views. Chromium validated all 52 questions against the published state manifests, both feedback paths, fallback previews and WebGL picking.

### E · Interactive formula explorers

Nine formula explorers serve eleven lesson routes and seven guided labs. Each shares the relevant simulation or calculator relationship and shows assumptions, variable symbols and units, substitution, a calculated result and a keyboard-inspectable plot. The topics cover ideal transformer ratios, induced emf, rotor slip, real AC power, synthetic discrepancy, period, solar and wind conversion, and the line energy balance. Fixed-value, boundary, shared-model and mobile keyboard checks passed.

### F · Glossary and educational sources

The searchable glossary has 30 terms across the five active categories. It links definitions to lessons and visible components, and context panels expose common terms by keyboard or pointer. All 40 active lessons have structured references. The source audit corrected outdated instrument and geothermal links, validated the specialized protection references with their publishers, and preserves the pending instructor-review status. Chromium verified registry coverage, search, filtering, reload and contextual navigation.

### G · Waveform inspection

The oscilloscope includes a keyboard and touch range probe. Its time coordinate, numeric reading and plot marker use the same trace function as the virtual screen. The waveform, timebase and probe remain available in WebGL fallback. The mobile test checked the probe at a known peak, changed frequency to move that point to a zero crossing and verified the plot and numeric readout agreed.

### H · My Learning and report history

My Learning recommends the current unfinished experiment or the next guided lab for the learner’s category. Each pathway tracks its lesson assessments and guided labs. Recent activity shows lessons, quiz attempts, component checks and saved experiments. Completed reports can reopen the original attempt, and export activity appears in the same browser-local record. Migration, bookmarks, achievements and round-trip progress exports passed.

### I · Offline feasibility

The Phase 5 application and the current branch have no service-worker cache. A previously opened lesson can involve hashed route and visualization chunks, fonts, diagram images, and selectable model files. Reloading an uncached route therefore needs a matching revision of the entry shell and its dependency graph. Defer service-worker caching for this phase. A later opt-in pilot can start with a glossary or explicitly selected explanation pages, with a per-revision cache manifest, byte estimate, atomic refresh and route-level availability indicators. Browser-local progress, exported laboratory reports and CSV files are already available as personal records.

### J · Interface review

Desktop and mobile screenshot review showed cramped step labels and excessive separation between controlling a trial and recording it. The lab heading and mobile step strip now give the workspace more room. Trial presets, the current settings, results and capture share a single panel before the playback controls. Analysis places the chart and table alongside the response field. My Learning groups report history with prior laboratory work and uses consistent section spacing and progress colors. The ten lab workflows and dashboard regression checks passed after polish.

### K · Browser matrix and performance

Chromium 159.0.8154.34, Firefox 159.0 and Playwright WebKit 27.2 passed representative flows at 390, 768 and 1440 px, including emulated touch, both themes, reduced motion, direct links, local progress, real WebGL model and camera controls, and an explicit studio fallback with zero GLB requests. Chromium and Firefox verified Tab order. WebKit verified Enter activation after explicit skip-link focus. Playwright WebKit is an automated browser engine check. The device matrix remains pending.

The shared viewer begins model transfer once a WebGL context is available, overlapping the remaining renderer setup. Abort and renderer initialization failures clean up the transfer and context. The induction motor reserves space while the viewer chunk loads. In three cold software-WebGL runs per route, home readiness was 177 ms in both phases with no GLB transfer. Generator callouts were 2,294 ms before and 2,299 ms after. Oscilloscope callouts were 2,098 ms before and 2,105 ms after. The oscilloscope model request started at 501 ms before and 476 ms after. The induction route showed 4,262 to 4,617 ms and startup layout shift of 0.103 to 0.119. Idle draws remained zero on all sampled routes. The local report preserves raw medians, transfer sizes, heap samples and limits of software rendering.

### L · Instructor and preliminary user evaluation

The review package includes data for 40 lesson objectives and knowledge checks, 29 asset component inventories, ten guided trials and reports, nine formula examples, 30 glossary terms and 52 equipment questions. The guide defines six evaluation tasks for approximately 25 voluntary participants, a questionnaire, a device matrix and an aggregate result template. It records the proposed 70% acceptance, 80% task completion, 70% satisfaction and two-of-five institutional interest targets. Independent review and participant evaluation remain pending.

### M · Release verification

The production candidate passes ESLint, TypeScript, Vite build and the Wrangler deployment dry run. Direct navigation through local Workers serves the SPA for lessons, laboratory and report routes, component assessments, glossary, pathways and My Learning. The oscilloscope GLB retains its binary content type and byte size. The Blender assets, fallback images, manifests and Workers routing files match main.

The production Chromium matrix covers all 40 lessons and assessments, 26 equipment routes, three substation studies, 14 scientific simulations, and 24 calculators. The learning suite also covers all ten laboratory workflows, 26 component checks, formula accuracy, glossary navigation, all five pathways, progress migration, and Chromium, Firefox and Playwright WebKit. The production print recheck verified two readable one-page A4 examples and their CSVs. Local reports hold the detailed results and screenshots. The pull request tracks GitHub Actions and the hosted Workers branch preview.

## Phase 7.1 · Embedded Tutor

### A · Recovery

PR #13 merged into `main` at `cb05212`. The previous local branch was clean. No remote Phase 7.1 branch existed, so `feature/phase-07-embedded-ai-tutor` was created from that merge. GitHub reports write access for the connected account. The Linux checkout contains the 29 existing GLBs. The Windows assets directory and the screenshot named in the brief were not available in this session. The design follows the written brief and existing theme. The production domain returned a cloud proxy CONNECT 403 during verification. No deployment was attempted.

### B–H · Embedded learning workspace

The shared Tutor component now renders in a docked desktop workspace and in a modal tablet or phone drawer, using the existing Tutor API. Shared lesson, equipment, simulation, formula and laboratory entry points publish bounded learning context. Each module or laboratory has its own browser-local conversations. The original standalone storage key is preserved. Lesson and activity state remain mounted while the Tutor is open or closed. The Worker validates laboratory identifiers and steps and calculates supported readings through the same pure functions used by the activities. The published corpus still contains 743 passages. All 22 AI unit tests passed. Next: finish the browser matrix, local Worker verification, performance measurement and release documentation.

### I · Availability and security

Production and preview configuration still set `AI_TUTOR_MODE=reference`. The 22 AI tests passed, including 50 multilingual retrieval cases, exact citation selection, validated context, deterministic calculations, invalid and revoked invites, consent, origin checks, private access, quota ceilings and provider-failure fallback. The browser tests ran against local reference and disabled Workers. Restricted inference security used test providers. This Cloud session had no authenticated Wrangler account, so Phase 7.1 made no live model calls. The groundwork from the Phase 7 evaluation is recorded separately.

### J · Responsive layout and performance

Desktop docks at 1200 px and supports 340, 380 and 420 px widths, with a full-width collapsed state. Tablet and mobile use a native modal drawer. The composer stays at the bottom, the conversation scrolls independently and the model remains mounted. Current formulas open from inline Tutor links and the mobile drawer releases the lesson view. Existing GLBs and animation assets match the baseline.

Three cold Chromium runs per sample compared local Wrangler reference Workers built from `cb05212` and the release candidate. Software WebGL was disabled for timing. Decoded JavaScript is the total observed at the lesson heading or, on the open desktop Tutor, after settings loaded. Timings are the median to the main heading and include local browser and Worker overhead.

| Route and viewport | Decoded JS before → after | Heading time before → after |
| --- | --- | --- |
| Home, 1440 px | 560,471 → 560,473 B | 566 → 553 ms |
| Transmission, 390 px, closed | 641,975 → 646,684 B | 667 → 836 ms |
| Transmission, 1440 px, open | 641,975 → 673,842 B | 751 → 830 ms |

The closed phone route sent zero Tutor API requests. The open desktop route sent one settings GET. Both sent zero automatic questions. Live network and physical-device timing remain unverified.

### K · Regression

Chromium verified all 40 lesson routes, 26 equipment routes and 14 other simulations, all ten guided lab routes and nine unique formula explorers. Representative WebGL checks exercised transformer cutaway, component context, fullscreen and geometry reuse on sidebar resize, and generator diagrams and labels on desktop and phone widths. Equipment, simulation, formula and laboratory demonstrations produced reference or deterministic results. Tablet and phone checks covered focus, Escape, touch, pinned input, opening a formula link, and preserving slider values and scroll position. The standalone Tutor, all ten lab workflows and reports, formula explorer, curriculum, six-width lesson layout, calculators, pathways and saved progress tests passed. Baseline counts are five active and seven upcoming categories, 29 GLB files, 26 equipment assessments, 24 calculators, 30 glossary passages and five pathways. The indexed corpus still contains 743 passages.

### L · Review package

Updated setup, architecture, security, README and release notes. ESLint, frontend and Worker type-checking, exact corpus regeneration, production build and Wrangler 4.171.0 dry-run passed. The dry-run accepted 302 assets, and a local reference Worker confirmed direct lesson and laboratory routes. GitHub tracks remote review and any connected preview. The cloud proxy blocks direct verification of the live `workers.dev` endpoint. Review, live production verification and any deployment remain separate owner actions.

## Version 1.0 production release and feature freeze

- December 7, 2026 Singapore time. Owner-approved [PR #14](https://github.com/CZKDYN/IMMERS-EE/pull/14) merged at `5b82c6ebe19ee7ed38afc9bb2ee8f0dd76209514` after GitHub and Cloudflare green checks for `e98ef8c`. The merge tree matches the reviewed tree. Production GitHub Validate and the Cloudflare Workers build for `immers-ee` completed successfully. [GitHub run](https://github.com/CZKDYN/IMMERS-EE/actions/runs/47763803106) · [Cloudflare production build](https://dash.cloudflare.com/805ba3a879020cd3283c1c5fbe7314fc/workers/services/view/immers-ee/production/builds/3b0fd4f5-c03e-4517-887b-18f53a958414)
- Public Worker configuration for production and previews remains `AI_TUTOR_MODE=reference`, with no inference binding. The local release Worker returns `generation:false`. Evaluator authorization, consent, quotas and fallback are preserved. No live model requests were made for the release.
- The cloud proxy rejected production HTTPS CONNECT with 403 before an origin connection. This limits direct live verification. The identical release build passed the local Worker tests for all 40 lessons, ten labs and nine formula explorers, including responsive Tutor behavior, selected components, simulations, citations and conversation persistence. Software WebGL asset loading, existing progress migration and laboratory A4 print and CSV exports also passed. [Local and production verification checklist](README.md#version-10-deployment-verification)
- Version 1.0 is the completed MVP and is under feature freeze. Phases 8–10 are deferred indefinitely until the owner explicitly approves further work.

## Phase 7.2 · Tutor refinement

The release candidate starts from verified main at `f951c3b` on `feature/phase-07-tutor-refinement`. The supplied attachment contained the written brief. The before screenshots use the recorded Version 1.0 desktop sidebar and phone drawer.

- A component shortcut could retain the part selected when it prepared the question. A retry could also use the settings current at the time of the retry. The Tutor now captures the committed lesson, published asset and part IDs, view, simulation inputs and lab step at submission. It reuses that snapshot for retries. Each turn shows its own validated context, so a student can distinguish an earlier answer about the sectioned stator from a later selection of the laminated rotor.
- The Worker starts with an approved component description, lesson passage, lab explanation or deterministic reading where supported. Distinct cutaway definitions remain separate. Citations open the exact published text below the explanation. Material and comparison requests require supporting evidence. Translations are used only where maintained for the approved passage.
- The existing desktop sidebar and touch drawer retain the pinned composer and independent conversation scrolling. Suggestions follow the current learning context. The existing detailed response setting exposes fuller excerpts. Course assets, browser-local progress, public reference mode, restricted evaluator authorization and quotas are preserved.
- The corpus contains 743 passages. ESLint, frontend and Worker TypeScript checks, corpus regeneration verification, all 24 AI tests and the production build passed. Wrangler dry-run accepted 302 assets. Provider tests use controlled fixtures. No live model requests were made for Phase 7.2. Educational review and physical-device checks remain open.
- Chromium verified approved answers in assembled, exploded and cutaway views for all ten specified equipment routes. It exercised rapid selection, selection changes during a pending response, retry, reload and opening the matching citation with the keyboard. Desktop, tablet and phone checks covered GLB retention on resize, the pinned composer, independent conversation scrolling, Escape and touch. Curriculum, progress migration, formula explorer, all ten lab workflows, lab report export and six lesson widths passed.

Phase 7.2 awaits owner approval. The Version 1.0 feature freeze and deferral of Phases 8–10 continue.

## Phase 7.3 · Academic Tutor workspace

Development branch `feature/phase-07-tutor-workspace` starts at production merge `4d52a0c`. The Tutor now has a resizable desktop workspace and a full-height mobile drawer with Chat and Sources tabs, keyboard citation navigation, separate history and settings, and a pinned composer. Submission and retries preserve the captured lesson and activity state. The conversation now scrolls to a new answer before paint, including after the retained thread reaches ten turns.

Reference Mode can assemble a direct answer and separately cited supporting theory from the published index. Simple, Standard and Detailed modes vary explanatory depth and preserve the response preference locally. Grounding restrictions, evaluator authentication and production bindings remain in place. This work covers the Version 1.0 Tutor only.


Validation passed for lint, both TypeScript checks, corpus regeneration, 29 AI tests, the production build and a Wrangler dry run with 303 static assets and only the reference-mode binding. The three Tutor flows and the responsive workspace suite exercised reference-only and disabled Workers, desktop and touch widths, stale-request isolation, citations, retained context and scroll after ten turns. The matched 69-question comparison recorded 60 reference answers and 12 answers with multiple sources. No provider requests were made. See the evaluation report for the methodology and limitations. [Phase 7.3 evaluation](AI_EVALUATION_REPORT.md#phase-73-workspace-evaluation)

The unchanged learning inventory contains five active and seven archived categories, 40 active lessons, 26 equipment lesson integrations, 29 GLBs, 14 scientific simulations, ten virtual labs, nine formula explorers and 24 calculators. The Phase 7.3 preview is tracked in pull request 17. [Pull request](https://github.com/CZKDYN/IMMERS-EE/pull/17)

The full equipment assessment suite passed on the exact baseline and candidate builds, including studio-preview fallback, feedback, saved scores, WebGL camera and raycast interaction. The report suite produced CSV and PDF artifacts. Calculator and pathway suites verified all 24 tools and the five active learning paths.

## Phase 7.3.1 · Full-height docked Tutor

Development branch `feature/phase-07-docked-tutor` starts at the verified Phase 7.3 merge, `7e4442e`. The embedded Tutor previously lived inside a centered grid capped at 1770 px. Its sticky panel also used a fixed 76 px top offset. The dock now occupies the right column of the application beneath the header's natural grid row. The lesson scrolls independently, including its footer links. Closing the dock restores the ordinary page layout.

Desktop resize writes the active grid width once per animation frame and stores the preference when the operation finishes. The dock keeps the equipment, chart and Tutor components mounted. Expanded reading mode preserves the lesson's scroll position, and mobile and tablet retain the modal drawer with a viewport-aware composer.

The change is limited to the learning shell, Tutor presentation and related browser coverage. Existing equipment, simulations, reference answers and authorization controls remain unchanged. Version 1.0 stays within the feature freeze and Phases 8–10 remain deferred.

The desktop comparison measured a 22 px Tutor inset at 1440 px and a 75 px inset at 1920 px on the production baseline. Both are 0 px in the candidate. At 1920 px the lesson region grew from 1258 px to 1439 px while the Tutor remained 480 px wide. The embedded layout adds 2,960 uncompressed bytes across its lazy JavaScript and CSS. A keyboard resize changed the transformer drawing buffer from 884 px to 836 px, and the selected callout stayed within the frame. The viewer kept its canvas, one model load and selected component through the layout changes.

Lint, both TypeScript checks, corpus validation, all 29 AI tests, the production build and Wrangler dry run passed. The Tutor browser regressions exercised all 40 lessons, ten labs, nine formula explorers and ten equipment routes with assembled, exploded and cutaway context. The equipment assessment, simulation, calculator and progress checks also ran. Browser mobile coverage used Chromium emulation. Physical devices and Safari remain unverified.

## Phase 7.4 · Blender-powered scientific laboratories

The equipment bench shares the existing controls, diagrams, readouts and timed state on VIS routes. The electrical transmission pilot passed Blender re-import and desktop Chromium interaction checks. See PHASE_7_4_CHECKPOINT.md for progress.
Verified electrical-distribution: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified fundamentals-of-electrical-protection: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified protection-coordination-fundamentals: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified introduction-to-power-systems: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified power-generation: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified introduction-to-power-quality: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified grounding-and-bonding-concepts: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified overcurrent-and-fault-concepts: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified electrical-measurement-fundamentals: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified measurement-accuracy-and-uncertainty: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified geothermal-energy: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified renewable-energy-conversion: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
Verified introduction-to-inverters: saved BLEND and preview, re-imported GLB, desktop Chromium selection, controls, camera and fallback passed.
