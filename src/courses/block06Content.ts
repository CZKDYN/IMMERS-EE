import type { Course } from './types'
import { slider, select } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block06')
const SinglePhase = lazyActivity(loadLab, 'SinglePhase')
const DirectMotor = lazyActivity(loadLab, 'DirectMotor')

export const block06: Course[] = [
  {
    id: "single-phase-induction-motor", title: "Single-phase induction motor", category: 'machines',
    objectives: ["Resolve a pulsating field into two equal rotating fields.","Explain the ideal single-winding starting-torque balance."],
    concept: "A sinusoidal current in one spatial winding produces a field along a fixed axis. Its fundamental can be represented by equal forward and backward rotating fields. At standstill these induce opposing torques of equal magnitude in a symmetric cage. This model omits auxiliary windings and mechanical acceleration.",
    application: "The decomposition helps distinguish single-phase motor theory from the rotating-field model of balanced three-phase machines.",
    example: "At electrical angle 60°, two vectors of magnitude Bmax/2 have equal horizontal components of 0.25Bmax each. Their vertical components cancel. The resultant is 0.5Bmax along the winding axis.",
    investigation: "Predict the transverse field after one quarter cycle. Toggle the decomposition, move the phase slider and play. Observe the two vectors and explain why the fixed cage has zero net starting torque in this model.",
    reference: {"title":"MIT OpenCourseWare · Electric Machines, course notes","url":"https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/pages/course-notes/"},
    activity: { id: "single-phase-induction-motor-lab", mode: '3D', controls: [select('Field representation',['Pulsating resultant','Counter-rotating components']), slider('Initial field phase','°',0,180,45,15)], View: SinglePhase, timed: true },
    questions: questions([
      ["The ideal stator field of one sinusoidal winding does what?","Pulsates along a fixed axis","Rotates at constant magnitude","Stays constant in time","A single current scales the spatial field pattern without moving its axis."],
      ["How large is each rotating component relative to the peak resultant?","One half","Twice","One quarter","The two components align at the positive peak and sum to the peak value."],
      ["What happens to transverse components at any instant?","They cancel","They always reinforce","One vanishes permanently","Equal opposite rotation gives opposite sine components."],
      ["What is the ideal net starting torque at standstill?","Zero","Twice the forward torque","Always negative","By symmetry the two counter-rotating fields give opposite equal average torques."],
      ["At 90 electrical degrees, the net field for a cosine excitation is what?","Zero","Positive peak","Negative peak","The two half-amplitude vectors point in opposite transverse directions."],
    ]),
  },
  {
    id: "dc-motor", title: "DC motor", category: 'machines',
    objectives: ["Identify field poles, armature and commutator.","Relate loop angle and signed current to torque."],
    concept: "A current loop in a uniform field has torque magnitude NBIA sin θ, with θ measured between the loop normal and the field. In an ideal single-loop DC motor, a split ring reverses the loop current every half-turn. Torque then acts in a consistent rotational sense except at its zeros.",
    application: "This model explains how electrical input generates mechanical torque and why single-loop torque varies with position.",
    example: "Take NBA = 1 N·m/A, I = 2 A and θ = 30°. For ideal commutation, τ = NBA I |sin θ| = 1 N·m. At 90° the torque becomes 2 N·m.",
    investigation: "Predict the torque at an aligned loop normal. Sweep the angle, select the commutator and reverse current. Observe the torque sign and explain the role of the split ring.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 13 6 electric generators and back emf","url":"https://openstax.org/books/university-physics-volume-2/pages/13-6-electric-generators-and-back-emf"},
    activity: { id: "dc-motor-lab", mode: '3D', controls: [slider('Initial rotor angle','°',0,270,30,15), slider('Signed current','A',-2,2,1,0.25)], View: DirectMotor, timed: true },
    questions: questions([
      ["Which component exchanges the armature connections?","Commutator","Housing","Shaft","Rotating split segments exchange the loop connections to fixed contacts."],
      ["In the ideal model the field poles belong to which part?","Stator","Commutator","Shaft","Stationary poles maintain the field while the armature turns."],
      ["When the loop normal aligns with the field, torque is what?","Zero","Maximum","Infinite","The cross product of aligned vectors has zero magnitude."],
      ["For NBA = 1, I = 2 A and θ = 90°, what is torque magnitude?","2 N·m","1 N·m","0 N·m","The sine equals one, giving 1 × 2 = 2 N·m."],
      ["Reversing signed current with fixed stator field does what?","Reverses torque","Reverses stator field","Removes the rotor","The magnetic moment reverses, so its cross product with the unchanged field reverses."],
    ]),
  },
]
