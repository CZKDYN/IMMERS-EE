import type { Course } from './types'
import { slider, select } from './types'
import { questions } from './questions'
import { Series, Parallel, Mixed } from './block03'

export const block03: Course[] = [
  {
    id: "series-circuits", title: "Series circuits", category: 'circuits',
    objectives: ["Explain why current is continuous in a single path.","Divide a source voltage between ideal resistors."],
    concept: "A steady series path gives charge just one route. If consecutive sections carried different currents, charge would accumulate between them. Resistances add, and each drop equals the shared current multiplied by its own resistance.",
    application: "A series model explains voltage division in ideal unloaded signal networks.",
    example: "A 12 V model with 2 Ω and 4 Ω has R_eq = 6 Ω and I = 2 A. The drops are 4 V and 8 V, accounting for the entire source rise.",
    investigation: "Predict which element gets the larger drop. Increase one resistance and compare the current and both voltage labels. Explain why both elements respond.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 10 2 resistors in series and parallel","url":"https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel"},
    activity: { id: "series-circuits-lab", mode: 'VIS', controls: [slider('First resistance','Ω',1,10,2), slider('Second resistance','Ω',1,10,4)], View: Series, timed: false },
    questions: questions([
      ["What is shared in a steady series path?","Current","Voltage drop","Resistance","Every charge passing one cross-section must pass the next."],
      ["3 Ω followed by 7 Ω gives what resistance?","10 Ω","2.1 Ω","4 Ω","Series voltage drops add at the same current, so resistances add."],
      ["At 2 A what drop appears across 3 Ω?","6 V","1.5 V","5 V","The drop is I times R, or 2 × 3 volts."],
      ["If one series resistance increases at fixed source voltage, total current does what?","Decreases","Increases","Stays fixed","The total opposition increases, so V/R decreases."],
      ["Why are two equal series resistors at equal drops?","Same current and resistance","Each consumes all the voltage","Current splits equally","Multiplying the same I by the same R gives equal drops."],
    ]),
  },
  {
    id: "parallel-circuits", title: "Parallel circuits", category: 'circuits',
    objectives: ["Identify the voltage shared at common nodes.","Calculate branch currents and verify conservation."],
    concept: "Each branch connects the same two mathematical nodes and therefore spans the same potential difference. Branch currents depend separately on branch resistance. Adding branch conductances gives the conductance of the whole pair.",
    application: "Parallel models let a simulator account for independent demands on an ideal voltage source.",
    example: "With 12 V across 3 Ω and 6 Ω, currents are 4 A and 2 A. Their sum is 6 A, so R_eq = 12/6 = 2 Ω.",
    investigation: "Predict which path carries the most current. Play the markers, vary the first branch, and compare speeds. Explain why the other branch keeps its current at fixed source voltage.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 10 2 resistors in series and parallel","url":"https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel"},
    activity: { id: "parallel-circuits-lab", mode: 'VIS', controls: [slider('Upper branch resistance','Ω',1,12,3), slider('Lower branch resistance','Ω',1,12,6)], View: Parallel, timed: true },
    questions: questions([
      ["What quantity is equal for parallel branches?","Voltage","Resistance","Current","Two common endpoints define the same potential difference."],
      ["At 12 V, a 6 Ω branch carries what current?","2 A","6 A","72 A","Ohm’s law gives 12/6 = 2 A."],
      ["Two positive parallel resistances have equivalent resistance where?","Below the smaller resistance","Above both resistances","Equal to their sum","Adding a conducting path increases total conductance."],
      ["When currents are 1 and 3 A, source current equals what?","4 A","2 A","0.75 A","Charge conservation requires the source to supply both branch currents."],
      ["At fixed ideal source voltage which branch carries more current?","The branch of lower resistance","The branch of higher resistance","Both always carry equal currents","I = V/R is larger when the denominator is smaller."],
    ]),
  },
  {
    id: "series-parallel-circuits", title: "Series-parallel circuits", category: 'circuits',
    objectives: ["Reduce a parallel pair before adding its series resistance.","Recover branch quantities from the equivalent model."],
    concept: "First replace the branches by a resistance that draws the same total current at their common voltage. Add the lead resistance in series to find source current. The common branch voltage follows from that current and the parallel equivalent.",
    application: "Network reduction simplifies academic models while preserving their terminal current–voltage relationship.",
    example: "For a 2 Ω lead and two 6 Ω branches, the pair equals 3 Ω. The source sees 5 Ω and supplies 2.4 A at 12 V. Each branch has 7.2 V and carries 1.2 A.",
    investigation: "Predict the effect of lowering one branch resistance. Select the second network, inspect the lead and branch drops, and explain why a change in one branch also affects its neighbor.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 10 2 resistors in series and parallel","url":"https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel"},
    activity: { id: "series-parallel-circuits-lab", mode: 'VIS', controls: [select('Network preset',['2 Ω + (6 Ω ∥ 6 Ω)','2 Ω + (3 Ω ∥ 6 Ω)','4 Ω + (4 Ω ∥ 4 Ω)'])], View: Mixed, timed: false },
    questions: questions([
      ["Two 6 Ω branches in parallel reduce to what?","3 Ω","12 Ω","6 Ω","Equal parallel branches double conductance and halve resistance."],
      ["Adding 2 Ω in series to that 3 Ω pair yields what?","5 Ω","1.2 Ω","6 Ω","The same total current passes the lead and parallel equivalent."],
      ["Which current flows in the series lead?","The sum of branch currents","Only the upper current","The difference of branch currents","The flow divides after the lead at the common node."],
      ["A 2 Ω lead carries 2 A from a 12 V source. What voltage remains for the pair?","8 V","10 V","4 V","Subtract the 4 V lead drop from the 12 V source rise."],
      ["What does an equivalent resistance preserve?","Terminal V/I relationship","Every internal current","The physical geometry","Different internal networks can present the same current at the same terminal voltage."],
    ]),
  },
]
