import type { Course } from './types'
import { select } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block13')
const Relay = lazyActivity(loadLab, 'Relay')
const Surge = lazyActivity(loadLab, 'Surge')
const GroundBond = lazyActivity(loadLab, 'GroundBond')

export const block13: Course[] = [
  {
    id: "protective-relays", title: "Protective relays", category: 'protection',
    objectives: ["Distinguish observation, decision and response signaling.","Explain the relay’s role separately from physical interruption."],
    concept: "A protective relay observes signals and can request a response when a condition is identified. The viewer splits its abstract information path into sensing, decision and response. The module treats the event as a fictional recognized case. The relay’s signal and physical interruption represent different functions.",
    application: "An information-flow diagram helps distinguish the logic that requests a response from the mechanism that changes the power path.",
    example: "An academic block model can label a recognized event as true. In the illustrated sequence that Boolean result enables a response signal. A reference case leaves the result false and the output inactive.",
    investigation: "Predict where the marker will stop in the reference case. Select the sensing and response blocks, change to the recognized event and start playback. Explain the difference between sending a signal and interrupting the power path.",
    reference: {title: "ABB · Protection relays", url: "https://new.abb.com/medium-voltage/digital-substations/protection-relays"},
    activity: { id: "protective-relays-lab", mode: '3D', controls: [select('Observed signal',['Reference case','Recognized fictional event'])], View: Relay, timed: true },
    questions: questions([
      ["Which block represents observation?","Sensing","Housing","Response signal","The sensing block receives the conceptual input signal."],
      ["What does the decision block supply to the model?","A recognized or reference result","The enclosure material","A continuous power path","The middle block classifies the fictional case."],
      ["What is sent in the illustrated response?","A signal","The enclosure itself","The electrical load","The response signal represents information for a separate device."],
      ["Which role is separate from response signaling?","Physical interruption of the power path","Sensing information","Naming the recognized condition","The relay can request a change. A separate mechanism can alter the power path."],
      ["What determines whether the marker passes to the response block in this activity?","The fictional case selected","An actual protection setting","The relay’s viewing angle","The selector changes the academic scenario and the animation follows that scenario."],
    ]),
  },
  {
    id: "surge-protection-devices", title: "Surge protection devices", category: 'protection',
    objectives: ["Distinguish a short transient excursion from the steady reference.","Interpret the effect of limiting a peak in a conceptual comparison."],
    concept: "A transient is a brief deviation from a reference waveform. A surge protective device is intended to limit certain transient overvoltages. The viewer combines a baseline sine with a short pulse and compares it with a smaller pulse on the same baseline. The model uses arbitrary relative amplitudes and excludes device ratings and real application details.",
    application: "Pairing a conceptual device with two synchronized traces helps students associate transient protection with a short-lived feature of a waveform.",
    example: "If an academic sketch gives the input pulse one relative unit and the output pulse about one third of a unit, the excess peak in the output sketch is smaller. The underlying baseline stays the same in the comparison.",
    investigation: "Predict which region of the output trace will differ most from the input. Inspect the limiter block and toggle the transient. Point out where the peaks diverge and explain why both traces look similar away from the pulse.",
    reference: {title: "Electrical Installation Guide · Surge protection device overview", url: "https://www.electrical-installation.org/enwiki/The_Surge_Protection_Device_(SPD)"},
    activity: { id: "surge-protection-devices-lab", mode: '3D', controls: [select('Trace scenario',['Steady reference','Transient comparison'])], View: Surge, timed: true },
    questions: questions([
      ["What is a transient in this lesson?","A brief deviation from the reference","A permanent frequency setting","A constant supply magnitude","The pulse is localized in time and the trace returns to the baseline."],
      ["Which visual change illustrates limiting?","A smaller pulse near the excursion","A doubled baseline frequency","An indefinitely disconnected trace","The conceptual output curve has a reduced peak in the transient interval."],
      ["What does the blue trace represent?","Illustrated input","The device housing","Illustrated output","The legend identifies the blue solid curve as the input example."],
      ["What happens far from the transient in this comparison?","The two curves approach the same baseline","The output becomes permanently zero","The input pulse becomes periodic","The illustrated pulse term decays away from the event region."],
      ["What does the relative amplitude axis communicate?","The scale of the fictional waveform comparison","A selection rating","A device threshold for real use","The axis uses normalized example values for inspecting the shapes."],
    ]),
  },
  {
    id: "grounding-and-bonding-concepts", title: "Grounding and bonding concepts", category: 'protection',
    objectives: ["Distinguish a shared potential between conductive objects from a reference to earth.","Interpret purpose overlays without treating them as connection diagrams."],
    concept: "Bonding emphasizes electrical continuity among conductive parts so that they tend to remain at a common potential. Grounding emphasizes an electrical connection to earth for a reference or current path, depending on context. The activity shows purpose only, using abstract conductive cases and a conceptual reference plane.",
    application: "Separating these terms helps students read conceptual diagrams and identify whether the main issue is potential difference between two parts or a reference to earth.",
    example: "If ideal bonded cases both sit at the same arbitrary potential, their potential difference is zero. Defining an earth reference answers a separate question about the level used for comparison.",
    investigation: "Predict which view will place the two cases at the same potential in the example. Toggle the overlays and compare the band with the reference plane. Explain the distinct purpose of each.",
    reference: {title: "OpenStax · Conductors, insulators and charging by induction", url: "https://openstax.org/books/university-physics-volume-2/pages/5-2-conductors-insulators-and-charging-by-induction"},
    activity: { id: "grounding-and-bonding-concepts-lab", mode: 'VIS', controls: [select('Purpose overlay',['Bonding','Grounding'])], View: GroundBond, timed: false },
    questions: questions([
      ["What does bonding emphasize?","Electrical continuity between conductive parts","Raising the supply voltage","A reference chosen only on paper","Bonding provides continuity so conductive parts tend to remain at a common potential."],
      ["What reference does the grounding overlay emphasize?","Earth","Another illustration case","The animation cursor","The plane represents the earth reference conceptually."],
      ["What is the ideal potential difference across two cases at the same potential?","Zero","Their sum","Undefined","Subtracting equal potentials gives zero difference."],
      ["Does voltage depend on two points?","Yes, it is a potential difference","No, it is an isolated property of one point","Only when the picture has a ground symbol","Potential difference compares two points even when one reference is implicit."],
      ["What does the band represent in the bonding view?","Continuity in a conceptual picture","A physical routing instruction","A frequency measurement","The overlay symbolizes shared potential between the two cases."],
    ]),
  },
]
