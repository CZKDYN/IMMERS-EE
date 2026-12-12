# Phase 9.1 evaluation · 12 December 2026

## Review path

Open a lesson on the feature preview. Expand **Learning mode** in Ask ImmersEE. On a phone, open the Tutor drawer first.

1. On Electrical Transmission choose Compare, save the baseline and set sending voltage to 1 pu. Compare readings and undo the setting. The table retains the measured loss of 0.6 pu. At 2 pu the same engine gives 0.15 pu.
2. In the induction motor speed lab, write a prediction and continue to Explore. In Experiment, change slip from 2% to 8% at 50 Hz. Rotor speed falls from 1,470 to 1,380 rpm. Ask “What if I increase the frequency?” for a one-step 51 Hz example at 1,407.6 rpm. The live setting stays at 50 Hz.
3. In the induction motor formula explorer, select Solve, set slip to 12% and show the calculation. At 50 Hz the four-pole example gives 1,320 rpm. The explorer and the activity have independent inputs.
4. In Introduction to Inverters choose Experiment and the ideal AC comparison. The two-cycle trace has peaks at ±0.8 pu. The DC input is +0.7 pu. These normalized educational values describe the illustrated model.
5. In DC Motor ask “Isolate the commutator.” Confirm the proposed action. Use Viewer actions to highlight, open exploded and cutaway views, focus and reset the camera. The action changes the local view only after selection.

## Automated evidence

| Check | Result |
|---|---|
| npm run typecheck, lint, ai:corpus:check, test:ai and build | Passed. Both browser and Worker TypeScript projects checked. 51 tests passed. |
| Corpus | 40 lessons, 159 documents and 782 passages. All 531 equipment component and station lookups returned the matching asset, ID, source and excerpt. |
| Curriculum and equations | 26 equipment lesson integrations, 14 benches, 10 labs and nine explorer formulas. Compared bench metrics at both input bounds with the shared engines. Checked lab calculations, restricted assessment steps, snapshots, unsupported changes, follow-ups and citation identity. |
| Browser | 21 functional scripts and one navigation benchmark passed. Chromium with software WebGL, emulated touch and explicit fallback cases. |
| npm audit --omit=dev | Zero known production dependency vulnerabilities reported. |
| Wrangler dry run | 476 asset files, 497.11 KiB Worker bundle, 98.57 KiB gzip. Only static assets and the reference mode variable were listed. |

### Browser scripts

Run these files with Node under `tests/` using the built local Worker as `BASE_URL` and Chrome as `CHROMIUM_PATH`. The disabled-mode test also uses `DISABLED_URL`. The benchmark uses `BASELINE_URL`.

| Area | Passing scripts, with .mjs omitted |
|---|---|
| Tutor, all lesson and lab entry points, citation and fallback paths | study-flow, ai-browser-flow, rag-browser-flow, embedded-tutor-flow, tutor-context-flow, tutor-workspace-flow |
| Equipment and input | equipment-inspection-flow, component-assessment-flow, mobile-accessibility-interactions, hybrid-touch-flow |
| Science and playback | hybrid-laboratory-flow, hybrid-fallback-flow, phase03-simulation-flow, system-simulation-flow, scope-probe-flow, lesson-playback-flow |
| Learning tools | calculator-flow, formula-explorer-flow, guided-lab-flow, laboratory-report-flow, progress-flow |
| Performance | embedded-tutor-performance |

The pose sweep sampled ten equipment lessons in all three poses. The new workflow tests cover desktop and phone interactions, calculator baselines for 24 tools, practice feedback gates, report CSV and print layout, browser-local progress, immutable answers, retry and keyboard behavior. Hosted provider failure and timeout handling used local fixtures. No live model was called.

## Limits

This is an engineering evaluation. Independent engineering faculty review, student usability research and physical-device testing are outstanding. Numerical checks demonstrate agreement with the existing educational models. They do not validate the models against field equipment. The control vocabulary is deliberately bounded. Unsupported failure modes or material choices require published evidence. Structured study guidance is in English. The existing reviewed language coverage remains available in the general Tutor. Calculator comparisons use the local method and result panel. Conversational calculation uses the nine registered formulas. Only the three supported waveform sources render a trace.

[Lesson inventory](INVENTORY.md) · [Performance](PERFORMANCE.md) · [Security](SECURITY.md) · [Progress](PROGRESS.md)

## Browser captures

[Desktop viewer](screens/actions-1440.png) · [Mobile viewer](screens/actions-390.png) · [Desktop comparison](screens/comparison-1440.png) · [Mobile waveform](screens/trace-390.png) · [Mobile motor lab](screens/motor-lab-390.png) · [Desktop formula](screens/formula-1440.png)
