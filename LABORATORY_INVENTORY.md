# ImmersEE laboratory and assessment inventory

## Phase 10 workspace

The ten guided experiments retain the existing eight-step sequence, attempt format and synthetic measurements. Wide layouts show the upcoming step, while narrow screens show the current step and progress. Collection shows trial capacity and the current parameter beside its reading. Completed attempts support printable A4 reports and CSV observations. The [lesson map](docs/phase-10-2/inventory.json) includes linked experiments and assessment destinations. The 14 lesson benches are counted separately from the guided experiments.

## Phase 7.4 lesson benches

Fourteen lesson activities now include a Blender equipment bench. The ten guided experiments retain their observation, report and export workflow. [Bench inventory, routes and interactions](docs/phase-7-4/INVENTORY.md)


## Guided activities and reports

Every experiment has separate concept, prediction, exploration, recording, analysis, explanation and assessment steps. Trial settings and synthetic readings are kept together. My Learning and the completed attempts list open reports for print or CSV. The report route is the activity URL followed by `/report`. Completed attempts can be compared after repeating an experiment.

| Category | Guided activity | Measured quantity | Idealization and equipment check |
| --- | --- | --- | --- |
| Electrical Machines | [Transformer components and ideal voltage](/laboratory/transformer-voltage) | Secondary peak voltage | Shared flux and a fixed 1 pu primary peak. Identify the core and secondary winding. |
| Electrical Machines | [Induction motor components and speed](/laboratory/induction-motor-speed) | Rotor speed in rpm | Four poles and steady slip. Identify stator winding groups and rotor cage. |
| Power Systems | [Substation equipment identification](/laboratory/substation-equipment) | Stage order | Three-stage schematic. Identify the transformer and arrival bus. |
| Power Systems | [Transmission energy and resistive loss](/laboratory/transmission-loss) | Normalized dissipation | Fixed input power and resistance. Identify tower conductors and insulators. |
| Electrical Protection | [Circuit breaker state observation](/laboratory/breaker-observation) | Binary continuity | Isolated fictional contact states. Identify fixed and moving contacts. |
| Electrical Protection | [Comparative protective device functions](/laboratory/protective-device-comparison) | Fictional event recognition | Compare modeled logic and contact gap. Identify relay sensing and decision stages. |
| Electrical Instrumentation | [Virtual oscilloscope](/laboratory/oscilloscope-waveforms) | Period | Ideal sine wave and fixed time window. Identify the display and timebase controls. |
| Electrical Instrumentation | [Synthetic measurement comparison](/laboratory/synthetic-measurement) | Mean minus reference | Repeatable artificial sequence and fixed reference. Identify the multimeter display and mode dial. |
| Renewable Energy | [Solar photovoltaic conversion](/laboratory/solar-conversion) | Relative electrical output | Fixed efficiency and area. Identify cells and busbars. |
| Renewable Energy | [Wind turbine conversion](/laboratory/wind-conversion) | Relative power | Fixed density, swept area and efficiency. Identify the blades and generator. |

Each route also supports its matching `/assessment` URL.

## Component assessment coverage

The 26 equipment checks contain 52 questions. The ten lab checks and three additional Phase 5 checks are preserved. Thirteen Phase 6 checks cover the remaining equipment lessons. The transmission lab uses the transmission tower asset, and the synthetic measurement lab uses the digital multimeter. The list and still preview support learners whose browsers lack WebGL.

| Category | Component assessment routes |
| --- | --- |
| Electrical Machines | [Three-phase induction motor](/laboratory/induction-motor-speed/assessment), [single-phase induction motor](/components/single-phase-induction-motor), [DC motor](/components/dc-motor), [synchronous motor](/components/synchronous-motor), [generator](/components/electrical-generator), [alternator](/components/alternator), [single-phase transformer](/laboratory/transformer-voltage/assessment), [three-phase transformer](/components/three-phase-transformer) |
| Power Systems | [Substation](/laboratory/substation-equipment/assessment), [transmission tower](/laboratory/transmission-loss/assessment), [distribution transformer](/components/distribution-transformers) |
| Electrical Protection | [Circuit breaker](/laboratory/breaker-observation/assessment), [fuse](/components/fuses), [protective relay](/laboratory/protective-device-comparison/assessment), [surge protection device](/components/surge-protection-devices) |
| Electrical Instrumentation | [Voltmeter](/components/voltmeter), [ammeter](/components/ammeter), [ohmmeter](/components/ohmmeter), [digital multimeter](/laboratory/synthetic-measurement/assessment), [oscilloscope](/laboratory/oscilloscope-waveforms/assessment), [wattmeter](/components/wattmeter) |
| Renewable Energy | [Solar panel](/laboratory/solar-conversion/assessment), [solar cell](/components/solar-cell-operating-principles), [wind turbine](/laboratory/wind-conversion/assessment), [hydroelectric equipment](/components/hydroelectric-energy), [battery energy storage](/components/battery-energy-storage-concepts) |

The question definitions include accepted component IDs, their pose and explanatory feedback. Existing knowledge assessments retain their earlier questions and explanations. [Instructor review](INSTRUCTOR_REVIEW.md)
