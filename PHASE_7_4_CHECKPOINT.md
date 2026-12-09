# Phase 7.4 laboratory checkpoint

## Final checkpoint

Local acceptance complete. All 14 masters matched their published exports. The resumed work corrected tablet top-view framing and completed 42 viewport cases, 14 WebGL-unavailable cases, phone gestures and studio/browser inspection. The release build, Wrangler dry run and 31 Tutor tests passed. The next decision is the owner’s review of the development pull request. [Delivery report](docs/phase-7-4/DELIVERY.md) · [Accepted asset inventory](docs/phase-7-4/INVENTORY.md)

## Starting baseline

Baseline `6e7ab61` includes PR #18. The active curriculum has 40 lessons, 26 equipment lessons and the 14 VIS activities listed below. Electrical Machines has no active VIS-only lesson. The series/parallel image guides presentation only. Existing activity values, timed playback, SVG figures, readouts, Tutor snapshot and laboratory sampling share the ActivityWorkspace entry point.

Baseline passed build, lint, TypeScript, corpus (743 passages), and AI tests (28 passed, one optional PDF test skipped). Blender 5.3 MCP connected using protocol 18. Reuse assembled equipment from the 29 published models. New equipment supplies missing instructional roles. The branch is based on the production merge. Production inference remains in Reference Mode.

| Batch | Lesson | Required equipment |
|---|---|---|
| B | [/learn/electrical-transmission](/learn/electrical-transmission) | distribution-transformer, transmission-tower, load-bank |
| B | [/learn/electrical-distribution](/learn/electrical-distribution) | distribution-transformer, load-bank |
| B | [/learn/fundamentals-of-electrical-protection](/learn/fundamentals-of-electrical-protection) | circuit-breaker |
| B | [/learn/protection-coordination-fundamentals](/learn/protection-coordination-fundamentals) | circuit-breaker, load-bank |
| C | [/learn/introduction-to-power-systems](/learn/introduction-to-power-systems) | electrical-generator, transmission-tower, distribution-transformer, load-bank |
| C | [/learn/power-generation](/learn/power-generation) | wind-energy-systems, hydroelectric-energy, solar-photovoltaic-systems, heat-engine, load-bank |
| C | [/learn/introduction-to-power-quality](/learn/introduction-to-power-quality) | signal-source, oscilloscope |
| C | [/learn/grounding-and-bonding-concepts](/learn/grounding-and-bonding-concepts) | conductive-case, earth-reference |
| C | [/learn/overcurrent-and-fault-concepts](/learn/overcurrent-and-fault-concepts) | distribution-transformer, load-bank, conductive-case |
| D | [/learn/electrical-measurement-fundamentals](/learn/electrical-measurement-fundamentals) | signal-source, voltmeter, ammeter, ohmmeter |
| D | [/learn/measurement-accuracy-and-uncertainty](/learn/measurement-accuracy-and-uncertainty) | signal-source, digital-multimeter |
| D | [/learn/geothermal-energy](/learn/geothermal-energy) | thermal-reservoir, heat-exchanger, heat-engine |
| D | [/learn/renewable-energy-conversion](/learn/renewable-energy-conversion) | solar-photovoltaic-systems, wind-energy-systems, heat-exchanger, load-bank |
| D | [/learn/introduction-to-inverters](/learn/introduction-to-inverters) | battery-energy-storage-concepts, inverter, oscilloscope |

## Historical implementation checkpoints

The initial acceptance criteria were a source master, verified GLB, render, scene and terminal metadata, synchronized state and browser test. The entries below record first-pass verification. Use the final inventory for the accepted export sizes.

Foundation verified with electrical transmission. Its 1,385,712-byte export re-imported with all teaching nodes. Chromium exercised live WebGL selection, scenario changes, camera presets and fallback. Per-lesson asset and browser results are retained in the Phase 7.4 master directory.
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
