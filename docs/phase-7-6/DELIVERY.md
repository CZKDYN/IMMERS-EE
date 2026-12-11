# Phase 7.6 review

The existing learning catalog ships the same 29 equipment models and 14 scientific benches. This phase changes how students navigate, view and recover them on small screens. The original GLBs and their lossless Phase 7.5 transports, scientific calculations, and reference-only Tutor configuration are preserved.

## What students can do

- Choose Auto, Low, Medium or High graphics. Auto uses touch capability, available hardware hints and renderer submission time. Presets adjust render resolution and equipment shadows. Component detail, measured values and animation inputs remain consistent between presets.
- Rotate, pinch, pan, select and reset models on touchscreens. Double-tap resets the camera. The scroll toggle gives the page control over canvas gestures when needed. Camera buttons, keyboard shortcuts and component selectors provide alternatives to gestures.
- Switch to a static preview, cancel model loading or retry a lost WebGL context. Scientific charts, numeric inputs, assessments and educational context remain available in lightweight mode.
- Open the Tutor from a mobile lesson or contextual link. The drawer follows the visual viewport so the composer stays reachable when the keyboard reduces available height. The desktop dock retains its independent scroll and resizing behavior.

## Review materials

- [Mobile scientific bench](phone-simulation.webp) and [landscape Tutor](landscape-tutor.webp)
- [Tablet navigation](tablet-modules.webp) and [desktop lesson](desktop-lesson.webp)
- [Accessibility review](ACCESSIBILITY.md)
- [Physical-device testing checklist](DEVICE_TESTING.md)
- [Performance measurements](PERFORMANCE.md)
- [Development checkpoints](PROGRESS.md)

## Regression coverage

The layout sweep exercised all 40 lesson routes at 320, 390 and 1440 px. It also visited representative science lessons, a quiz, a component assessment, a lab, report, calculators, Tutor, pathways, progress and home at the remaining requested widths and in phone landscape. The narrowest progress import overflow and the keyboard-obstructed Tutor submit were corrected. The mobile Tutor entry sits in the lesson flow, and contextual links remain beside the activity and selected component.

All 29 equipment models loaded with their three poses, component isolation and camera reset at 390 px. All 14 scientific benches passed at 390, 768 and 1440 px with zero settled draws. Release catalog integrity verified all 43 compressed copies against the original GLBs.

The browser regression suites covered Chromium, Firefox and WebKit. They verified scientific readouts, keyboard and touch interactions, WebGL-disabled learning, 26 component assessments, 10 guided labs, 24 calculators, formula explorers, locally saved progress, pathways, Tutor citations and CSV/PDF export. Lint, TypeScript, corpus validation, all 31 AI Tutor tests, the production build, and the Wrangler dry run passed. The local release Worker served Reference Mode with generation disabled.

| Browser engine | Version | Tested widths |
| --- | --- | --- |
| Chromium | 159.0.8154.34 | 390, 768 and 1440 px |
| Firefox | 159.0 | 390, 768 and 1440 px |
| WebKit | 27.2 | 390, 768 and 1440 px |

The desktop WebKit run exercised the electrical generator without the resize warning found during the earlier run. The tested browser engines ran on a Windows workstation. The WebKit build and touch emulation are laboratory evidence. See the physical-device checklist for iOS and Android sessions.
