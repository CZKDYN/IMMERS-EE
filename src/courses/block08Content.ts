import type { Course } from './types'
import { slider } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block08')
const SingleTransformer = lazyActivity(loadLab, 'SingleTransformer')
const ThreeTransformer = lazyActivity(loadLab, 'ThreeTransformer')

export const block08: Course[] = [
  {
    id: "single-phase-transformer", title: "Single-phase transformer", category: 'machines',
    objectives: ["Trace the core flux shared by both winding groups.","Predict the output amplitude from the ideal turns ratio."],
    concept: "Alternating flux in a magnetic core links both windings. Faraday’s law relates the induced emf to the rate of change of flux multiplied by the turn count. With shared flux and negligible winding and core losses, the ratio of voltage magnitudes equals the ratio of turns. Both waveforms have the same frequency.",
    application: "The ideal equivalent model lets students compare voltage amplitudes across magnetically coupled parts of a circuit. This activity assumes no saturation, leakage flux, or winding loss.",
    example: "For a hypothetical turns ratio Ns/Np of 1.5, a primary peak of 1 normalized unit gives a secondary peak of 1.5 units. At the peak of the core flux, its slope is zero and the instantaneous induced voltages are zero.",
    investigation: "Predict what a larger turns ratio does to the output waveform. Select the core and each winding. Move the ratio slider and press Play. Compare the curves and explain how both windings can share the same flux and still induce different voltages.",
    reference: {title: "OpenStax · University Physics Volume 2 · Transformers", url: "https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers"},
    activity: { id: "single-phase-transformer-lab", mode: '3D', controls: [slider('Initial phase','°',0,270,45,15), slider('Secondary-to-primary turns ratio','',0.5,2,1.5,0.25)], View: SingleTransformer, timed: true },
    questions: questions([
      ["What links the two windings in the model?","Changing flux in the shared core","A shared electrical terminal","A fixed current in a wire between them","The windings are coupled magnetically by the changing core flux."],
      ["The secondary has twice the primary turns. What is its ideal voltage amplitude?","Twice the input amplitude","Half the input amplitude","The same amplitude","Each turn links the same flux, so twice the turns produce twice the induced voltage."],
      ["At a flux maximum, what is the instantaneous emf?","Zero","At its positive peak","At its negative peak","The flux has zero time derivative at its maximum."],
      ["What is the secondary frequency relative to the primary?","The same","It doubles at twice the turns","It changes with the voltage ratio","Both voltages arise from the same changing flux and therefore the same period."],
      ["Why does steady flux induce zero emf?","Its rate of change is zero","It changes the core into an insulator","The turns ratio is zero","Faraday’s law depends on how quickly flux changes, so a constant flux gives zero emf."],
    ]),
  },
  {
    id: "three-phase-transformer", title: "Three-phase transformer", category: 'machines',
    objectives: ["Identify the three winding groups and their shared magnetic core.","Explain the phase shifts and flux sum in the balanced model."],
    concept: "This conceptual core represents three limb fluxes of equal amplitude spaced by 120 electrical degrees. Each limb carries an input and an output winding group. The instantaneous fluxes add to zero in the balanced sinusoidal model, so the limbs share magnetic return paths. The model omits leakage flux and saturation.",
    application: "Three-phase transformer models describe how each phase transfers energy magnetically. A model can track the same phase displacement on the output side when every phase is coupled in the same ideal way.",
    example: "When Phase A’s normalized flux is +1, the other two values are cos(−120°) = −0.5 and cos(−240°) = −0.5. Their sum with Phase A is zero.",
    investigation: "Predict the two other fluxes when Phase A is at its positive maximum. Set the initial phase to 0°, inspect the three winding groups and start playback. Pause at another angle and explain why the sum stays zero.",
    reference: {title: "OpenStax · University Physics Volume 2 · Transformers", url: "https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers"},
    activity: { id: "three-phase-transformer-lab", mode: '3D', controls: [slider('Initial phase','°',0,270,30,15)], View: ThreeTransformer, timed: true },
    questions: questions([
      ["What separates adjacent phase waveforms?","120 electrical degrees","90 electrical degrees","180 electrical degrees","Three balanced phases divide a 360° cycle into three equal intervals."],
      ["At Phase A’s positive peak of +1, what are the other two flux values?","−0.5 each","+0.5 each","Zero each","The other cosines are displaced by 120° and 240°, giving −0.5 for both."],
      ["What links each input and output winding group?","The changing limb flux","Rotation of the core","An electrical connection in the diagram","Both winding groups surround the same conceptual magnetic limb."],
      ["What do the three fluxes sum to in the balanced model?","Zero at every instant","One at every instant","Their peak amplitude","The three equal sinusoidal vectors are spaced evenly, so their instantaneous signed values cancel."],
      ["Which change preserves the balanced zero sum?","Scaling all three flux magnitudes equally","Removing only Phase A","Advancing only Phase C","A common scaling factor multiplies the zero sum and leaves it zero."],
    ]),
  },
]
