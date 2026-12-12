# Performance observations

Local built assets and a local Wrangler Worker ran in Chrome on Windows. Times include page or UI work and vary with machine load. Mobile sizes use emulation. All measurements below used Reference Mode.

## Interaction cost

The study suite tracked requests at 1440 and 390 pixels. Saving a baseline, applying and undoing settings, changing rendering quality, starting and pausing playback, and running viewer commands issued zero Tutor questions. Each explicit request sent one POST. Low and high graphics settings returned identical transmission comparison rows. Calculator help reuses local results. The component index and experiment calculations live on the Worker.

## Tutor workspace

One hit per width in the workspace regression. Response is the time from pressing Send to a visible phrase in the grounded answer. These observations are local UI timings, with no provider or Internet latency.

| Width in CSS pixels | Ready (ms) | First answer (ms) |
|---:|---:|---:|
| 360 | 1619 | 65 |
| 390 | 1375 | 67 |
| 768 | 1599 | 56 |
| 1024 | 1365 | 53 |
| 1280 | 585 | 51 |
| 1440 | 616 | 61 |
| 1920 | 562 | 68 |

The WebGL-disabled navigation benchmark made zero Tutor submissions and fetched zero GLBs across three visits each to the home page and the desktop and phone transmission lesson. Only the local desktop lesson requested Tutor settings during sampling. The benchmark uses a hosted baseline and waits for the embedded pane only on the candidate, so the timings and early JavaScript totals cannot establish a before/after speedup.

## Scientific benches

Chrome software WebGL tested 14 benches at each width. Median navigation to ready equipment was 1,186.5 ms at 1440, 931 ms at 768 and 1,085.5 ms at 390. The measured count of indexed draws during the 180 ms idle window was zero in all 42 cases. Each case reused the loaded geometry through state changes. Tests also covered the 14 poster fallbacks with WebGL disabled.

These runs measure integration behavior. Real GPU frame rates, prolonged animation, battery impact, variable networks, installed mobile Safari and low-memory Android require physical-device checks. No inference cost or production latency estimate is derived from a local run.
