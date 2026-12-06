# Active curriculum and interactive simulation inventory

The curriculum registry exposes **40 lessons** across **5 active categories**. 26 are registered as 3D equipment activities and 14 as scientific simulations or diagrams. Question totals come from the lesson definitions and the legacy induction motor assessment.

| Active category | Lessons | 3D | Simulations | Verified Blender lessons |
| --- | ---: | ---: | ---: | ---: |
| Electrical Machines | 8 | 8 | 0 | 8 |
| Power Systems | 8 | 3 | 5 | 3 |
| Electrical Protection | 8 | 4 | 4 | 4 |
| Electrical Instrumentation | 8 | 6 | 2 | 0 |
| Renewable Energy | 8 | 5 | 3 | 0 |

Timed activities retain the lesson’s play, pause and reset controls. Phase 1 verifies Electrical Machines and the distribution transformer. The other equipment and simulation entries are scheduled in their roadmap phases.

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
| Introduction to electrical power systems · `/learn/introduction-to-power-systems` | Scientific visualization · timed | Stage | `/learn/introduction-to-power-systems/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Power generation · `/learn/power-generation` | Scientific visualization · timed | Energy source | `/learn/power-generation/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Electrical transmission · `/learn/electrical-transmission` | Scientific visualization · timed | Normalized sending voltage | `/learn/electrical-transmission/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Electrical distribution · `/learn/electrical-distribution` | Scientific visualization · timed | Study branch | `/learn/electrical-distribution/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Electrical substations · `/learn/electrical-substations` | 3D equipment · timed | Equipment study, Energy path segment, instrument study stage or Observed contact geometry | `/learn/electrical-substations/quiz` · 5 questions | A [fictional Blender switchyard](public/models/electrical-substation/electrical-substation.glb) (2,010,368 bytes) traces three transfer stages. It shares the lesson with studies of the [current transformer](public/models/current-transformer/current-transformer.glb) (916,320 bytes), [voltage transformer](public/models/voltage-transformer/voltage-transformer.glb) (915,444 bytes) and [disconnect switch](public/models/disconnect-switch/disconnect-switch.glb) (795,604 bytes). |
| Transmission towers and insulators · `/learn/transmission-towers-and-insulators` | 3D equipment · timed field overlay | Overlay | `/learn/transmission-towers-and-insulators/quiz` · 5 questions | [Blender suspension tower](public/models/transmission-tower/transmission-tower.glb) (1,786,488 bytes), sectioned porcelain string and animated qualitative field trace. |
| Distribution transformers · `/learn/distribution-transformers` | 3D equipment · timed | Housing view | `/learn/distribution-transformers/quiz` · 5 questions | [Blender GLB](public/models/distribution-transformer/distribution-transformer.glb) · 1,411,620 bytes. Re-import and targeted browser checks passed. |
| Introduction to power quality · `/learn/introduction-to-power-quality` | Scientific visualization · timed | Trace example | `/learn/introduction-to-power-quality/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |

## Electrical Protection

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Fundamentals of electrical protection · `/learn/fundamentals-of-electrical-protection` | Scientific visualization | Study scenario | `/learn/fundamentals-of-electrical-protection/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Circuit breakers · `/learn/circuit-breakers` | 3D equipment · timed | Observed state | `/learn/circuit-breakers/quiz` · 5 questions | [Blender GLB](public/models/circuit-breaker/circuit-breaker.glb) · 654,444 bytes. Sectioned contacts and synchronized interruption state. Blender re-import, viewer and lesson tests passed. |
| Fuses · `/learn/fuses` | 3D equipment | Observed element | `/learn/fuses/quiz` · 5 questions | [Blender GLB](public/models/fuse/fuse.glb) · 484,052 bytes. Ceramic cross-section with independently selectable intact and interrupted element geometry. |
| Protective relays · `/learn/protective-relays` | 3D equipment · timed | Observed signal | `/learn/protective-relays/quiz` · 5 questions | [Blender GLB](public/models/protective-relay/protective-relay.glb) · 896,476 bytes. Selectable sensing, decision and response boards with staged signal motion. Blender re-import, viewer and lesson tests passed. |
| Surge protection devices · `/learn/surge-protection-devices` | 3D equipment · timed | Trace scenario | `/learn/surge-protection-devices/quiz` · 5 questions | [Blender arrester](public/models/surge-protection-device/surge-protection-device.glb) (846,444 bytes) with a sectioned metal-oxide stack and transient trace synchronized to the waveform. |
| Grounding and bonding concepts · `/learn/grounding-and-bonding-concepts` | Scientific visualization | Purpose overlay | `/learn/grounding-and-bonding-concepts/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Overcurrent and fault concepts · `/learn/overcurrent-and-fault-concepts` | Scientific visualization | Conceptual condition | `/learn/overcurrent-and-fault-concepts/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Protection coordination fundamentals · `/learn/protection-coordination-fundamentals` | Scientific visualization | Observed outcome | `/learn/protection-coordination-fundamentals/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |

## Electrical Instrumentation

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Electrical measurement fundamentals · `/learn/electrical-measurement-fundamentals` | Scientific visualization | Quantity, Synthetic sample | `/learn/electrical-measurement-fundamentals/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Voltmeter · `/learn/voltmeter` | 3D equipment | Synthetic voltage sample | `/learn/voltmeter/quiz` · 5 questions | Shared meter housing with voltage display and mode-specific face. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Ammeter · `/learn/ammeter` | 3D equipment | Synthetic current sample | `/learn/ammeter/quiz` · 5 questions | Shared meter housing with current display and mode-specific face. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Ohmmeter · `/learn/ohmmeter` | 3D equipment | Synthetic resistance sample | `/learn/ohmmeter/quiz` · 5 questions | Shared meter housing with resistance display and mode-specific face. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Digital multimeter · `/learn/digital-multimeter` | 3D equipment | Simulated display example | `/learn/digital-multimeter/quiz` · 5 questions | Shared meter family with selectable mode controls. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Oscilloscope · `/learn/oscilloscope` | 3D equipment · timed | Peak amplitude, Frequency | `/learn/oscilloscope/quiz` · 5 questions | Oscilloscope housing and live synthetic waveform. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Wattmeter · `/learn/wattmeter` | 3D equipment | Synthetic RMS dataset | `/learn/wattmeter/quiz` · 5 questions | Shared meter housing with power display and mode-specific face. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Measurement accuracy and uncertainty · `/learn/measurement-accuracy-and-uncertainty` | Scientific visualization | Noise scale, Sample count, Added offset | `/learn/measurement-accuracy-and-uncertainty/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |

## Renewable Energy

| Lesson and route | Activity | Lesson inputs | Assessment | Asset and next work |
| --- | --- | --- | --- | --- |
| Solar photovoltaic systems · `/learn/solar-photovoltaic-systems` | 3D equipment · timed | Relative light, Panel view | `/learn/solar-photovoltaic-systems/quiz` · 5 questions | Panel layers with light-responsive output. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Solar cell operating principles · `/learn/solar-cell-operating-principles` | 3D equipment · timed | Incident light | `/learn/solar-cell-operating-principles/quiz` · 5 questions | Photovoltaic cell cross-section with carrier animation. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Wind energy systems · `/learn/wind-energy-systems` | 3D equipment · timed | Relative wind speed | `/learn/wind-energy-systems/quiz` · 5 questions | Wind turbine with timed rotor motion and power readout. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Hydroelectric energy · `/learn/hydroelectric-energy` | 3D equipment · timed | Relative water flow | `/learn/hydroelectric-energy/quiz` · 5 questions | Turbine/generator and synchronized water and energy flow. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Geothermal energy · `/learn/geothermal-energy` | Scientific visualization · timed | Focus | `/learn/geothermal-energy/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Battery energy storage concepts · `/learn/battery-energy-storage-concepts` | 3D equipment · timed | Fictional energy balance | `/learn/battery-energy-storage-concepts/quiz` · 5 questions | Pack enclosure and state-of-charge visualization. Existing procedural activity. Browser lesson and assessment passed. Blender upgrade pending. |
| Renewable energy conversion · `/learn/renewable-energy-conversion` | Scientific visualization · timed | Source scenario, Fictional input energy | `/learn/renewable-energy-conversion/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
| Introduction to inverters · `/learn/introduction-to-inverters` | Scientific visualization · timed | Waveform view | `/learn/introduction-to-inverters/quiz` · 5 questions | Retain the interactive scientific visualization and review it in its assigned phase. Browser lesson and assessment passed. Further simulation review is scheduled. |
