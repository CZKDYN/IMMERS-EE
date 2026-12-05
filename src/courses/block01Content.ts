import type { Course } from './types'
import { slider, select } from './types'
import { questions } from './questions'
import { Charge, Resistance, Ohm } from './block01'

export const block01: Course[] = [
  {
    id: "introduction-to-electricity", title: "Introduction to electricity", category: 'fundamentals',
    objectives: ["Distinguish net charge from current.","Predict electron drift from field direction."],
    concept: "An imbalance of positive and negative charge gives an object net charge. Current measures charge crossing a section per unit time. In a metal, electrons drift against the electric field while conventional current points along it.",
    application: "Charge accounting explains how a signal can propagate before any individual electron crosses an entire conductor. Energy transfers through the electromagnetic field.",
    example: "If 6 C of charge crosses a section in 3 s, the average conventional current magnitude is I = |ΔQ|/Δt = 2 A.",
    investigation: "Predict the drift direction. Start the animation and reverse the field. Observe the markers and explain why field-mediated energy transfer need not wait for a marker to reach the far end.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 9 1 electrical current","url":"https://openstax.org/books/university-physics-volume-2/pages/9-1-electrical-current"},
    activity: { id: "introduction-to-electricity-lab", mode: 'VIS', controls: [select('Field direction',['Right','Left'])], View: Charge, timed: true },
    questions: questions([
      ["Which quantity is measured in coulombs?","Charge","Current","Energy","A coulomb counts electrical charge; an ampere counts coulombs per second."],
      ["If 8 C passes in 4 s, what is the average current magnitude?","2 A","32 A","0.5 A","Dividing transferred charge by elapsed time gives 8/4 = 2 A."],
      ["Which way do mobile electrons drift in a rightward field?","Left","Right","Always upward","The force qE reverses direction for a negative charge."],
      ["What changes when the driving field reverses?","Average drift direction","Electron charge sign","Number of protons","The field changes the force direction while the electron retains its charge."],
      ["What can transfer energy along a circuit?","The electromagnetic field","Only one electron traveling end to end","The creation of charge","Field changes transmit energy without requiring a carrier to traverse the whole path."],
    ]),
  },
  {
    id: "voltage-current-resistance", title: "Voltage, current, and resistance", category: 'fundamentals',
    objectives: ["Interpret voltage as energy per charge.","Relate current to voltage and resistance in an ideal resistor."],
    concept: "A potential difference measures energy change per unit charge. Current is a rate of charge transport. For a linear resistor, the ratio V/I stays constant at fixed temperature. Two of the three quantities determine the third.",
    application: "An ideal resistor model lets a student compare mathematical loads in a circuit simulation.",
    example: "Across an ideal 6 Ω resistor with a 3 V drop, I = V/R = 0.5 A. A coulomb crossing that drop transfers 3 J.",
    investigation: "Predict the effect of doubling resistance at fixed voltage. Change the controls, observe the current in the diagram and explain which ratio fixes its value.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 9 4 ohms law","url":"https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law"},
    activity: { id: "voltage-current-resistance-lab", mode: 'VIS', controls: [slider('Voltage','V',1,12,6), slider('Resistance','Ω',1,12,3)], View: Resistance, timed: false },
    questions: questions([
      ["Which pair expresses voltage?","J/C","C/s","J/s","Voltage compares the energy change with the charge involved."],
      ["What is the unit of resistance?","Ohm","Ampere","Farad","One ohm corresponds to one volt per ampere."],
      ["An ideal 4 Ω resistor has an 8 V drop. What current flows?","2 A","32 A","0.5 A","Ohm’s law gives I = 8/4 = 2 A."],
      ["At fixed voltage, tripling resistance does what?","Divides current by three","Triples current","Leaves current constant","The reciprocal dependence follows from I = V/R."],
      ["Which quantity is shared by every cross-section in steady series flow?","Current","Potential","Resistance per length","Charge cannot continuously accumulate between sections in steady state."],
    ]),
  },
  {
    id: "ohms-law", title: "Ohm’s Law", category: 'fundamentals',
    objectives: ["Read an operating point on an I–V graph.","Interpret the slope as conductance."],
    concept: "For an ohmic element at a fixed temperature, current is proportional to potential difference. The I–V line passes through the origin. On a current-versus-voltage graph a steeper line means more current per volt.",
    application: "Linear I–V plots help distinguish a resistor model from nonlinear device behavior.",
    example: "For R = 4 Ω and V = 8 V, I = 2 A. The slope is 1/R = 0.25 A/V, so adding 4 V adds 1 A.",
    investigation: "Predict whether changing voltage moves the point or changes the slope. Try both sliders and explain why resistance changes the entire line.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 9 4 ohms law","url":"https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law"},
    activity: { id: "ohms-law-lab", mode: 'VIS', controls: [slider('Operating voltage','V',0,12,6), slider('Resistance','Ω',2,12,4)], View: Ohm, timed: false },
    questions: questions([
      ["On an I versus V plot, slope equals what?","1/R","R","Power","Rise over run is amperes per volt, the reciprocal of resistance."],
      ["At zero voltage an ideal linear resistor carries what current?","Zero","One ampere","Infinite current","I = V/R vanishes when V is zero and R is positive."],
      ["A line rises 3 A in 6 V. What is R?","2 Ω","0.5 Ω","18 Ω","The slope is 0.5 A/V so R is its reciprocal, 2 Ω."],
      ["Doubling V at fixed R moves the point where?","To twice the current on the same line","Onto a flatter line","To half the current","Current scales directly with voltage when R stays constant."],
      ["A curved I–V trace indicates what?","A single constant resistance does not describe the full trace","Voltage is absent","Current is always zero","The ratio of current to voltage changes across a nonlinear trace."],
    ]),
  },
]
