# ImmersEE · Learning workspace review

The baseline is [Phase 10.1](https://github.com/CZKDYN/IMMERS-EE/pull/29) at `1d78b82`. Production served `index-DyrHW1XH.js` after both checks passed. Desktop and phone-sized Chromium loaded the homepage, directory, transformer lab and Tutor. Desktop also opened the motor cutaway. No questions were submitted to production.

## Active curriculum

[Registry audit](inventory.json) lists each route, category, activity, equipment or bench, linked lab, assessment and formula where applicable. All 40 active lessons in five categories have a quiz and embedded Tutor. There are 26 equipment lessons with 29 models, 14 scientific simulations with individual bench assets, 10 guided labs, 26 distinct component assessments (10 lab assessments plus 16 additional ones) and 11 lesson links to nine formula explorers. The seven upcoming categories remain inactive.

## Interaction changes

- The shared lesson header links to study notes, applicable formulas, assessment and Tutor. Focus activity compacts the header and expands the workspace while leaving the lesson mounted. The original induction motor has a separate grid, so its visualization spans both columns in focus.
- The equipment viewer fits the camera to the current shape, reserves additional mobile space and tests shorter label placements around each anchor. Studio shadows are softer. No geometry, measurements or physical models changed.
- Wider simulation benches place controls beside the visualization. Readings use tabular figures. The existing scientific diagram stays available below. Narrow layouts stack the controls.
- Guided experiments show the next step and sample count. The collection panel pairs each setting with its synthetic reading. The report identifies trial count, groups export actions and repeats table headings in print.
- Tutor suggestions have a group name. The selected context, calculation steps and expandable citations have distinct visual hierarchy. A keyboard hint and desktop conversation composer keep the next question within reach. The original mobile drawer, context isolation, reference preference and fallback remain in place.

## Visual evidence

Matched captures use reduced motion and disabled WebGL to make the fallback presentation reproducible. [Live-canvas cutaway](screens/interactive-1440.png) uses local Chromium with software WebGL. Full baseline, revised, tablet and report captures are under `Phase 10 - UI UX Modernization/10.2` in the designated asset directory.

| Screen and width | Phase 10.1 | Phase 10.2 |
| --- | --- | --- |
| motor · 1440 | [Before](screens/baseline-motor-1440.png) | [After](screens/updated-motor-1440.png) |
| lesson · 390 | [Before](screens/baseline-lesson-390.png) | [After](screens/updated-lesson-390.png) |
| simulation · 1440 | [Before](screens/baseline-simulation-1440.png) | [After](screens/updated-simulation-1440.png) |
| lab · 390 | [Before](screens/baseline-lab-390.png) | [After](screens/updated-lab-390.png) |
| tutor · 1440 | [Before](screens/baseline-tutor-1440.png) | [After](screens/updated-tutor-1440.png) |

## Regression evidence

- Production build, lint, app and Worker type checks, 782-passage corpus verification, npm audit and Wrangler dry run. The 63 Tutor tests include 40 lessons × three language styles × four follow-ups. Hybrid selection and outage paths use controlled responses. No new usage, billing, private context or provider settings.
- Embedded reference answers on all lessons and 10 labs. Formula checks cover all nine equations. Browser coverage includes the standalone Tutor, settings, history, retry, resizing, a 320 px keyboard resize, lesson playback, assessment feedback, saved progress and CSV/printable PDF output.
- The initial focus regression used a slider that only exists in the guided motor lab. The corrected test selects the motor cage and changes the transmission voltage, checking the original mounted controls at 320, 390, 820 and 1440 px. All lesson layouts were exercised at 390 and 1440 px, plus samples at 360, 768, 1024 and 1920 px.
- Mobile controls were exercised on all 29 models. All 14 benches at 390, 768 and 1440 px measured zero idle draws during the 180 ms sampling window. Navigation to equipment ranged from 890 to 2,545 ms (mean 1,165 ms) under concurrent local testing. The 43 packed files total 18,119,858 bytes versus 58,217,860 bytes uncompressed. Asset transfer tests also exercise missing, corrupt and unsupported packed assets.

These are local, synthetic measurements. Real GPU and virtual keyboard behavior, assistive technology, field performance and independent educational review still need separate evaluation.

Automated axe checks reported no violations on 14 representative routes in dark desktop and light mobile layouts (28 scans). This is a sample and does not establish accessibility conformance.
