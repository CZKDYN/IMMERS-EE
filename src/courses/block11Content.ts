import type { Course } from './types'
import { select } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block11')
const DistributionTransformer = lazyActivity(loadLab, 'DistributionTransformer')
const PowerQuality = lazyActivity(loadLab, 'PowerQuality')

export const block11: Course[] = [
  {
    id: "distribution-transformers", title: "Distribution transformers", category: 'power',
    objectives: ["Identify the housing, core and winding groups in a conceptual distribution transformer.","Explain energy transfer across a change in voltage level."],
    concept: "A distribution transformer transfers energy from a local supply to a different voltage level. The housing encloses the core and windings, while changing magnetic flux links the two winding groups. In the ideal model, input and output power match. The enclosure provides a physical boundary without changing the basic energy path in this activity.",
    application: "The model connects an abstract magnetic-coupling lesson to the enclosed form of a common distribution component.",
    example: "If a fictional ideal transformer transfers 1 power unit while the voltage magnitude falls to half its input value, the output current magnitude doubles under the model’s stated lossless assumptions.",
    investigation: "Predict what the enclosure hides. Play the energy path, compare Enclosed with Cutaway, and select the core and both windings. Explain why the transfer path persists while the view changes.",
    reference: {title: "OpenStax · University Physics Volume 2 · Transformers", url: "https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers"},
    activity: { id: "distribution-transformers-lab", mode: '3D', controls: [select('Housing view',['Cutaway','Enclosed','Exploded'])], View: DistributionTransformer, timed: true },
    questions: questions([
      ["Which part encloses the core and windings?","Housing","Primary winding","The flux marker","The housing is a structural enclosure around the active parts."],
      ["What links the winding groups?","Time-varying magnetic flux","A connection shown between the winding terminals","The exterior shell alone","Both groups link changing flux in the shared core."],
      ["What does the marker represent?","Conceptual energy transfer","An electron physically passing from winding to winding","A device setting","The marker illustrates energy flow between parts of the model."],
      ["What stays equal on both sides in the lossless model?","Power transferred","Voltage magnitude for any ratio","Current magnitude for any ratio","An ideal transformer conserves transferred power while voltage and current can change."],
      ["Does revealing the cutaway change the model’s energy transfer?","No, it changes which internal parts are visible","Yes, it stops the energy flow","Yes, it reverses the direction of transfer","The cutaway is a viewing control and the same conceptual energy path remains active."],
    ]),
  },
  {
    id: "introduction-to-power-quality", title: "Introduction to power quality", category: 'power',
    objectives: ["Compare a reference sine wave with ideal disturbance examples.","Distinguish a temporary amplitude change from added harmonic content."],
    concept: "Power quality describes how electrical waveforms vary relative to an expected reference. The viewer shows simple examples of a temporary amplitude dip, the addition of a third harmonic, and a brief interruption. The vertical axis is normalized, and the examples represent shapes without any equipment thresholds.",
    application: "A waveform comparison helps students distinguish a change in magnitude from a change in shape or continuity.",
    example: "Let a reference be sin(2πt), where t counts fundamental cycles. Adding 0.27 sin(6πt) introduces a third harmonic. That term oscillates three times per reference cycle and changes the combined trace.",
    investigation: "Predict which example will change the shape even outside the marked interval. Compare the modes and play the cursor sweep. Explain how the harmonic differs from the dip and the interruption.",
    reference: {title: "OpenStax · University Physics Volume 1 · Superposition and interference of waves", url: "https://openstax.org/books/university-physics-volume-1/pages/16-5-interference-of-waves"},
    activity: { id: "introduction-to-power-quality-lab", mode: 'VIS', controls: [select('Trace example',['Reference only','Amplitude dip','Third harmonic','Interruption'])], View: PowerQuality, timed: true },
    questions: questions([
      ["What happens during the amplitude dip?","The waveform magnitude shrinks for a limited interval","The fundamental frequency doubles","A third harmonic replaces the whole waveform","The diagram scales the original waveform only during the dip window."],
      ["How many oscillations does the third harmonic make per fundamental cycle?","Three","One","Six","The harmonic frequency is three times the fundamental frequency."],
      ["What happens to the measured trace during the interruption window?","It goes to zero","It stays at peak amplitude","It repeats three times as fast","This idealized example sets the measured voltage to zero during the window."],
      ["Why display a reference curve?","To compare the waveform with the undisturbed example","To show a device calibration instruction","To replace the measured trace","The reference stays fixed while the activity changes the measured waveform."],
      ["What is the repeated shape produced by adding a third harmonic to a sine?","A periodic distorted waveform","A constant nonzero level","An interruption only","The two sinusoids repeat together every fundamental cycle, giving a periodic but distorted waveform."],
    ]),
  },
]
