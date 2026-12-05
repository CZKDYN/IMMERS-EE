import type { Course } from './types'
import { slider, select } from './types'
import { questions } from './questions'
import { Junction, Loop, Transient } from './block04'

export const block04: Course[] = [
  {
    id: "kirchhoffs-current-law", title: "Kirchhoff’s Current Law", category: 'circuits',
    objectives: ["Choose a sign convention at a node.","Check the current residual using charge conservation."],
    concept: "In an ideal lumped network, the algebraic sum of currents entering a node is zero when outgoing currents have negative signs. A sustained nonzero imbalance would imply charge building up at that node.",
    application: "Circuit solvers assemble node equations to determine unknown branch currents or potentials.",
    example: "With 8 A incoming and 25% assigned to the upper branch, upper current is 2 A. The lower branch takes 6 A, and the residual is 8 − 2 − 6 = 0 A.",
    investigation: "Predict the lower current before changing the incoming flow. Adjust the split, inspect the arrow widths and residual, then explain which quantities can vary independently.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 10 3 kirchhoffs rules","url":"https://openstax.org/books/university-physics-volume-2/pages/10-3-kirchhoffs-rules"},
    activity: { id: "kirchhoffs-current-law-lab", mode: 'VIS', controls: [slider('Incoming current','A',1,10,6), slider('Upper branch share','%',10,90,50,10)], View: Junction, timed: false },
    questions: questions([
      ["Which principle gives the node rule?","Conservation of charge","Conservation of angular momentum","Magnetic attraction","A node balance accounts for all charge entering and leaving."],
      ["7 A enters and 2 A leaves through one branch. What leaves through the other?","5 A","9 A","3.5 A","The two outgoing currents must sum to the incoming 7 A."],
      ["When entering is positive, a 3 A outgoing flow has which signed value?","−3 A","+3 A","0 A","The negative sign denotes the outgoing reference direction."],
      ["A +1 A residual would correspond to what?","Net charge accumulation","Perfect steady balance","No charge motion","One extra coulomb per second would accumulate at the node."],
      ["At a fixed feed, raising the upper share does what?","Reduces the lower share","Increases both shares","Changes charge sign","Redistribution leaves the total outgoing current fixed."],
    ]),
  },
  {
    id: "kirchhoffs-voltage-law", title: "Kirchhoff’s Voltage Law", category: 'circuits',
    objectives: ["Track signed changes of potential around a closed loop.","Find an unknown drop from the loop equation."],
    concept: "Returning to a starting node returns to the same potential. For the ideal lumped loop shown, the sum of signed rises and drops is zero. The model excludes changing external magnetic flux through the loop.",
    application: "Loop equations constrain voltages in ideal circuit models independently of the choice of reference node.",
    example: "Beginning at 0 V, a rise of 10 V and a drop of 4 V bring the potential to 6 V. The last change must be −6 V to return to the start.",
    investigation: "Predict the final drop. Adjust the source rise and the first drop fraction, trace the labeled node potentials clockwise and explain the zero sum.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 10 3 kirchhoffs rules","url":"https://openstax.org/books/university-physics-volume-2/pages/10-3-kirchhoffs-rules"},
    activity: { id: "kirchhoffs-voltage-law-lab", mode: 'VIS', controls: [slider('Potential rise','V',2,16,10), slider('First drop fraction','%',10,90,40,10)], View: Loop, timed: false },
    questions: questions([
      ["A closed trip through an ideal electrostatic loop has what net potential change?","0 V","The largest drop","The sum of unsigned drops","The starting and ending node are identical."],
      ["A +9 V rise and −5 V drop need what final change?","−4 V","+4 V","−14 V","Solving 9 − 5 + x = 0 gives x = −4 V."],
      ["Reverse the traversal direction. What happens to each signed change?","Its sign reverses","Its magnitude doubles","Its sign stays fixed","The potential difference is now taken in the opposite order."],
      ["From 7 V to 2 V is what change?","−5 V","+5 V","+9 V","Final minus initial is 2 − 7 volts."],
      ["Changing the zero of potential changes what?","The node labels but no physical drops","Every branch current","The loop residual","Adding one offset to every node cancels in each difference."],
    ]),
  },
  {
    id: "rc-rl-circuits", title: "RC and RL circuits", category: 'circuits',
    objectives: ["Relate energy storage to a first-order step response.","Interpret a time constant on a normalized graph."],
    concept: "For a DC step applied to an initially unenergized ideal series RC or RL model, capacitor voltage or inductor current approaches its final value exponentially. Capacitor voltage and inductor current are continuous for finite currents and voltages.",
    application: "First-order models describe timing and smoothing in ideal signal-processing examples.",
    example: "For normalized final value 1 and τ = 2 time units, y(2) = 1 − exp(−1) ≈ 0.632. At t = 4 the response is 1 − exp(−2) ≈ 0.865.",
    investigation: "Predict the effect of a larger time constant. Switch between stored quantities and vary τ. Compare values at one τ and explain the matching curve shapes.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 14 4 rl circuits","url":"https://openstax.org/books/university-physics-volume-2/pages/14-4-rl-circuits"},
    activity: { id: "rc-rl-circuits-lab", mode: 'VIS', controls: [select('Storage model',['RC capacitor voltage','RL inductor current']), slider('Time constant','time units',1,4,2)], View: Transient, timed: false },
    questions: questions([
      ["Which quantity is continuous for an ideal capacitor with finite current?","Capacitor voltage","All resistor voltages","All branch currents","An instantaneous finite voltage step would require impulsive current through C."],
      ["Which state is continuous for an ideal inductor with finite voltage?","Inductor current","Terminal voltage","Frequency","A jump in current would require an impulse of voltage across L."],
      ["Which product gives an RC time constant?","R × C","R / C","1 / RC","Ohms multiplied by farads gives seconds."],
      ["What is the RL time constant in the series model?","L / R","L × R","R / L","The current equation has decay rate R/L and time constant L/R."],
      ["After one time constant a rising response is near what fraction?","0.632","1","0.368","The remaining gap is exp(−1) ≈ 0.368, so the completed fraction is 0.632."],
    ]),
  },
]
