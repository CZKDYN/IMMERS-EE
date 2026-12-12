# Phase 7.6 progress

Branch `feature/phase-07-6-mobile-accessibility` starts from the Phase 7.5 production merge `5146efc`. The curriculum contains five categories, 40 lessons, 26 equipment activities, 29 equipment GLBs and 14 bench GLBs. The existing 10 labs, 24 calculators, nine formula explorers, 26 component assessments, pathways and reporting are in the regression scope. [Curriculum inventory](../../CURRICULUM_INVENTORY.md)

| Batch | Scope and checkpoint |
| --- | --- |
| 0 | Inventory verified and baseline captured |
| 1 | Safe-area spacing, progress import reflow and navigation focus verified |
| 2 | All equipment assets passed the mobile sweep. Graphics presets, page scrolling, double-tap, camera controls and WebGL recovery passed interaction tests |
| 3 | All 14 benches passed the three-viewport interaction matrix. Scientific values and numeric inputs passed existing regressions |
| 4 | Mobile Tutor passed the 300 px visual viewport check, context, citation and focus checks. Desktop dock retained its regression coverage |
| 5 | Static preview recovery, fallback lessons and the sampled accessibility checks passed |
| 6 | Benchmark, layout, engine and accessibility evidence recorded. Physical-device work is listed separately |
| 7 | Mobile interaction and Tutor workspace regressions passed. [PR #22](https://github.com/CZKDYN/IMMERS-EE/pull/22) contains the review artifacts |

The final interaction pass reproduced a missed camera update when a viewer left and re-entered the viewport before the browser delivered its visibility notifications. Both renderers now use the latest entry. The mobile test reproduces this sequence and checks the rendered zoom, double-tap reset, keyboard reset, graphics changes, WebGL recovery and Tutor citations.

Blender and scientific data are reused from the published assets and existing lesson source.
