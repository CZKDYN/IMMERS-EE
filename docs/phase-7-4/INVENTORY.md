# Phase 7.4 simulation and Blender inventory

The 14 scientific activities remain on their original lesson routes. The table records one GLB per lesson. The 26 equipment lessons retain their separate 29 GLBs. Each bench uses the lesson's current parameters and playback clock.

## Native and browser assets

Native root on the development machine is `C:\Users\Tiel\Downloads\TIEL FILES\BLENDER 3D\08 - Interactive Simulation Enhancement`. Each master path below is relative to that root. The adjacent GLB passed Blender re-import and matched the public copy by SHA-256. Each public GLB has a JSON layout and a lightweight WebP with the same basename.

| Lesson and route | Category | Editable master | Public GLB | Bytes | Triangles |
|---|---|---|---|---:|---:|
| Electrical transmission · `/learn/electrical-transmission` | Power Systems | `Simulation_01 - electrical-transmission/r02/electrical-transmission.blend` | [electrical-transmission.glb](../../public/simulation-labs/electrical-transmission.glb) | 1,385,732 | 35,024 |
| Electrical distribution · `/learn/electrical-distribution` | Power Systems | `Simulation_02 - electrical-distribution/r02/electrical-distribution.blend` | [electrical-distribution.glb](../../public/simulation-labs/electrical-distribution.glb) | 1,377,200 | 34,400 |
| Fundamentals of electrical protection · `/learn/fundamentals-of-electrical-protection` | Electrical Protection | `Simulation_03 - fundamentals-of-electrical-protection/r02/fundamentals-of-electrical-protection.blend` | [fundamentals-of-electrical-protection.glb](../../public/simulation-labs/fundamentals-of-electrical-protection.glb) | 1,211,064 | 42,854 |
| Protection coordination fundamentals · `/learn/protection-coordination-fundamentals` | Electrical Protection | `Simulation_04 - protection-coordination-fundamentals/r02/protection-coordination-fundamentals.blend` | [protection-coordination-fundamentals.glb](../../public/simulation-labs/protection-coordination-fundamentals.glb) | 1,169,600 | 35,576 |
| Introduction to electrical power systems · `/learn/introduction-to-power-systems` | Power Systems | `Simulation_05 - introduction-to-power-systems/r02/introduction-to-power-systems.blend` | [introduction-to-power-systems.glb](../../public/simulation-labs/introduction-to-power-systems.glb) | 1,861,472 | 49,351 |
| Power generation · `/learn/power-generation` | Power Systems | `Simulation_06 - power-generation/r02/power-generation.blend` | [power-generation.glb](../../public/simulation-labs/power-generation.glb) | 2,040,600 | 55,414 |
| Introduction to power quality · `/learn/introduction-to-power-quality` | Power Systems | `Simulation_07 - introduction-to-power-quality/r03/introduction-to-power-quality.blend` | [introduction-to-power-quality.glb](../../public/simulation-labs/introduction-to-power-quality.glb) | 784,004 | 20,154 |
| Grounding and bonding concepts · `/learn/grounding-and-bonding-concepts` | Electrical Protection | `Simulation_08 - grounding-and-bonding-concepts/r02/grounding-and-bonding-concepts.blend` | [grounding-and-bonding-concepts.glb](../../public/simulation-labs/grounding-and-bonding-concepts.glb) | 614,632 | 13,594 |
| Overcurrent and fault concepts · `/learn/overcurrent-and-fault-concepts` | Electrical Protection | `Simulation_09 - overcurrent-and-fault-concepts/r02/overcurrent-and-fault-concepts.blend` | [overcurrent-and-fault-concepts.glb](../../public/simulation-labs/overcurrent-and-fault-concepts.glb) | 1,026,180 | 25,447 |
| Electrical measurement fundamentals · `/learn/electrical-measurement-fundamentals` | Electrical Instrumentation | `Simulation_10 - electrical-measurement-fundamentals/r03/electrical-measurement-fundamentals.blend` | [electrical-measurement-fundamentals.glb](../../public/simulation-labs/electrical-measurement-fundamentals.glb) | 1,542,516 | 45,627 |
| Measurement accuracy and uncertainty · `/learn/measurement-accuracy-and-uncertainty` | Electrical Instrumentation | `Simulation_11 - measurement-accuracy-and-uncertainty/r03/measurement-accuracy-and-uncertainty.blend` | [measurement-accuracy-and-uncertainty.glb](../../public/simulation-labs/measurement-accuracy-and-uncertainty.glb) | 742,116 | 19,832 |
| Geothermal energy · `/learn/geothermal-energy` | Renewable Energy | `Simulation_12 - geothermal-energy/r02/geothermal-energy.blend` | [geothermal-energy.glb](../../public/simulation-labs/geothermal-energy.glb) | 455,932 | 10,307 |
| Renewable energy conversion · `/learn/renewable-energy-conversion` | Renewable Energy | `Simulation_13 - renewable-energy-conversion/r03/renewable-energy-conversion.blend` | [renewable-energy-conversion.glb](../../public/simulation-labs/renewable-energy-conversion.glb) | 1,635,376 | 44,967 |
| Introduction to inverters · `/learn/introduction-to-inverters` | Renewable Energy | `Simulation_14 - introduction-to-inverters/r03/introduction-to-inverters.blend` | [introduction-to-inverters.glb](../../public/simulation-labs/introduction-to-inverters.glb) | 1,365,248 | 35,821 |

## Interaction and inspection

All rows are integrated. Desktop, tablet and phone columns give the passing browser result and measured milliseconds from navigation to ready equipment at 1440, 768 and 390 CSS pixels. Each visual result covers the native studio preview and three integrated captures. Full-resolution renders and screenshots are in `Preview_Renders`. Camera reset, top view, native fullscreen, selection and readable station details are shared across these routes.

| Activity | What the student can change or observe | Desktop | Tablet | Phone | Visual review | Scientific limit |
|---|---|---:|---:|---:|---|---|
| Electrical transmission | Vary sending voltage and inspect current, loss and received power. | Pass · 1331 | Pass · 964 | Pass · 975 | Reviewed | Constant input power and normalized resistance. |
| Electrical distribution | Select a branch and follow its path. The 2, 3 and 5 unit shares sum to 10. | Pass · 988 | Pass · 889 | Pass · 911 | Reviewed | Fixed illustrative demands. |
| Fundamentals of electrical protection | Interrupt either branch or the shared supply and count the branches still supplied. | Pass · 1012 | Pass · 878 | Pass · 926 | Reviewed | Ideal isolation with no trip timing. |
| Protection coordination fundamentals | Compare selective and common interruption and inspect the unaffected branch. | Pass · 908 | Pass · 898 | Pass · 899 | Reviewed | No relay settings or coordination curves. |
| Introduction to electrical power systems | Follow generation, transmission, distribution and consumption. Inspect each stage’s input and output. | Pass · 879 | Pass · 908 | Pass · 872 | Reviewed | Stages and distances are independently scaled. |
| Power generation | Switch wind, hydro, solar and thermal converters and compare output with the remainder. | Pass · 910 | Pass · 899 | Pass · 887 | Reviewed | Fictional 100-unit input and illustrative conversion fractions. |
| Introduction to power quality | Select the reference sine, dip, harmonic or interruption and compare readings at the waveform cursor. | Pass · 920 | Pass · 897 | Pass · 920 | Reviewed | Normalized example waveforms. |
| Grounding and bonding concepts | Switch between case bonding and an earth reference. Follow the selected jumper. | Pass · 896 | Pass · 887 | Pass · 973 | Reviewed | Ideal reference relationship without site impedances. |
| Overcurrent and fault concepts | Compare normal, overload and fault paths. Inspect the indicated load or unintended route. | Pass · 898 | Pass · 898 | Pass · 906 | Reviewed | Fault current magnitude is unspecified. |
| Electrical measurement fundamentals | Choose a quantity and sample. The instrument and numerical display follow the sample and unit. | Pass · 878 | Pass · 898 | Pass · 882 | Reviewed | Synthetic samples from a finite dataset. |
| Measurement accuracy and uncertainty | Change sample spread, count and bias. Compare mean, spread and standard error. | Pass · 918 | Pass · 930 | Pass · 894 | Reviewed | Seeded observations and an illustrative one-standard-error interval. |
| Geothermal energy | Follow heat source, heat transfer and useful output. Inspect the energy at each stage. | Pass · 879 | Pass · 909 | Pass · 900 | Reviewed | Process stages omit plant thermodynamics. |
| Renewable energy conversion | Vary input and source. Compare useful output with energy in other forms. | Pass · 1029 | Pass · 919 | Pass · 895 | Reviewed | Fixed example fractions. Wind rotor speed is illustrative. |
| Introduction to inverters | Switch steady DC and ideal AC. Follow the scope and read the voltage at the cursor. | Pass · 928 | Pass · 931 | Pass · 898 | Reviewed | Ideal normalized waveforms omit switching transients. |
