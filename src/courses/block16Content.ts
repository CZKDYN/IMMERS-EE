import { slider, type Course } from './types'
import { questions } from './questions'
import { Diode, Transistor, Led } from './block16'

export const block16: Course[] = [
  {
    id: "diodes", title: "Diodes", category: 'electronics',
    objectives: ["Identify the P and N regions and the junction.","Read forward and reverse behavior on an ideal characteristic."],
    concept: "A diode is a two-terminal semiconductor device. At its junction, a barrier influences carrier flow. Forward bias lowers the barrier and reverse bias widens the depletion region. The simplified graph sets reverse and low positive currents to zero and uses a straight rising branch above a fictional knee. It excludes leakage and breakdown.",
    application: "At +0.75 normalized bias, the activity gives I = 1.2 × (0.75 − 0.25) = 0.6 pu. At −0.75 it gives zero current.",
    example: "A one-direction model explains why a diode can leave one half of a changing signal largely suppressed.",
    investigation: "Predict which polarity will raise model current. Select both semiconductor regions, sweep the bias, and compare the barrier with the current marker. Explain why the two signs give different results.",
    reference: { title: "All About Circuits · Diodes and rectifiers", url: "https://www.allaboutcircuits.com/textbook/semiconductors/chpt-3/introduction-to-diodes-and-rectifiers/" },
    activity: { id: "diodes-lab", mode: '3D', controls: [slider('Normalized bias','pu',-1,1,0,0.25)], View: Diode, timed: false },
    questions: questions([
      ["Which carrier is the majority in the P region?","Holes","Electrons","Photons","The P side is represented as having holes as majority carriers."],
      ["What does forward bias do to the illustrated barrier?","Lowers it","Raises it","Replaces the semiconductor","The activity lowers the barrier as positive bias increases."],
      ["What is the modeled reverse current?","Zero","The forward peak","Unbounded","The piecewise model neglects reverse leakage."],
      ["What current does the model give at +0.75 pu?","0.6 pu","0.25 pu","1.2 pu","Subtract the 0.25 pu knee and multiply the difference by 1.2."],
      ["What is excluded from this reverse-bias model?","Breakdown","Reverse bias polarity","The P region","The graph shows only a simple blocking branch on the reverse side."],
    ]),
  },
  {
    id: "transistors", title: "Transistors", category: 'electronics',
    objectives: ["Identify emitter, base and collector in a conceptual bipolar device.","Distinguish a rising response from its modeled ceiling."],
    concept: "This NPN bipolar illustration has two N regions separated by a narrow P base. The emitter supplies carriers, and the base influences how many reach the collector. The abstract response starts with gain and then reaches a ceiling. It does not model a physical hookup, current rating or actual terminal characteristic.",
    application: "For normalized input x, the example output is min(1, 1.5x). At x = 0.4 the output is 0.6, while at x = 0.8 the output has reached 1.",
    example: "An input/output model helps distinguish a transistor’s control role from the role of the signal being controlled.",
    investigation: "Predict what will happen after the curve reaches its ceiling. Select the base, vary the input and compare the carrier markers with the plot. Explain why additional input does not raise the capped output.",
    reference: { title: "All About Circuits · Bipolar junction transistors", url: "https://www.allaboutcircuits.com/textbook/semiconductors/chpt-4/introduction/" },
    activity: { id: "transistors-lab", mode: '3D', controls: [slider('Abstract input','pu',0,1,0.25,0.05)], View: Transistor, timed: false },
    questions: questions([
      ["Which is the narrow central region here?","Base","Emitter","Collector","The base sits between emitter and collector in the illustration."],
      ["Which region supplies carriers?","Emitter","Housing","Collector","The emitter provides carriers to the simplified device."],
      ["What is the abstract output at input 0.4?","0.6","0.4","1","Multiplying 0.4 by 1.5 gives 0.6, below the ceiling."],
      ["If input rises after the ceiling, what happens to this output?","It stays at the ceiling","It doubles","It drops to zero","The model clips its output at a maximum of one."],
      ["What does the response plot illustrate?","How an input can control an output","A real terminal arrangement","A safe operating region for a specific device","The plotted quantities are normalized variables for a conceptual model."],
    ]),
  },
  {
    id: "leds", title: "LEDs", category: 'electronics',
    objectives: ["Explain how carrier recombination can emit photons.","Distinguish the emitting junction from the optical surface."],
    concept: "An LED is a semiconductor junction designed so that recombining electrons and holes can release energy as light. The optical layer represents a path for light to leave. In this activity the count of visible markers increases with a normalized input. Marker speed and color are illustrative, and the activity does not prescribe operating conditions.",
    application: "If the illustration shows eight possible photon markers, an input of half scale displays about four. This is a visual count rule, not a physical quantum efficiency measurement.",
    example: "LEDs turn electrical energy into light in uses such as indicators and displays.",
    investigation: "Predict how the marker population changes with input. Select the junction and optical layer, then play at two different input values. Explain where photons originate and what the optical layer represents.",
    reference: { title: "U.S. Department of Energy · LED lighting", url: "https://www.energy.gov/energysaver/led-lighting" },
    activity: { id: "leds-lab", mode: '3D', controls: [slider('Normalized input','pu',0,1,0.35,0.05)], View: Led, timed: true },
    questions: questions([
      ["What process produces light at the junction?","Electron–hole recombination","Mechanical rotation","Vibration of the enclosure","Recombination can release energy as photons."],
      ["What is the role of the optical layer here?","Represents how light leaves the active region","Supplies the holes","Creates the semiconductor junction","The light originates in the active junction and then passes outward."],
      ["What changes when normalized input increases?","More photon markers appear","The marked photon speed doubles","The junction disappears","The model uses marker count to communicate relative emission."],
      ["What does a zero normalized input show?","No emitted markers","Maximum emission","Reverse travel of every marker","The count rule gives zero markers at zero input."],
      ["Which energy conversion is illustrated?","Electrical energy to light","Light to electrical energy","Heat to rotation","An LED can release part of its electrical input as light."],
    ]),
  },
]
