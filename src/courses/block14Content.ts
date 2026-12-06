import type { Course } from './types'
import { select } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block14')
const Overcurrent = lazyActivity(loadLab, 'Overcurrent')
const Coordination = lazyActivity(loadLab, 'Coordination')

export const block14: Course[] = [
  {
    id: "overcurrent-and-fault-concepts", title: "Overcurrent and fault concepts", category: 'protection',
    objectives: ["Distinguish normal operation, overload and an unintended fault path.","Explain why excess current and the cause of that current are separate ideas."],
    concept: "Overcurrent means current above an expected or allowed level. An overload can occur while the intended path still carries demand. A fault involves an unintended electrical condition, such as a new path. The diagram compares these situations qualitatively, without estimating the size or timing of any real event.",
    application: "A qualitative flow diagram helps students distinguish increased demand along a normal route from a change in the route itself.",
    example: "In the classroom sketch, the overload case widens the arrow on the same path. The fault case adds a highlighted unintended path. Neither symbol assigns a value to the current.",
    investigation: "Predict which example adds a new path rather than widening the old one. Compare all three states and explain whether each change represents demand, topology, or normal operation.",
    reference: {title: "Encyclopaedia Britannica · Circuit breaker overview", url: "https://www.britannica.com/technology/circuit-breaker"},
    activity: { id: "overcurrent-and-fault-concepts-lab", mode: 'VIS', controls: [select('Conceptual condition',['Normal','Overload','Fault'])], View: Overcurrent, timed: false },
    questions: questions([
      ["Which scenario in the illustration widens the intended path arrow?","Overload","Normal operation","Fault only","The overload view represents higher demand on the intended path."],
      ["Which scenario adds an unintended route?","Fault","Normal operation","An ordinary increase in intended demand","The fault view depicts a new path as a conceptual abnormal condition."],
      ["What does overcurrent describe?","A current above an expected or allowed level","A mechanical change in a switch alone","Any normal in-service current","The term describes current level, while overload or fault describes a possible cause."],
      ["Does the sketch give the magnitude of fault current?","No","Yes, by the path length","Yes, by the number of arrowheads","The arrows are qualitative and have no calibration to actual current."],
      ["Why compare topology as well as arrow width?","To separate an unintended path from increased intended demand","To find a usable real-world setting","To measure voltage at the demand block","A topology change and a demand change represent different causes."],
    ]),
  },
  {
    id: "protection-coordination-fundamentals", title: "Protection coordination fundamentals", category: 'protection',
    objectives: ["Recognize selective and broader interruption outcomes.","Explain why the extent of interruption matters."],
    concept: "Protection coordination concerns how protective actions relate to one another. In the fictional selective case only the affected branch is interrupted. In the comparison case a shared path is interrupted, so an unrelated branch also loses supply. The activity presents outcomes instead of the devices, settings and calculations that would determine them in practice.",
    application: "Students can use a block diagram to reason about how far an interruption propagates through a simplified network.",
    example: "Two branches share a common path. A branch-only outcome leaves one supplied. An interruption at the shared path leaves zero supplied. These counts describe the drawing, not measured reliability or a design rule.",
    investigation: "Predict which outcome keeps the unaffected branch supplied. Toggle the comparison and trace each route from the supply. Explain how the location of the illustrated gap determines the affected area.",
    reference: {title: "Electrical Installation Guide · Coordination overview", url: "https://www.electrical-installation.org/enwiki/Coordination_between_circuit-breakers"},
    activity: { id: "protection-coordination-fundamentals-lab", mode: 'VIS', controls: [select('Observed outcome',['Selective','Nonselective'])], View: Coordination, timed: false },
    questions: questions([
      ["What is interrupted in the selective example?","The affected branch only","All branches","The unaffected branch only","The gap is confined to the illustrated affected branch."],
      ["Why does the other branch lose supply in the nonselective example?","Its path shares the interrupted segment","It has the same label","It supplies power to the source","Both routes depend on the common segment."],
      ["What makes the outcome selective in the sketch?","The interruption is limited to the affected section","The gap is wider","Both branches share a source","Selectivity describes which section is isolated relative to the condition."],
      ["How many branches retain a supply path in the selective two-branch example?","One","Zero","Two","Only the unaffected branch remains connected to the supply in the diagram."],
      ["What comparison is the activity designed to support?","Extent of interruption","Real operating times","Device-setting calculations","The two drawings compare who remains supplied rather than specifying device behavior."],
    ]),
  },
]
