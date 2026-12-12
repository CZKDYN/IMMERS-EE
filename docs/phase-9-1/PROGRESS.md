# Phase 9.1 integration manifest

Base d016f10, merged Phase 9.0. Production and previews remain in Reference Mode. Development uses feature/phase-09-1-intelligent-simulation-tutor.

## Batch 0 · inventory

The published registry has 40 active entries in five categories. The 26 equipment lessons use 29 equipment assets. Fourteen scientific benches use station IDs under bench-<lesson>. Ten labs have eight steps including a protected assessment. Nine formula tools and the separate calculator registry already own the numerical implementations.

The embedded store receives the current part, pose, inspection, activity, explorer and lab. The Worker recomputes measurements from bounded controls. Gaps include playback, paired readings, action scope and step-specific coaching. The induction lesson uses a separate explorer, the motor lab uses frequency and slip controls, and the protection comparison can switch assets. They must not share incompatible control arrays.

Keep the original GLBs and masters unchanged. The metadata already supplies labels, eligible poses and component IDs. Evidence and browser captures belong in the dedicated Phase 9.1 integration folder. No production deployment or live inference is part of this phase.

## Verified checkpoints · 12 December 2026

| Batch | Status | Evidence |
|---|---|---|
| 0 · Architecture | Complete | [40-lesson inventory](INVENTORY.md), base d016f10 |
| 1 · Context | Complete | f8d84a8. Snapshots include scoped IDs, pose, lab step, probe, playback and explorer settings. |
| 2 · Components | Complete | Exact asset citation verified for every component and station. Unsupported material and failure claims are limited. |
| 3 · Actions | Complete | f83b18b and 15a69de. Mounted capabilities, explicit activation, supported poses, focus, isolation, camera and playback. |
| 4 · Simulations | Complete | Shared engines for 14 benches and applicable equipment. Bounded comparisons, changes, one-step hypotheticals, undo and preserved history. |
| 5 · Formulas | Complete | Nine explorer calculations and 24 local calculator comparisons. |
| 6 · Labs and modes | Complete | Ten laboratories. Explain, Guide Me, Experiment, Solve, Quiz Me and Compare. Assessment help blocked. |
| 7 · Visuals | Complete | Component and calculation cards, before and after tables, scope, power-quality and inverter plots. |
| 8 · Regression | Local checks passed | 6dd6cad. [Evaluation](EVALUATION.md), [security](SECURITY.md), [performance](PERFORMANCE.md) and browser captures. |

The PR is the review checkpoint. Keep production unchanged pending approval. The local integration folder contains the machine-readable inventory, full browser captures, reports and verification results. No revised Blender geometry was required.
