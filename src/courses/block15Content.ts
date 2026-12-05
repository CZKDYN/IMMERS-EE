import type { Course } from './types'
import { slider, select } from './types'
import { questions } from './questions'
import { Resistor, Capacitor, Inductor } from './block15'

export const block15: Course[] = [
  {
    id: "resistors", title: "Resistors", category: 'electronics',
    objectives: ["Identify the leads, shell and resistive element.","Relate resistance to slope on a current-versus-voltage plot."],
    concept: "An ideal linear resistor relates voltage and current through V = IR. Its resistance is constant in this activity. The shell and leads provide the conceptual exterior and interfaces, while the inner material accounts for the relation in the model. The cutaway shows general anatomy and does not encode markings or ratings.",
    application: "The linear relationship is a starting point for academic circuit models when a component behaves approximately ohmically.",
    example: "For an ideal 3 Ω element at 3 V, I = V/R = 1 A. At 3 V with 6 Ω the current is 0.5 A. Both graphs cross the origin.",
    investigation: "Predict what appears beneath the shell. Open the cross-section, select the element, then change the academic resistance parameter. Compare the marked current and explain how the line’s slope changes.",
    reference: {title: "OpenStax · University Physics Volume 2 · Resistivity and resistance", url: "https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance"},
    activity: { id: "resistors-lab", mode: '3D', controls: [select('Material view',['Exterior','Cross-section']), slider('Model resistance','Ω',1,6,3)], View: Resistor, timed: false },
    questions: questions([
      ["Which part represents the resistive substance?","The internal element","The shell","The ideal graph cursor","The cutaway exposes the inner material responsible for the voltage-current relationship."],
      ["What is the slope of current versus voltage?","1/R","R","VI","From I = V/R, the coefficient multiplying V is 1/R."],
      ["What current does 3 V produce in the ideal 3 Ω case?","1 A","9 A","0.33 A","Divide 3 V by 3 Ω."],
      ["How does doubling resistance affect current at fixed voltage?","It halves the current","It doubles the current","It keeps the current fixed","Current is inversely proportional to resistance at fixed voltage."],
      ["Does opening the cutaway itself change resistance in the activity?","No, it exposes internal material","Yes, it doubles R","Yes, all current stops","The viewing state changes the visible geometry while the plot parameter changes the mathematical relationship."],
    ]),
  },
  {
    id: "capacitors", title: "Capacitors", category: 'electronics',
    objectives: ["Identify the conductive plates and insulating dielectric.","Relate plate charge to voltage and interpret an ideal charging curve."],
    concept: "A capacitor stores energy in an electric field between conductors. The ideal plates hold equal and opposite charges. Their magnitude follows Q = CV. In this activity an academic first-order voltage rise produces the same exponential form in the plate charge. The animation repeats the rise from a known ideal initial state.",
    application: "A charge-versus-time plot helps explain why a capacitor’s stored charge changes over an interval in a simplified circuit.",
    example: "With capacitance 2 in consistent normalized units and instantaneous voltage 1.5, the plate charges are +3 and −3 in the corresponding charge units.",
    investigation: "Predict how a larger target voltage changes the two plate charges. Select each layer and start playback. Compare the charge markers and the curve, then explain why the signs are opposite and the magnitudes match.",
    reference: {title: "OpenStax · University Physics Volume 2 · Capacitors and capacitance", url: "https://openstax.org/books/university-physics-volume-2/pages/8-1-capacitors-and-capacitance"},
    activity: { id: "capacitors-lab", mode: '3D', controls: [slider('Target voltage','normalized units',1,3,2,0.5)], View: Capacitor, timed: true },
    questions: questions([
      ["Which parts hold equal and opposite charge?","Conductive plates","Dielectric alone","The lead labels","The plates accumulate charges of opposite sign in the ideal model."],
      ["What separates the conducting plates?","A dielectric","One shared conducting plate","A magnetic coil","The dielectric is an insulating material in the field region."],
      ["How is ideal charge magnitude related to voltage?","Q = CV","Q = C/V","Q = V/C","Capacitance is the proportionality between charge magnitude and voltage magnitude."],
      ["If C = 2 and V = 1.5 in consistent units, how much charge is on the positive plate?","3 units","1.33 units","0.75 units","Multiply capacitance 2 by voltage 1.5 to obtain 3."],
      ["What happens to the charge curve at a larger target voltage with the same time constant?","It approaches a larger final charge","Its final charge decreases","Its charge becomes the same for every target","The response shape scales with target voltage and the fixed capacitance."],
    ]),
  },
  {
    id: "inductors", title: "Inductors", category: 'electronics',
    objectives: ["Identify the coil and core of a conceptual inductor.","Relate current rise and flux in a fixed linear magnetic model."],
    concept: "Current in a winding creates a magnetic field. An ideal linear inductor has flux linkage λ = LI. The terminal voltage follows v = L di/dt, so the current in an ideal inductor changes over time under finite voltage. The displayed response is a repeating first-order rise for a series RL model with a fixed time constant.",
    application: "The pair of field and current views links an electromagnetic description to a state variable used in academic transient analysis.",
    example: "For an ideal step to a final 2 pu current, I(t) = 2(1 − e^(−t/τ)). After one time constant the current is about 1.26 pu. For fixed linear inductance, flux linkage has reached the same fraction of its final value.",
    investigation: "Predict whether the indicated field will brighten while the current rises. Select Coil and Core, increase the final current and play. Compare the field with the graph and explain what the linear-core assumption implies.",
    reference: {title: "OpenStax · University Physics Volume 2 · Self-inductance and inductors", url: "https://openstax.org/books/university-physics-volume-2/pages/14-2-self-inductance-and-inductors"},
    activity: { id: "inductors-lab", mode: '3D', controls: [slider('Final current','pu',1,3,2,0.5)], View: Inductor, timed: true },
    questions: questions([
      ["What produces the field in the coil model?","Winding current","The graphic legend","The enclosure alone","Current through the turns contributes to the magnetic field."],
      ["What is flux linkage for fixed linear inductance?","LI","L/I","I/L","Flux linkage is inductance multiplied by current in the linear model."],
      ["What is current at one time constant for a target of 2 pu?","About 1.26 pu","Exactly 2 pu","About 0.27 pu","One time constant reaches about 63.2% of the final current, or about 1.26 pu."],
      ["What happens to the field overlay when current increases?","It brightens","It becomes dimmer","It remains fixed in the animation","The visualization maps larger current to a stronger field under the stated assumptions."],
      ["Which quantity determines terminal voltage in the ideal inductor relation?","Rate of change of current","Current squared alone","The static current alone","The ideal terminal voltage is L times the rate of current change."],
    ]),
  },
]
