import type { Course } from './types'
import { slider } from './types'
import { questions } from './questions'
import { Resonance, Phasor } from './block05'

export const block05: Course[] = [
  {
    id: "rlc-circuits", title: "RLC circuits", category: 'circuits',
    objectives: ["Locate the resonance of an ideal series RLC network.","Relate damping to the height and breadth of its current peak."],
    concept: "In sinusoidal steady state, inductive and capacitive reactances have opposite signs. The current is largest when they cancel. With r = f/f₀ and ζ = (R/2)√(C/L), current normalized by V√(C/L) has magnitude 1/√[(2ζ)² + (r − 1/r)²]. The curve assumes positive resistance and constant voltage amplitude.",
    application: "A resonance curve describes which frequencies a mathematical network emphasizes. This example compares ideal frequency selectivity.",
    example: "At r = 1 and ζ = 0.25, reactive terms cancel and normalized current is 1/0.5 = 2. At r = 2 it drops to 1/√(0.25 + 2.25) ≈ 0.632.",
    investigation: "Predict the peak position and height. Scan the frequency ratio and raise damping. Observe the height and width relative to the peak and explain which term changes.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 15 5 resonance in an ac circuit","url":"https://openstax.org/books/university-physics-volume-2/pages/15-5-resonance-in-an-ac-circuit"},
    activity: { id: "rlc-circuits-lab", mode: 'VIS', controls: [slider('Frequency ratio','f/f₀',0.1,3,1,0.1), slider('Damping ratio','ζ',0.1,1,0.25,0.05)], View: Resonance, timed: true },
    questions: questions([
      ["At series resonance, which two terms cancel?","Inductive and capacitive reactances","Resistance and current","Voltage and charge","The signed reactive terms are equal in magnitude and opposite in sign."],
      ["Where is the current maximum in this model?","r = 1","r = 0","r → infinity","At r = 1 the reactive term in the denominator vanishes."],
      ["What does increasing resistance at fixed L and C do to the peak?","Lowers it","Raises it","Moves it to zero frequency","More damping increases the remaining impedance at resonance."],
      ["At r = 1 and ζ = 0.5, what is the normalized amplitude?","1","2","0.25","The peak is 1/(2ζ), which equals one here."],
      ["What does the animated scan show?","Steady-state magnitude at successive frequencies","A time-domain charging transient","Mechanical rotor position","Each point solves a sinusoidal steady-state problem independently."],
    ]),
  },
  {
    id: "ac-circuit-fundamentals", title: "AC circuit fundamentals", category: 'circuits',
    objectives: ["Connect a rotating phasor to its sinusoidal projection.","Distinguish peak, RMS, frequency and phase."],
    concept: "A sine wave can be represented as the vertical projection of a vector rotating at angular speed ω = 2πf. This picture uses peak-length phasors. RMS is a separate amplitude convention. Positive phase shifts the waveform earlier in time.",
    application: "Phasors make relative timing and amplitude easier to compare in sinusoidal steady-state circuit analysis.",
    example: "With v(t) = 4 sin(2πt + π/6) V, v(0) = 2 V and V_rms = 4/√2 ≈ 2.83 V. One full revolution takes 1 s.",
    investigation: "Predict the initial projection at +90°. Change phase, then press Play and compare the phasor tip with the point at the start of the trace. Explain what frequency controls.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 15 2 simple ac circuits","url":"https://openstax.org/books/university-physics-volume-2/pages/15-2-simple-ac-circuits"},
    activity: { id: "ac-circuit-fundamentals-lab", mode: 'VIS', controls: [slider('Peak voltage','V',1,4,2), slider('Frequency','Hz',1,3,1), slider('Initial phase','°',-180,180,0,15)], View: Phasor, timed: true },
    questions: questions([
      ["The plotted sine is which projection?","Vertical","Length squared","Horizontal plus vertical","With the angle measured from the positive horizontal axis, the vertical component is A sin θ."],
      ["At +90° and t = 0 what is the sine voltage?","Positive peak","Zero","Negative peak","The phasor points straight up, giving its full positive length."],
      ["For 2 Hz, angular speed is what?","4π rad/s","2 rad/s","π rad/s","Each of two cycles per second corresponds to 2π radians."],
      ["For a 4 V peak sine, RMS is near what?","2.83 V","4 V","8 V","The RMS of a pure sine is its peak divided by the square root of two."],
      ["A phase shift alone changes what?","Time of peaks relative to the origin","RMS magnitude","Frequency","It changes the angular offset without changing period or amplitude."],
    ]),
  },
]
