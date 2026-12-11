# Mobile performance measurements

Each row compares one cold browser session at 390 × 844 CSS pixels, DPR 2, recorded in Chromium with software WebGL, 3 Mbps simulated bandwidth and 100 ms latency. Phase 7.6 used the Low preset for the camera gesture. The Phase 7.5 baseline used its automatic rendering settings. The LCP and CLS columns come from browser performance entries. The frame interval covers an emulated touchscreen drag.

| Lesson | Interactive 3D, previous → revised | LCP, previous → revised | CLS, previous → revised | Mean frame interval, previous → revised | Revised model transfer |
| --- | ---: | ---: | ---: | ---: | ---: |
| DC motor | 13.37 s → 7.98 s | 6.19 s → 2.09 s | 0.170 → 0 | 44.8 → 42.3 ms | 756 kB |
| Electrical transmission | 6.83 s → 7.78 s | 1.80 s → 2.14 s | 0.468 → 0 | 44.0 → 46.7 ms | 459 kB |
| Introduction to inverters | 5.51 s → 5.60 s | 1.90 s → 2.11 s | 0.494 → 0 | 42.0 → 47.0 ms | 438 kB |

The reserved lesson and bench space removed measurable shifts in these three samples. All six conditions recorded zero settled frames during the 250 ms idle window. Final sampled draw counts were 37, 68 and 78, matching the previous sampled scenes. The renderer reported 75, 68 and 78 geometries and five, six and seven textures respectively. The browser reported roughly 20.1–22.1 MB of used JavaScript heap for the revision. GPU memory was unavailable.

The sampled revised LCP and CLS meet the development targets. Interactive timing varied by lesson and the revised frame intervals correspond to roughly 21–24 FPS in software rendering. INP and physical-device frame rates remain unverified. The lab run did not produce a usable Event Timing measurement for the sampled controls. Real-user telemetry, mobile GPU throughput, battery and thermal behavior require separate evidence.

[Phase 7.5 samples](benchmark-baseline.jsonl) · [Phase 7.6 samples](benchmark-phase76.jsonl)
