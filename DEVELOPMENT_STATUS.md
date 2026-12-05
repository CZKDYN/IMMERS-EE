# Phase 1 development status

Development branch: `feature/immersee-complete-platform`, created from main at `8551618`. All educational content is pending expert review. Routes, identifiers, activity inputs, outputs and verification are recorded below as checkpoints finish.

| Checkpoint | Scoped lesson checklist |
|---|---|
| 01 | Introduction to electricity · Voltage, current, and resistance · Ohm’s Law |
| 02 | Electrical power and energy · Alternating current and direct current · Conductors, insulators, and semiconductors |
| 03 | Series circuits · Parallel circuits · Series-parallel circuits |
| 04 | Kirchhoff’s Current Law · Kirchhoff’s Voltage Law · RC and RL circuits |
| 05 | RLC circuits · AC circuit fundamentals |
| 06 | Three-phase induction motor · Single-phase induction motor · DC motor |
| 07 | Synchronous motor · Electrical generator · Alternator |

## 00 — Shared architecture

The existing motor workspace, five-question assessment, motor progress keys, DC circuit practice activity, calculators and Workers routing were inspected. The motor and practice activity keep their original routes. The existing quiz engine accepts lesson-specific questions. New lessons use a typed registry, shared renderer, activity controls, local progress and a generated directory. The module dashboard also reads existing motor records. No new topics marked complete at this checkpoint.

Changed files: src/courses/{types,registry,CourseLinks,CoursePage,courses.css}, src/{App,Home,Learning,catalog}, package manifests, tests/course-flow.mjs and this log. Run the browser suite against Vite with `node tests/course-flow.mjs [lesson IDs...]`. Set BASE_URL and CHROMIUM_PATH to override the local defaults. New modules are checked for input-driven graphic changes, playback where applicable, reset, assessment feedback, persistence and navigation. Physical equipment validation is outside these conceptual activities.

Checkpoint 00 verified: TypeScript and the focused legacy route and missing-lesson browser checks passed. Next: 01.

## 01 — verified
- `/learn/introduction-to-electricity` · VIS · `introduction-to-electricity-lab` · field direction → carrier drift
- `/learn/voltage-current-resistance` · VIS · `voltage-current-resistance-lab` · V and R → current in diagram
- `/learn/ohms-law` · VIS · `ohms-law-lab` · V and R → slope and operating point

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons. All three passed input, reset, bookmark, five-question scoring, reload and dashboard checks. Timed drift also passed play/pause. Shared graphics, question authoring and browser test updated.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block01* and registry.ts. Next checkpoint: 02.

## 02 — verified
- `/learn/power-and-energy` · VIS · `power-and-energy-lab` · power and duration → shaded energy rectangle
- `/learn/ac-and-dc` · VIS · `ac-and-dc-lab` · frequency, amplitude, time → AC/DC traces
- `/learn/material-carriers` · VIS · `material-carriers-lab` · material and time → representative population and speed

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block02* and registry.ts. Next checkpoint: 03.

## 03 — verified
- `/learn/series-circuits` · VIS · `series-circuits-lab` · two resistances → shared current and drops
- `/learn/parallel-circuits` · VIS · `parallel-circuits-lab` · two branch resistances and time → current division and carrier markers
- `/learn/series-parallel-circuits` · VIS · `series-parallel-circuits-lab` · network topology values → terminal equivalent, lead and branch quantities

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block03* and registry.ts. Next checkpoint: 04.

## 04 — verified
- `/learn/kirchhoffs-current-law` · VIS · `kirchhoffs-current-law-lab` · feed and share → branch flow arrows and conservation residual
- `/learn/kirchhoffs-voltage-law` · VIS · `kirchhoffs-voltage-law-lab` · rise and drop fraction → signed node potentials and closure
- `/learn/rc-rl-circuits` · VIS · `rc-rl-circuits-lab` · storage state and normalized τ → capacitor voltage or inductor current rise

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block04* and registry.ts. Next checkpoint: 05.

## 05 — verified
- `/learn/rlc-circuits` · VIS · `rlc-circuits-lab` · frequency ratio, damping and scan → resonance plot and cursor
- `/learn/ac-circuit-fundamentals` · VIS · `ac-circuit-fundamentals-lab` · peak, frequency, phase and time → sinusoid and phasor projection

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block05* and registry.ts. Next checkpoint: 06.

## 06 — verified
- `/learn/induction-motor` · 3D · `induction-motor-lab` · legacy cutaway, explode and playback → field arrow and cage rotation at 8% illustrative slip
- `/learn/single-phase-induction-motor` · 3D · `single-phase-induction-motor-lab` · phase and field representation → resultant or counter-rotating vectors
- `/learn/dc-motor` · 3D · `dc-motor-lab` · angle and current → rotating armature and commutated torque trace

Each listed lesson includes five explained questions, objectives, a worked example, an investigation and a reference. Pending expert review. Focused browser checks passed for the listed lessons. The existing induction-motor activity retains its specialized viewer at /learn/induction-motor and /quiz. All three passed software WebGL selection, camera, play/pause/reset, assessment, persistence and mobile diagram fallback. Changed legacy Lesson, MotorViewer, motorModel, shared machine viewer and tests.
Changed files are recorded by this checkpoint commit (git show --stat); see src/courses/block06* and registry.ts. Next checkpoint: 07.
