import type { Course } from './types'
import { select } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block12')
const ProtectionConcept = lazyActivity(loadLab, 'ProtectionConcept')
const Breaker = lazyActivity(loadLab, 'Breaker')
const Fuse = lazyActivity(loadLab, 'Fuse')

export const block12: Course[] = [
  {
    id: "fundamentals-of-electrical-protection", title: "Fundamentals of electrical protection", category: 'protection',
    objectives: ["Explain why a protective response interrupts an affected path.","Compare the effects of a branch interruption and a shared supply interruption."],
    concept: "Protection responds to abnormal conditions and limits their effect on a system. The affected region can be isolated, which means its supply path is interrupted in the diagram. A fictional branch interruption may leave unrelated branches available. An interruption in a shared portion can affect several branches.",
    application: "Before-and-after block views help students reason about consequences and the extent of interruption without studying controls or device settings.",
    example: "A fictional network has two separate branches. When just the lower branch is isolated, one branch remains represented as supplied. An interruption of the shared supply affects both.",
    investigation: "Predict which example will interrupt both branches. Compare the three before-and-after drawings and identify where the highlighted condition appears. Explain why the placement of the interrupted path changes the outcome.",
    reference: {title: "Encyclopaedia Britannica · Circuit breaker", url: "https://www.britannica.com/technology/circuit-breaker"},
    activity: { id: "fundamentals-of-electrical-protection-lab", mode: 'VIS', controls: [select('Study scenario',['Localized fault example','Overload example','Shared supply example'])], View: ProtectionConcept, timed: false },
    questions: questions([
      ["What is a broad goal of electrical protection?","Limit the effects of abnormal conditions","Increase demand","Guarantee continuous service for every load","Protection helps reduce the effects of a recognized abnormal condition."],
      ["A shared block is interrupted. How many directly downstream branches lose supply in the two-branch sketch?","Both","Only the bottom branch","Neither","Both share the same supply block in the illustrated network."],
      ["What does isolating one branch mean in this sketch?","Interrupting that branch’s supply path","Raising its energy output","Changing a setting","The affected branch has a discontinuity in the after diagram."],
      ["Where can a branch remain supplied in a branch-only outcome?","On the unaffected parallel path","On the separated side of the interrupted path","Only at the marked condition","The unaffected branch retains a continuous path to the common supply."],
      ["What does the after diagram describe?","A conceptual outcome","A timing specification","A procedure for a real device","The illustration communicates the effect of interrupting a path."],
    ]),
  },
  {
    id: "circuit-breakers", title: "Circuit breakers", category: 'protection',
    objectives: ["Identify fixed and moving contacts and the supporting enclosure.","Relate contact separation to electrical continuity in a conceptual breaker."],
    concept: "A breaker is a protective device that interrupts a circuit by separating contacts. In a continuous state, the contact pair forms a conductive path. In the protective state the gap breaks that path in the idealized model. Real interruption is more complex because a transient arc can form while contacts part.",
    application: "The contact model explains why the physical motion matters for electrical continuity and why the mechanical enclosure has a different role.",
    example: "Represent a continuous path with the symbol 1 and an interrupted path with 0. Moving the contact changes the model from 1 to 0. The model omits the arc and transient response.",
    investigation: "Predict what will happen to the marker after the moving contact separates. Select both contacts and compare the fictional Normal and Protective states. Play and explain why the path marker no longer crosses the gap.",
    reference: {title: "Encyclopaedia Britannica · Circuit breaker", url: "https://www.britannica.com/technology/circuit-breaker"},
    activity: { id: "circuit-breakers-lab", mode: '3D', controls: [select('Observed state',['Normal path','Protective interruption'])], View: Breaker, timed: true },
    questions: questions([
      ["What changes physically when the breaker interrupts in this model?","Contacts separate","The housing disappears","The conductor becomes magnetic","The moving contact separates from the fixed contact, creating the modeled gap."],
      ["What does the enclosure represent?","A boundary around the mechanism","The path itself","The moving contact","The enclosure surrounds the mechanical and electrical parts."],
      ["What does the stopped marker illustrate?","No continuous path across the gap","Higher current","A real time delay","The marker illustrates continuity only."],
      ["Which contact changes its geometry relative to the other?","Moving contact","Fixed contact","Both are rigidly fixed together","Relative separation comes from the movement of the moving contact."],
      ["What does the ideal example omit?","The transient arc","The moving contact","The concept of opening","The activity displays before-and-after continuity without modeling real interruption physics."],
    ]),
  },
  {
    id: "fuses", title: "Fuses", category: 'protection',
    objectives: ["Identify the element, housing and end pieces of a conceptual fuse.","Explain the change from a continuous element to an interrupted path."],
    concept: "A fuse uses a conducting element that can heat and melt under sufficiently abnormal current in real equipment. In the virtual model the intact element connects two ends, while the interrupted element has a gap. The viewer represents the two observable states without ratings, timing, installation details or operating steps.",
    application: "A cutaway lets students distinguish the element that changes state from the body that encloses it.",
    example: "In a conceptual continuity model, an intact element closes the series path. If a gap appears in the element, the same ideal source and load have no continuous path and steady current through that path is zero.",
    investigation: "Predict which part of the drawing will change. Orbit the cutaway, select the element and toggle the observed state. Compare the visible gap and explain why the enclosure can look the same from outside.",
    reference: {title: "Encyclopaedia Britannica · Fuse", url: "https://www.britannica.com/technology/fuse"},
    activity: { id: "fuses-lab", mode: '3D', controls: [select('Observed element',['Intact','Interrupted'])], View: Fuse, timed: false },
    questions: questions([
      ["Which part changes continuity?","The element","The housing","The end labels","An interruption appears in the element itself."],
      ["What surrounds the element in the cutaway?","Housing","A second source","The external path marker","The body provides the enclosure around the link."],
      ["What is steady current through the idealized interrupted series path?","Zero","Higher than before","Fixed by the illustration’s colors","A gap means the ideal path has no conduction."],
      ["What does the intact state show?","A continuous element","A separated element","An absent housing","The intact element links the two ends in the model."],
      ["Why compare the cutaway views?","To see an internal change in continuity","To select a rating","To demonstrate real equipment operation","The view links a change in the element to an interruption in the path."],
    ]),
  },
]
