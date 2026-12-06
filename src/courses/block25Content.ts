import { slider, select, type Course } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block25')
const Ohmmeter = lazyActivity(loadLab, 'Ohmmeter')
const Multimeter = lazyActivity(loadLab, 'Multimeter')
const Scope = lazyActivity(() => import('./ScopeAssetViewer'), 'default')

export const block25: Course[] = [
  {
    id: "ohmmeter", title: "Ohmmeter", category: 'instrumentation',
    objectives: ["Read resistance in ohms.","Explain how resistance affects an ideal current at fixed voltage."],
    concept: "An ohmmeter presents a resistance value. The symbol Ω denotes ohms. For an ideal linear element, its resistance is the ratio of potential difference to current. In the 3D viewer, the values come from a fixed fictional dataset.",
    application: "An ideal 4.7 Ω element has half the current of a 2.35 Ω element when both have the same voltage in the model.",
    example: "A resistance display helps a learner compare how strongly different idealized elements oppose current in a mathematical circuit.",
    investigation: "Predict which sample has greater resistance. Inspect the display, compare samples and explain why the larger reading would give less current at the same voltage in the ideal model.",
    reference: { title: "OpenStax · Resistivity and resistance", url: "https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance" },
    activity: { id: "ohmmeter-lab", mode: '3D', controls: [select('Synthetic resistance sample',['Sample 1','Sample 2','Sample 3','Sample 4'])], View: Ohmmeter, timed: false },
    questions: questions([
      ["What does Ω denote?","Ohm","Volt","Ampere","An ohm is the SI unit of resistance."],
      ["What quantity appears on this display?","Resistance","Power","Frequency","The samples represent resistance values."],
      ["What is V/I for an ideal linear element?","Its resistance","Its charge","Its power","Resistance is the ratio of voltage to current in this example."],
      ["What happens if resistance doubles at fixed voltage?","Current halves in the ideal model","Current doubles","Voltage must double","The ideal relation I = V/R gives half as much current."],
      ["What changes when you select the next synthetic sample?","The resistance value","The unit","The housing geometry","The same instrument model shows a different dataset value."],
    ]),
  },
  {
    id: "digital-multimeter", title: "Digital multimeter", category: 'instrumentation',
    objectives: ["Distinguish three kinds of display examples.","Explain why the displayed unit matters when the mode changes."],
    concept: "A digital multimeter combines several measurement functions in one instrument. Its numeric display can represent different quantities in different modes, so the unit is part of the reading. The model switches between synthetic voltage, current and resistance examples.",
    application: "A display of 0.60 A means current, while 6.80 Ω is resistance. The two readings answer different questions.",
    example: "A single interface can show several quantities. Reading the unit is essential before using a displayed value in a calculation.",
    investigation: "Predict the unit that will appear in each mode. Inspect the display and illustrated mode dial, then switch all three examples. Explain how you can tell which quantity a number describes.",
    reference: { title: "OpenStax · DC voltmeters and ammeters", url: "https://openstax.org/books/university-physics-volume-2/pages/10-4-dc-voltmeters-and-ammeters" },
    activity: { id: "digital-multimeter-lab", mode: '3D', controls: [select('Simulated display example',['Voltage','Current','Resistance'])], View: Multimeter, timed: false },
    questions: questions([
      ["What allows the numbers from different display modes to be interpreted?","Their units","The case color alone","The number of digits","The unit identifies the represented quantity."],
      ["Which unit belongs to the voltage example?","V","Ω","A","The voltage example reports potential difference in volts."],
      ["What quantity is associated with an A label?","Current","Resistance","Energy","Amperes measure current."],
      ["Why can 0.60 A and 6.80 Ω not be ranked as the same quantity?","They measure different physical quantities","One is always a mistake","One display has too many digits","Numerical order alone is meaningful only with compatible quantities."],
      ["What does the mode selector change in this lesson?","A synthetic example","Physical connections","The color of the housing","The activity supplies example data for each mode."],
    ]),
  },
  {
    id: "oscilloscope", title: "Oscilloscope", category: 'instrumentation',
    objectives: ["Recognize a time trace on a scope display.","Distinguish the effects of amplitude and frequency."],
    concept: "An oscilloscope represents a changing signal over time. In the virtual display, the vertical coordinate is a normalized signal value and the horizontal coordinate is elapsed time. Increasing amplitude increases the height of the sine wave. Increasing frequency fits more cycles into the same window.",
    application: "At one cycle per time unit, a two-unit window contains two complete cycles. Raising the model frequency to two cycles per unit doubles that count.",
    example: "Time traces let learners compare timing and shape even when two signals have similar peaks.",
    investigation: "Predict what changes when amplitude doubles while frequency stays fixed. Inspect the screen, change both sliders and play the moving trace. Explain which variable controls height and which controls cycle count.",
    reference: { title: "OpenStax · AC sources", url: "https://openstax.org/books/university-physics-volume-2/pages/15-1-ac-sources" },
    activity: { id: "oscilloscope-lab", mode: '3D', controls: [slider('Peak amplitude','pu',0.25,1,0.5,0.25), slider('Frequency','cycles per unit',0.5,2,1,0.5)], View: Scope, timed: true },
    questions: questions([
      ["What does the horizontal axis represent?","Time","Voltage on the vertical scale","Resistance","The trace uses horizontal position to represent elapsed time."],
      ["Which slider changes the peak height?","Amplitude","Frequency only","Camera zoom only","Peak amplitude sets the maximum magnitude in the model."],
      ["What is the effect of an increased frequency?","More cycles fit in the window","Every peak is taller","The time axis disappears","Frequency sets the number of cycles per time unit."],
      ["How many cycles of 2 per time unit fit in two units?","Four","Two","One","Multiply frequency by the duration of the window."],
      ["What does playback change?","The phase seen in the window","The defined peak amplitude","The case size","The same waveform moves through the fixed display window."],
    ]),
  },
]
