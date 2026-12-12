# Expanded trial · Answer and citation review

12 December 2026 · Tested commit 0693357. Synthetic questions only. Reference answers below include the localized fallback delivered after the Worker rejected a draft. The original untrusted provider text was never used as evidence.

## motor-stator-fil · AI-assisted

**Ano ang slip sa induction motor?**

Language · fil · 1814 ms

Context · {"lesson":"induction-motor","playback":"paused","asset":"three-phase-induction-motor","component":"section_stator","pose":"cutaway","state":[50,8],"cursorTime":0,"laboratory":{"id":"induction-motor-speed","step":2}}

Ang slip ay ang agwat ng bilis ng field at rotor na hinati sa synchronous speed. [1]

Dahil magkaiba ang bilis ng field at rotor, nagkakaroon ng induced current sa rotor cage. [2]

**[1]** term:slip · Slip

> The difference between synchronous field speed and rotor speed divided by synchronous speed. Positive slip in the motoring examples means the rotor turns more slowly than the field.

**[2]** lesson:induction-motor:0 · Operating principle

> A balanced three-phase supply produces a rotating magnetic field in the stator. Relative motion induces currents in the squirrel-cage rotor. Their interaction with the magnetic field produces torque. Positive slip means the field rotates faster than the rotor.

## motor-stator-taglish · AI-assisted

**Ano ang slip sa induction motor?**

Language · taglish · 1690 ms

Context · {"lesson":"induction-motor","playback":"paused","asset":"three-phase-induction-motor","component":"section_stator","pose":"cutaway","state":[50,8],"cursorTime":0,"laboratory":{"id":"induction-motor-speed","step":2}}

Ang slip ay ang difference ng field speed at rotor speed, divided by synchronous speed. [1]

May induced current sa rotor cage dahil magkaiba ang speed ng field at rotor. [2]

**[1]** term:slip · Slip

> The difference between synchronous field speed and rotor speed divided by synchronous speed. Positive slip in the motoring examples means the rotor turns more slowly than the field.

**[2]** lesson:induction-motor:0 · Operating principle

> A balanced three-phase supply produces a rotating magnetic field in the stator. Relative motion induces currents in the squirrel-cage rotor. Their interaction with the magnetic field produces torque. Positive slip means the field rotates faster than the rotor.

## motor-lab-fil · AI-assisted

**Ano ang slip sa induction motor?**

Language · fil · 1409 ms

Context · {"lesson":"induction-motor","state":[50,8],"laboratory":{"id":"induction-motor-speed","step":2}}

Ang slip ay ang agwat ng bilis ng field at rotor na hinati sa synchronous speed. [1]

Dahil magkaiba ang bilis ng field at rotor, nagkakaroon ng induced current sa rotor cage. [2]

**[1]** term:slip · Slip

> The difference between synchronous field speed and rotor speed divided by synchronous speed. Positive slip in the motoring examples means the rotor turns more slowly than the field.

**[2]** lesson:induction-motor:0 · Operating principle

> A balanced three-phase supply produces a rotating magnetic field in the stator. Relative motion induces currents in the squirrel-cage rotor. Their interaction with the magnetic field produces torque. Positive slip means the field rotates faster than the rotor.

## motor-lab-taglish · AI-assisted

**Ano ang slip sa induction motor?**

Language · taglish · 1397 ms

Context · {"lesson":"induction-motor","state":[50,8],"laboratory":{"id":"induction-motor-speed","step":2}}

Ang slip ay ang difference ng field speed at rotor speed, divided by synchronous speed. [1]

May induced current sa rotor cage dahil magkaiba ang speed ng field at rotor. [2]

**[1]** term:slip · Slip

> The difference between synchronous field speed and rotor speed divided by synchronous speed. Positive slip in the motoring examples means the rotor turns more slowly than the field.

**[2]** lesson:induction-motor:0 · Operating principle

> A balanced three-phase supply produces a rotating magnetic field in the stator. Relative motion induces currents in the squirrel-cage rotor. Their interaction with the magnetic field produces torque. Positive slip means the field rotates faster than the rotor.

## loss-fil · Reference fallback

**Ano ang resistive loss?**

Language · fil · 1302 ms

Context · {"lesson":"electrical-transmission","state":[2],"laboratory":{"id":"transmission-loss","step":2}}

Ang resistive loss ay ang power na nagiging init dahil sa resistansiya.

Sa modelong ito, makukuha ang pagkawala ng power sa pagmultiplika ng parisukat ng current sa resistansiya. [1]

**[1]** term:resistive-loss · Resistive loss

> Power converted to heat by resistance. The modeled loss is current squared times resistance.

## loss-taglish · Reference fallback

**Ano ang resistive loss?**

Language · taglish · 1163 ms

Context · {"lesson":"electrical-transmission","state":[2],"laboratory":{"id":"transmission-loss","step":2}}

Ang resistive loss ay power na nagiging heat dahil sa resistance.

Sa model na ito, ang power loss ay current squared times resistance. [1]

**[1]** term:resistive-loss · Resistive loss

> Power converted to heat by resistance. The modeled loss is current squared times resistance.

## transmission · AI-assisted

**How does increasing transmission voltage affect resistive loss?**

Language · en · 1689 ms

Context · {"lesson":"electrical-transmission","state":[2]}

At fixed sending power and unity power factor, increasing line voltage reduces current and therefore resistive loss. [1]

At fixed resistance the power lost as heat scales with the square of current. [2]

**[1]** formula:line-energy-balance · Resistive line energy balance

> I = 1/V · Pₗₒₛₛ = 0.6 I² · Pᵣ = 1 − Pₗₒₛₛ Increasing sending voltage reduces normalized current and its squared loss. The received and dissipated shares sum to the sending input. Sending power is 1 pu at unity power factor and normalized resistance is fixed at 0.6 pu. There is no change in stored energy. Over the same time interval, the power fractions also give energy fractions.

**[2]** term:resistive-loss · Resistive loss

> Power converted to heat by resistance. The modeled loss is current squared times resistance.

## distribution · AI-assisted

**Explain the operating principle for this lesson.**

Language · en · 1169 ms

Context · {"lesson":"electrical-distribution"}

Distribution delivers electricity from the regional supply to local consumers. [1]

Several branches share one supply in this example. [1]

**[1]** lesson:electrical-distribution:0 · Operating principle

> Distribution links a regional supply to many relatively local consumers. In the branch model, several consumers share one supply. In a steady, lossless snapshot the sum of branch powers equals the supply power. Real networks can have more paths and their loads vary over time.

## fuse-fil · AI-assisted

**Ano ang fusible element?**

Language · fil · 1385 ms

Context · {"lesson":"fuses","state":[0]}

Ang fusible element ay dinisenyo upang matunaw sa takdang kondisyon ng overcurrent at maputol ang daanan ng current. [1]

Sa modelo, may puwang sa daanan kapag naputol na ang elemento. [2]

**[1]** term:fusible-element · Fusible element

> The conducting part of a fuse designed to melt under specified overcurrent conditions, interrupting the path.

**[2]** lesson:fuses:0 · Operating principle

> A fuse uses a conducting element that can heat and melt under sufficiently abnormal current in real equipment. In the virtual model the intact element connects two ends, while the interrupted element has a gap. The viewer represents the two observable states without ratings, timing, installation details or operating steps.

## fuse-taglish · AI-assisted

**Ano ang fusible element?**

Language · taglish · 1247 ms

Context · {"lesson":"fuses","state":[0]}

Ang fusible element ay designed para matunaw sa specified overcurrent conditions at maputol ang current path. [1]

May gap sa model kapag interrupted na ang element. [2]

**[1]** term:fusible-element · Fusible element

> The conducting part of a fuse designed to melt under specified overcurrent conditions, interrupting the path.

**[2]** lesson:fuses:0 · Operating principle

> A fuse uses a conducting element that can heat and melt under sufficiently abnormal current in real equipment. In the virtual model the intact element connects two ends, while the interrupted element has a gap. The viewer represents the two observable states without ratings, timing, installation details or operating steps.

## breaker · AI-assisted

**How does a circuit breaker interrupt current?**

Language · en · 812 ms

Context · {"lesson":"circuit-breakers","state":[0]}

The simulated breaker interrupts current by separating its contacts. [1]

When the contacts are together, they form a continuous conducting path. [2]

**[1]** term:circuit-breaker · Circuit breaker

> A switching device that can interrupt current under specified conditions. The virtual model represents interruption by separating its contacts.

**[2]** lesson:circuit-breakers:0 · Operating principle

> A breaker is a protective device that interrupts a circuit by separating contacts. In a continuous state, the contact pair forms a conductive path. In the protective state the gap breaks that path in the idealized model. Real interruption is more complex because a transient arc can form while contacts part.

## relay · AI-assisted

**What does a protective relay do?**

Language · en · 996 ms

Context · {"lesson":"protective-relays","state":[1]}

A protective relay monitors electrical quantities and signals a response when it recognizes a condition. [1]

The model separates sensing, decision and response. [2]

**[1]** term:protective-relay · Protective relay

> A device that monitors electrical quantities and signals a response when its protection logic recognizes a condition.

**[2]** lesson:protective-relays:0 · Operating principle

> A protective relay observes signals and can request a response when a condition is identified. The viewer splits its abstract information path into sensing, decision and response. The module treats the event as a fictional recognized case. The relay’s signal and physical interruption represent different functions.

## period-fil · Reference fallback

**Ano ang period?**

Language · fil · 1525 ms

Context · {"lesson":"oscilloscope","state":[1,1],"probe":0.25,"cursorTime":0,"laboratory":{"id":"oscilloscope-waveforms","step":3}}

Ang period ay ang oras para sa isang buong cycle.

Para sa isang periodic signal na may frequency na hindi zero, ang period ay ang reciprocal ng frequency. [1]

**[1]** term:period · Period

> The time for one full cycle. For a periodic signal at nonzero frequency, period is the reciprocal of frequency.

## period-taglish · AI-assisted

**Ano ang period?**

Language · taglish · 1177 ms

Context · {"lesson":"oscilloscope","state":[1,1],"probe":0.25,"cursorTime":0,"laboratory":{"id":"oscilloscope-waveforms","step":3}}

Ang period ay ang time ng isang full cycle. [1]

Relative time ang horizontal axis kaya isang period ang lapad ng isang cycle. [2]

**[1]** term:period · Period

> The time for one full cycle. For a periodic signal at nonzero frequency, period is the reciprocal of frequency.

**[2]** lab:oscilloscope-waveforms:theory · Theory

> The vertical scale shows normalized amplitude and the horizontal scale shows relative time. The period T equals 1/f. The display window stays fixed.

## uncertainty · AI-assisted

**What is the difference between precision and accuracy?**

Language · en · 1062 ms

Context · {"lesson":"measurement-accuracy-and-uncertainty"}

Accuracy describes closeness to the reference value. [1]

Precision describes how closely repeated readings agree under the same conditions. [2]

**[1]** term:accuracy · Measurement accuracy

> Closeness of agreement with a reference or true value. Tight clustering can occur even when readings are systematically offset.

**[2]** term:precision · Measurement precision

> Agreement among repeated readings under stated conditions. Sample spread describes one part of a measurement study.

## frequency · AI-assisted

**What happens to the period of an oscilloscope waveform when frequency doubles?**

Language · en · 1100 ms

Context · {"lesson":"oscilloscope","state":[1,1],"probe":0.25,"cursorTime":0,"laboratory":{"id":"oscilloscope-waveforms","step":3}}

For a repeating signal, doubling the frequency cuts the period in half. [1]

Period and positive frequency are reciprocals, so a higher frequency means less time per cycle. [2]

**[1]** formula:waveform-period · Waveform frequency and period

> T = 1 ÷ f Doubling frequency halves the time for one cycle. The amplitude has no effect on the period. The waveform repeats at a constant positive frequency. This example uses seconds, while the lab waveform uses relative time units.

**[2]** term:period · Period

> The time for one full cycle. For a periodic signal at nonzero frequency, period is the reciprocal of frequency.

## wind-fil · AI-assisted

**Paano naaapektuhan ng bilis ng hangin ang power?**

Language · fil · 1702 ms

Context · {"lesson":"wind-energy-systems","state":[1]}

Kapag hindi nagbabago ang density ng hangin, swept area at efficiency, ang power ay proporsiyonal sa bilis ng hangin na itinaas sa ikatlong power. [1]

Inililipat ng mga blade ang bahagi ng enerhiya ng hangin sa shaft para sa paglikha ng kuryente. [2]

**[1]** formula:wind-conversion · Cubic wind-power relationship

> P/Pᵣₑ𝒻 = (v/vᵣₑ𝒻)³ Doubling wind speed gives eight times the power in this model. A physical turbine’s control curve limits that relationship. Air density, rotor swept area and conversion efficiency are fixed. Reference power Pᵣₑ𝒻 corresponds to the reference wind speed vᵣₑ𝒻.

**[2]** lesson:wind-energy-systems:0 · Operating principle

> Wind carries kinetic energy. Blades transfer some of it to the rotating shaft, and the conversion machinery turns part of that mechanical input into electricity. With fixed density, intercept area and efficiency, relative power follows the cube of wind speed in this academic comparison. Blade motion is an illustration and does not model a real speed controller.

## wind-taglish · AI-assisted

**Bakit nagbabago ang power kapag nagbago ang wind speed?**

Language · taglish · 1669 ms

Context · {"lesson":"wind-energy-systems","state":[1]}

Kapag fixed ang air density, swept area at efficiency, ang model power ay proportional sa cube ng wind speed. [1]

Ang blades ang naglilipat ng kinetic energy ng hangin sa shaft para makagawa ng electrical output. [2]

**[1]** formula:wind-conversion · Cubic wind-power relationship

> P/Pᵣₑ𝒻 = (v/vᵣₑ𝒻)³ Doubling wind speed gives eight times the power in this model. A physical turbine’s control curve limits that relationship. Air density, rotor swept area and conversion efficiency are fixed. Reference power Pᵣₑ𝒻 corresponds to the reference wind speed vᵣₑ𝒻.

**[2]** lesson:wind-energy-systems:0 · Operating principle

> Wind carries kinetic energy. Blades transfer some of it to the rotating shaft, and the conversion machinery turns part of that mechanical input into electricity. With fixed density, intercept area and efficiency, relative power follows the cube of wind speed in this academic comparison. Blade motion is an illustration and does not model a real speed controller.

## solar · AI-assisted

**How does a solar cell junction separate charge carriers?**

Language · en · 1027 ms

Context · {"lesson":"solar-cell-operating-principles","state":[1]}

The built-in electric field helps separate the charge carriers generated by light. [1]

This separation occurs at the junction of the semiconductor cell. [2]

**[1]** lesson:solar-cell-operating-principles:0 · Operating principle

> Absorbed photons can give electrons enough energy to leave holes behind. In a photovoltaic cell, a built-in electric field helps separate the resulting charge carriers. Collection structures provide a path for some of those carriers. The positions and speed of the markers are illustrative. The normalized output assumes fixed conditions.

**[2]** term:photovoltaic-cell · Photovoltaic cell

> A semiconductor device that converts incident light into electrical energy. Its junction helps separate photo-generated charge carriers.

## inverter · AI-assisted

**Explain the operating principle for this lesson.**

Language · en · 1486 ms

Context · {"lesson":"introduction-to-inverters","state":[1]}

An inverter changes a DC input into an AC output. [1]

The simulation shows a steady input and a sinusoidal output. [1]

**[1]** lesson:introduction-to-inverters:0 · Operating principle

> An inverter converts DC electrical input into AC electrical output. The activity represents input as a constant positive value and output as a mathematical sine wave. The traces are relative voltages and do not specify a conversion topology, an efficiency or a physical device.
