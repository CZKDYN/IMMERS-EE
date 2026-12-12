# Tutor security and student control

## Scope

Phase 9.1 adds deterministic study responses and local controls. The public configuration stays in Reference Mode. No student account, provider binding, new storage service, dependency, model download or private reference publication is required. The existing Phase 9.0 consent, access, budget and fallback controls continue to govern provider paths.

## Trust boundaries

- The lesson store holds a short-lived viewer capability object. Only a mounted, non-assessment viewer registers equipment commands. A button click checks the current port, lesson, asset, action, target and available views. A saved suggestion must still match the active part, pose and lab step. Camera controls require a ready renderer. Benches expose station selection and supported camera reset.
- Suggestions are derived from a bounded vocabulary in the student's request. Ambiguous part names require manual selection. Messages, citations, stored threads and provider output cannot register functions, choose endpoints, execute scripts or issue commands. The local study controls have no grade or progress API.
- The Worker resolves lesson, asset and component IDs against the published index. Quantities come from shared functions, never from a supplied display string. Sample schemas check finite numeric arrays, bounds, control steps, choices and cursor or probe limits. The lesson must own the requested explorer. A hypothetical one-step change is calculated in a copy. Unsupported changes return an explanation.
- Tables render text. Waveform rendering accepts 97 finite samples bounded by ±2, with a fixed SVG layout. No chart script or raw HTML is executed.
- Lab assessment step 6 blocks Tutor responses before calculation and practice handling. Quiz feedback remains gated by a student attempt. A client-supplied context cannot enforce exam security outside the current workspace. This is a learning aid for unproctored practice.
- Lab notes, predictions, report names and free-text conclusions are outside the snapshot. Each submitted question can include selected numeric settings and a prior numeric observation. Recent question text remains opt-in. Local history can contain questions and observations. Clear history on shared devices.

## Evidence and limits

The automated suite covers unsupported actions, wrong assets and contexts, unsupported formulas, malformed samples, out-of-range changes, injection requests, missing evidence, invalid citations, restricted provider access, quota and timeout fallback. Browser tests cover zero automatic submissions on setting and viewer changes, history, retry and lab draft isolation. The dependency audit covers production packages. Provider behavior uses fixtures. No live generation or third-party security assessment was performed.

Review future control additions against the same requirements. Keep callbacks local, require an explicit click, recheck live capabilities, and verify denial cases before publishing a new action.
