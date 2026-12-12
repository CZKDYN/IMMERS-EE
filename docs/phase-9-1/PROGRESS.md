# Phase 9.1 integration manifest

Base d016f10, merged Phase 9.0. Production and previews remain in Reference Mode. Development uses feature/phase-09-1-intelligent-simulation-tutor.

## Batch 0 · inventory

The published registry has 40 active entries in five categories. The 26 equipment lessons use 29 equipment assets. Fourteen scientific benches use station IDs under bench-<lesson>. Ten labs have eight steps including a protected assessment. Nine formula tools and the separate calculator registry already own the numerical implementations.

The embedded store receives the current part, pose, inspection, activity, explorer and lab. The Worker recomputes measurements from bounded controls. Gaps include playback, paired readings, action scope and step-specific coaching. The induction lesson uses a separate explorer, the motor lab uses frequency and slip controls, and the protection comparison can switch assets. They must not share incompatible control arrays.

Keep the original GLBs and masters unchanged. The metadata already supplies labels, eligible poses and component IDs. Evidence and browser captures belong in the dedicated Phase 9.1 integration folder. No production deployment or live inference is part of this phase.
