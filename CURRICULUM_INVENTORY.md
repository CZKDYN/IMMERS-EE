# Active curriculum and interactive simulation inventory

## Phase 10 route audit

The [machine-readable route inventory](docs/phase-10-2/inventory.json) maps all 40 active lessons to activities and assets. The 26 equipment lessons use 29 equipment GLBs. Each of the 14 simulations has its own bench asset, making 43 model transfers across both sets. Eleven lesson entries link to nine distinct formula explorers. All 40 support embedded Tutor context. Coverage also includes 10 guided experiments, 26 distinct component assessment routes, five pathways, 30 glossary entries and 24 calculators. No archived categories were activated.

The curriculum registry exposes **40 lessons** across **5 active categories**. 26 are registered as 3D equipment activities and 14 as scientific simulations or diagrams. Question totals come from the lesson definitions and the legacy induction motor assessment.

| Active category | Lessons | 3D | Simulations | Equipment lessons using Blender |
| --- | ---: | ---: | ---: | ---: |
| Electrical Machines | 8 | 8 | 0 | 8 |
| Power Systems | 8 | 3 | 5 | 3 |
| Electrical Protection | 8 | 4 | 4 | 4 |
| Electrical Instrumentation | 8 | 6 | 2 | 6 |
| Renewable Energy | 8 | 5 | 3 | 5 |

Timed activities retain play, pause and reset controls. All 26 equipment lesson routes use verified Blender assets. Three additional equipment studies share the substation route. All 14 science activities have reviewed interactive visualizations. The 26 equipment routes and three additional studies use 29 distinct equipment GLBs. On the Phase 7.4 review branch each of the 14 scientific activities pairs its original diagram and controls with a separate Blender bench. The site therefore ships 43 GLBs across the same 40 routes. [Per-lesson simulation and asset inventory](docs/phase-7-4/INVENTORY.md)

Phase 4 uses a shared presentation on all 40 routes and audits both the 14 standalone science activities and the diagrams or readouts embedded in equipment lessons. The calculator inventory remains a separate set of 24 academic tools.

Phase 5 adds five suggested learning pathways, ten guided experiments and thirteen component assessments using the existing models and simulations. [Laboratory and assessment inventory](LABORATORY_INVENTORY.md)

Phase 6 extends component identification to all 26 equipment lessons, publishes structured references for all 40 lessons, and adds nine interactive formulas and 30 glossary terms. These checks and resources sit alongside the existing curriculum. [Reference and formula inventory](EDUCATIONAL_REFERENCE_INVENTORY.md)

## Electrical Machines

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Three-Phase Induction Motor · `/learn/induction-motor` | 3D equipment · timed | Assembly view, Conceptual operating playback | `/quiz` · 5 questions | [Blender GLB](public/models/three-phase-induction-motor/three-phase-induction-motor.glb) · 2,405,044 bytes. Re-import and targeted browser checks passed. |
| Single-phase induction motor · `/learn/single-phase-induction-motor` | 3D equipment · timed | Field representation, Initial field phase | `/learn/single-phase-induction-motor/quiz` · 5 questions | [Blender GLB](public/models/single-phase-induction-motor/single-phase-induction-motor.glb) · 2,492,612 bytes. Re-import and targeted browser checks passed. |
| DC motor · `/learn/dc-motor` | 3D equipment · timed | Initial rotor angle, Signed current | `/learn/dc-motor/quiz` · 5 questions | [Blender GLB](public/models/dc-motor/dc-motor.glb) · 1,666,952 bytes. Re-import and targeted browser checks passed. |
| Synchronous motor · `/learn/synchronous-motor` | 3D equipment · timed | Rotor lag | `/learn/synchronous-motor/quiz` · 5 questions | [Blender GLB](public/models/synchronous-motor/synchronous-motor.glb) · 2,108,188 bytes. Re-import and targeted browser checks passed. |
| Electrical generator · `/learn/electrical-generator` | 3D equipment · timed | Initial loop angle, Angular speed, Output circuit | `/learn/electrical-generator/quiz` · 5 questions | [Blender GLB](public/models/electrical-generator/electrical-generator.glb) · 945,068 bytes. Re-import and targeted browser checks passed. |
| Alternator · `/learn/alternator` | 3D equipment · timed | Initial rotor angle, Angular speed | `/learn/alternator/quiz` · 5 questions | [Blender GLB](public/models/alternator/alternator.glb) · 2,234,856 bytes. Re-import and targeted browser checks passed. |
| Single-phase transformer · `/learn/single-phase-transformer` | 3D equipment · timed | Initial phase, Secondary-to-primary turns ratio | `/learn/single-phase-transformer/quiz` · 5 questions | [Blender GLB](public/models/single-phase-transformer/single-phase-transformer.glb) · 1,068,956 bytes. Re-import and targeted browser checks passed. |
| Three-phase transformer · `/learn/three-phase-transformer` | 3D equipment · timed | Initial phase | `/learn/three-phase-transformer/quiz` · 5 questions | [Blender GLB](public/models/transformer/immersee-transformer.glb) · 2,155,312 bytes. Re-import and targeted browser checks passed. |

## Power Systems

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Introduction to electrical power systems · `/learn/introduction-to-power-systems` | Scientific visualization · timed | Stage | `/learn/introduction-to-power-systems/quiz` · 5 questions | The input, role and output readout tracks the four selected stages of the animated energy path. |
| Power generation · `/learn/power-generation` | Scientific visualization · timed | Energy source | `/learn/power-generation/quiz` · 5 questions | Four conversion diagrams pair with proportional bars and account for all 100 fictional input units. |
| Electrical transmission · `/learn/electrical-transmission` | Scientific visualization · timed | Normalized sending voltage | `/learn/electrical-transmission/quiz` · 5 questions | The normalized current, received power and resistive loss readout updates with the sending-voltage slider. |
| Electrical distribution · `/learn/electrical-distribution` | Scientific visualization · timed | Study branch | `/learn/electrical-distribution/quiz` · 5 questions | Branch readouts highlight the traced path while preserving all three shares of the 10-unit supply. |
| Electrical substations · `/learn/electrical-substations` | 3D equipment · timed | Equipment study, Energy path segment, instrument study stage or Observed contact geometry | `/learn/electrical-substations/quiz` · 5 questions | A [fictional Blender switchyard](public/models/electrical-substation/electrical-substation.glb) (2,010,368 bytes) traces three transfer stages. It shares the lesson with studies of the [current transformer](public/models/current-transformer/current-transformer.glb) (916,320 bytes), [voltage transformer](public/models/voltage-transformer/voltage-transformer.glb) (915,444 bytes) and [disconnect switch](public/models/disconnect-switch/disconnect-switch.glb) (795,604 bytes). |
| Transmission towers and insulators · `/learn/transmission-towers-and-insulators` | 3D equipment · timed field overlay | Overlay | `/learn/transmission-towers-and-insulators/quiz` · 5 questions | [Blender suspension tower](public/models/transmission-tower/transmission-tower.glb) (1,786,488 bytes), sectioned porcelain string and animated qualitative field trace. |
| Distribution transformers · `/learn/distribution-transformers` | 3D equipment · timed | Housing view | `/learn/distribution-transformers/quiz` · 5 questions | [Blender GLB](public/models/distribution-transformer/distribution-transformer.glb) · 1,411,620 bytes. Re-import and targeted browser checks passed. |
| Introduction to power quality · `/learn/introduction-to-power-quality` | Scientific visualization · timed | Trace example | `/learn/introduction-to-power-quality/quiz` · 5 questions | Four waveform examples include synchronized measured and reference values with shading for short event windows. |

## Electrical Protection

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Fundamentals of electrical protection · `/learn/fundamentals-of-electrical-protection` | Scientific visualization | Study scenario | `/learn/fundamentals-of-electrical-protection/quiz` · 5 questions | The diagram compares two branches before and after a fictional response, with a readout for the interrupted path. |
| Circuit breakers · `/learn/circuit-breakers` | 3D equipment · timed | Observed state | `/learn/circuit-breakers/quiz` · 5 questions | [Blender GLB](public/models/circuit-breaker/circuit-breaker.glb) · 654,444 bytes. Sectioned contacts and synchronized interruption state. Blender re-import, viewer and lesson tests passed. |
| Fuses · `/learn/fuses` | 3D equipment | Observed element | `/learn/fuses/quiz` · 5 questions | [Blender GLB](public/models/fuse/fuse.glb) · 484,052 bytes. Ceramic cross-section with independently selectable intact and interrupted element geometry. |
| Protective relays · `/learn/protective-relays` | 3D equipment · timed | Observed signal | `/learn/protective-relays/quiz` · 5 questions | [Blender GLB](public/models/protective-relay/protective-relay.glb) · 896,476 bytes. Selectable sensing, decision and response boards with staged signal motion. Blender re-import, viewer and lesson tests passed. |
| Surge protection devices · `/learn/surge-protection-devices` | 3D equipment · timed | Trace scenario | `/learn/surge-protection-devices/quiz` · 5 questions | [Blender arrester](public/models/surge-protection-device/surge-protection-device.glb) (846,444 bytes) with a sectioned metal-oxide stack and transient trace synchronized to the waveform. |
| Grounding and bonding concepts · `/learn/grounding-and-bonding-concepts` | Scientific visualization | Purpose overlay | `/learn/grounding-and-bonding-concepts/quiz` · 5 questions | The readout identifies the regions compared and the idealized continuity or earth-reference outcome. |
| Overcurrent and fault concepts · `/learn/overcurrent-and-fault-concepts` | Scientific visualization | Conceptual condition | `/learn/overcurrent-and-fault-concepts/quiz` · 5 questions | The current-path readout and diagram distinguish reference demand, higher demand and an unintended path. |
| Protection coordination fundamentals · `/learn/protection-coordination-fundamentals` | Scientific visualization | Observed outcome | `/learn/protection-coordination-fundamentals/quiz` · 5 questions | The selective and nonselective diagrams show each branch’s supply state and the total number still supplied. |

## Electrical Instrumentation

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Electrical measurement fundamentals · `/learn/electrical-measurement-fundamentals` | Scientific visualization | Quantity, Synthetic sample | `/learn/electrical-measurement-fundamentals/quiz` · 5 questions | Unit-aware sample bars and a selected reading, quantity and range dashboard. |
| Voltmeter · `/learn/voltmeter` | 3D equipment | Synthetic voltage sample | `/learn/voltmeter/quiz` · 5 questions | [Blender panel voltmeter](public/models/voltmeter/voltmeter.glb) (687,284 bytes) with a responsive voltage display and cutaway of the conceptual measurement path. |
| Ammeter · `/learn/ammeter` | 3D equipment | Synthetic current sample | `/learn/ammeter/quiz` · 5 questions | [Blender digital current indicator](public/models/ammeter/ammeter.glb) (408,012 bytes) with a responsive screen, selectable shunt and conceptual sensing animation. |
| Ohmmeter · `/learn/ohmmeter` | 3D equipment | Synthetic resistance sample | `/learn/ohmmeter/quiz` · 5 questions | [Blender resistance meter](public/models/ohmmeter/ohmmeter.glb) (863,280 bytes) with an indexed wheel, responsive resistance display and selectable reference network. |
| Digital multimeter · `/learn/digital-multimeter` | 3D equipment | Simulated display example | `/learn/digital-multimeter/quiz` · 5 questions | [Blender handheld multimeter](public/models/digital-multimeter/digital-multimeter.glb) (559,072 bytes) with a moving mode selector, three synthetic units and an internal measurement study. |
| Oscilloscope · `/learn/oscilloscope` | 3D equipment · timed | Peak amplitude, Frequency | `/learn/oscilloscope/quiz` · 5 questions | [Blender storage oscilloscope](public/models/oscilloscope/oscilloscope.glb) (1,298,368 bytes) with an embedded live waveform and a cutaway of sample acquisition and timebase stages. |
| Wattmeter · `/learn/wattmeter` | 3D equipment | Synthetic RMS dataset | `/learn/wattmeter/quiz` · 5 questions | [Blender bench wattmeter](public/models/wattmeter/wattmeter.glb) (688,608 bytes) with a responsive power display and real-versus-apparent power comparison. |
| Measurement accuracy and uncertainty · `/learn/measurement-accuracy-and-uncertainty` | Scientific visualization | Noise scale, Sample count, Added offset | `/learn/measurement-accuracy-and-uncertainty/quiz` · 5 questions | Sample scatter, binned distribution, reference and mean, signed error, sample spread and illustrative standard error. |

## Renewable Energy

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Solar photovoltaic systems · `/learn/solar-photovoltaic-systems` | 3D equipment · timed | Relative light, Panel view | `/learn/solar-photovoltaic-systems/quiz` · 5 questions | [Blender photovoltaic module](public/models/solar-photovoltaic-systems/solar-photovoltaic-systems.glb) (917,320 bytes) with laminate views, animated incident light and ideal relative output. |
| Solar cell operating principles · `/learn/solar-cell-operating-principles` | 3D equipment · timed | Incident light | `/learn/solar-cell-operating-principles/quiz` · 5 questions | [Blender cell cross-section](public/models/solar-cell-operating-principles/solar-cell-operating-principles.glb) (302,460 bytes) with separate semiconductor layers and photon and carrier animation. |
| Wind energy systems · `/learn/wind-energy-systems` | 3D equipment · timed | Relative wind speed | `/learn/wind-energy-systems/quiz` · 5 questions | [Blender wind turbine](public/models/wind-energy-systems/wind-energy-systems.glb) (628,420 bytes) with sectioned drivetrain, parameter-linked rotor and cubic output graph. |
| Hydroelectric energy · `/learn/hydroelectric-energy` | 3D equipment · timed | Relative water flow | `/learn/hydroelectric-energy/quiz` · 5 questions | [Blender hydroelectric teaching unit](public/models/hydroelectric-energy/hydroelectric-energy.glb) (895,420 bytes) with sectioned waterway, runner and generator, and synchronized flow and fixed-head output. |
| Geothermal energy · `/learn/geothermal-energy` | Scientific visualization · timed | Focus | `/learn/geothermal-energy/quiz` · 5 questions | Selectable heat-source, transfer and useful-output stages with an animated heat-path marker. |
| Battery energy storage concepts · `/learn/battery-energy-storage-concepts` | 3D equipment · timed | Fictional energy balance | `/learn/battery-energy-storage-concepts/quiz` · 5 questions | [Blender storage cabinet](public/models/battery-energy-storage-concepts/battery-energy-storage-concepts.glb) (703,524 bytes) with module rack, selectable cell study, cabinet cutaway and scenario-linked energy gauge. |
| Renewable energy conversion · `/learn/renewable-energy-conversion` | Scientific visualization · timed | Source scenario, Fictional input energy | `/learn/renewable-energy-conversion/quiz` · 5 questions | Proportional animated branches split the chosen input between named output and other forms. |
| Introduction to inverters · `/learn/introduction-to-inverters` | Scientific visualization · timed | Waveform view | `/learn/introduction-to-inverters/quiz` · 5 questions | Steady DC and ideal AC comparison with a moving voltage cursor and visible amplitude range. |
