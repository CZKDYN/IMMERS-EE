import { select, type Course } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block24')
const Measurement = lazyActivity(loadLab, 'Measurement')
const Voltmeter = lazyActivity(loadLab, 'Voltmeter')
const Ammeter = lazyActivity(loadLab, 'Ammeter')

export const block24: Course[] = [
  {
    id: "electrical-measurement-fundamentals", title: "Electrical measurement fundamentals", category: 'instrumentation',
    objectives: ["Match voltage, current and resistance to their units.","Compare readings of the same quantity using a relative bar scale."],
    concept: "An electrical measurement gives a number with a unit. Potential difference is measured in volts, current in amperes, and resistance in ohms. These are different quantities. In the activity, bar lengths use a separate scale for each quantity. Every sample is synthetic.",
    application: "Two synthetic current readings of 0.2 A and 0.9 A differ by 0.7 A. An equal numerical difference in ohms would describe a different quantity.",
    example: "A table or plot of measurements communicates which quantity was observed and lets readers compare like with like.",
    investigation: "Predict which unit will replace volts when you choose current. Change the quantity and sample, then observe the bar highlight and explain why values across different unit scales cannot be compared directly.",
    reference: { title: "NIST · SI units", url: "https://www.nist.gov/pml/owm/metric-si/si-units" },
    activity: { id: "electrical-measurement-fundamentals-lab", mode: 'VIS', controls: [select('Quantity',['Potential difference','Current','Resistance']), select('Synthetic sample',['Sample 1','Sample 2','Sample 3','Sample 4'])], View: Measurement, timed: false },
    questions: questions([
      ["Which unit belongs to current?","Ampere","Volt","Ohm","Current measures charge flowing per unit time, expressed in amperes."],
      ["What does a volt describe?","Potential difference","Resistance","Frequency","Potential difference is energy change per unit charge."],
      ["Which readings can share one comparison scale?","Two current readings in amperes","A current and a resistance","Any two numbers regardless of units","A common scale compares the same quantity in compatible units."],
      ["What is the difference between 0.9 A and 0.2 A?","0.7 A","1.1 Ω","0.45 V","Subtract the smaller current from the larger and keep amperes."],
      ["Why include the unit with the number?","It identifies the quantity scale","It changes the measurement","It makes all quantities equivalent","The unit lets readers interpret what the number describes."],
    ]),
  },
  {
    id: "voltmeter", title: "Voltmeter", category: 'instrumentation',
    objectives: ["Recognize a voltage reading and its unit.","Explain what the shown potential difference means."],
    concept: "A voltmeter reports potential difference. One volt represents one joule of energy difference per coulomb of charge. The generic housing and display illustrate what a reader sees. The selector changes the supplied dataset rather than a physical measurement.",
    application: "A value of 4.2 V means a potential-energy difference of 4.2 J per coulomb for a positive charge moving between the model points in the sign convention used.",
    example: "Voltage displays turn a potential difference into a readable number, which is useful when comparing observations within the same model.",
    investigation: "Predict whether the number or the unit will change between samples. Select the display and housing then compare the synthetic samples. Explain why every reading retains the same unit.",
    reference: { title: "OpenStax · DC voltmeters and ammeters", url: "https://openstax.org/books/university-physics-volume-2/pages/10-4-dc-voltmeters-and-ammeters" },
    activity: { id: "voltmeter-lab", mode: '3D', controls: [select('Synthetic voltage sample',['Sample 1','Sample 2','Sample 3','Sample 4'])], View: Voltmeter, timed: false },
    questions: questions([
      ["What quantity does a voltmeter report?","Potential difference","Charge per second","Resistance","A voltmeter reports a voltage difference between conceptual points."],
      ["What unit remains visible in every sample?","V","A","Ω","The samples are all voltages."],
      ["What is the meaning of 1 V?","1 J per C","1 C per second","1 A per Ω","Voltage is energy difference divided by charge."],
      ["What changes when a different sample is selected?","The displayed number","The kind of quantity","The housing material","The readings are different numerical values of the same quantity."],
      ["Which part presents the number?","Display","Housing wall","Mode label alone","The display conveys the synthetic reading."],
    ]),
  },
  {
    id: "ammeter", title: "Ammeter", category: 'instrumentation',
    objectives: ["Interpret current as charge per unit time.","Compare synthetic current values in amperes."],
    concept: "An ammeter reports current. The ampere represents a coulomb of charge per second. The lesson changes recorded synthetic samples on a generic display and provides the equivalent number and unit as text.",
    application: "In the constant-rate example 0.6 A corresponds to 0.6 C each second. Over two seconds that would be 1.2 C.",
    example: "Current readings can help learners compare rates of charge flow across different conditions in a fictional circuit.",
    investigation: "Predict which sample shows the largest charge flow per second. Select the display and switch samples. Explain what the largest reading means without changing its unit.",
    reference: { title: "OpenStax · DC voltmeters and ammeters", url: "https://openstax.org/books/university-physics-volume-2/pages/10-4-dc-voltmeters-and-ammeters" },
    activity: { id: "ammeter-lab", mode: '3D', controls: [select('Synthetic current sample',['Sample 1','Sample 2','Sample 3','Sample 4'])], View: Ammeter, timed: false },
    questions: questions([
      ["Which quantity does the display represent?","Current","Potential difference","Resistance","The synthetic dataset is measured in amperes."],
      ["Which unit is one coulomb per second?","Ampere","Volt","Watt","One ampere represents one coulomb of charge flow each second."],
      ["At 0.6 A for two seconds what charge passes in the model?","1.2 C","0.3 C","2.6 C","Charge equals the current multiplied by elapsed time for constant current."],
      ["Which reading corresponds to the greater rate?","0.9 A","0.2 A","Both are equal","The larger current moves more charge per second."],
      ["Does choosing a sample alter the role of the instrument?","No, it still displays current","Yes, it becomes a voltmeter","Yes, it displays power","Changing the sample changes only the supplied current data."],
    ]),
  },
]
