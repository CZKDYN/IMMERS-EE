import { lazyActivity } from './lazyActivity'
import { questions } from './questions'
import { select, slider, type Course } from './types'

const machinesReference = {
  title: 'MIT OpenCourseWare · Electric Machines course notes',
  url: 'https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/pages/course-notes/',
}

const loadLab = () => import('./block07')
const Alternator = lazyActivity(loadLab, 'Alternator')
const Generator = lazyActivity(loadLab, 'Generator')
const Synchronous = lazyActivity(loadLab, 'Synchronous')

export const block07: Course[] = [
  {
    id: 'synchronous-motor',
    title: 'Synchronous motor',
    category: 'machines',
    objectives: [
      'Distinguish a steady load angle from a difference in rotational speed.',
      'Relate ideal electromagnetic torque to the angle between the rotor and stator fields.',
    ],
    concept: 'Balanced stator currents produce a rotating field. The rotor magnetic axis follows it at the same speed. In steady motoring, the rotor trails by an electrical angle δ. This viewer represents a two-pole motor with a round rotor and fixed field strengths, so normalized torque follows sin δ.',
    application: 'A shaft that must turn at a steady speed can be modeled by relating its speed to the electrical frequency. The torque angle describes the mechanical demand in the simplified steady-state model.',
    example: 'With six poles and 60 Hz, synchronous speed is nₛ = 120f/P = 120 × 60/6 = 1,200 rpm. In the separate normalized two-pole viewer, a load angle of 30° gives sin 30° = 0.5 of peak torque.',
    investigation: 'Predict whether the arrows will drift apart during playback. Adjust Rotor lag and press Play. Pause at a different position and compare the angle between the arrows. Explain how the motor develops torque while the rotor and field turn at equal speeds.',
    reference: machinesReference,
    activity: {
      id: 'synchronous-motor-lab',
      mode: '3D',
      controls: [slider('Rotor lag', '°', 0, 75, 30, 5)],
      View: Synchronous,
      timed: true,
    },
    questions: questions([
      ['How do rotor speed and stator field speed compare in steady synchronism?', 'They are equal', 'The rotor is always slower', 'The rotor spins twice as fast', 'A constant angular offset between two rotating fields requires equal angular speeds.'],
      ['Which quantity describes the steady angular displacement of the fields?', 'Load angle', 'Slip frequency', 'Winding resistance', 'The load angle is the spatial offset between the two magnetic axes.'],
      ['What is synchronous speed at 50 Hz with four poles?', '1,500 rpm', '3,000 rpm', '750 rpm', 'Use 120f/P to convert electrical frequency to mechanical revolutions per minute. Here 120 × 50/4 = 1,500 rpm.'],
      ['What torque does the ideal sine model predict when the axes align?', 'Zero', 'Maximum torque', 'Half the maximum torque', 'Aligned field axes have zero load angle, so sin δ equals zero.'],
      ['What happens to the ideal steady torque when lag rises from 30° to 60°?', 'It rises from 0.5 to about 0.87 of peak', 'It doubles exactly', 'It reverses direction', 'The sine of 30° is 0.5 and the sine of 60° is about 0.866. Torque follows the sine of the angle.'],
    ]),
  },
  {
    id: 'electrical-generator',
    title: 'Electrical generator',
    category: 'machines',
    objectives: [
      'Identify the fixed field poles and the rotating conducting loop.',
      'Relate flux linkage, induced voltage and power transfer in an ideal generator.',
    ],
    concept: 'A conducting loop rotating in a uniform field has flux linkage λ = NBA cos θ. At constant angular speed ω, Faraday’s law gives e = −dλ/dt = NBAω sin θ. The model uses a fixed peak linkage of 1 Wb-turn and neglects internal resistance, inductance and friction. With the ideal resistive load selected, electrical power e²/R matches the mechanical input power at every instant.',
    application: 'The rotating-loop model explains how mechanical motion can produce a voltage. When the circuit draws current, electromagnetic torque opposes the drive and the drive supplies energy to the load.',
    example: 'For ω = 2 rad/s and θ = 90°, λ = 0 and e = 2 V. With the fictional 2 Ω load, i = e/R = 1 A and P = ei = 2 W. The drive supplies 2 W, so the opposing torque has magnitude P/ω = 1 N·m.',
    investigation: 'Predict which angle gives the highest emf. Set the starting angle and press Play. Compare the loop with the voltage marker, then switch from the open circuit to the ideal load. Explain why the power curve changes while the induced emf stays the same in this model.',
    reference: {
      title: 'OpenStax · University Physics Volume 2 · Electric Generators and Back Emf',
      url: 'https://openstax.org/books/university-physics-volume-2/pages/13-6-electric-generators-and-back-emf',
    },
    activity: {
      id: 'electrical-generator-lab',
      mode: '3D',
      controls: [
        slider('Initial loop angle', '°', 0, 270, 45, 15),
        slider('Angular speed', 'rad/s', 1, 3, 2),
        select('Output circuit', ['Open circuit', 'Ideal 2 Ω load']),
      ],
      View: Generator,
      timed: true,
    },
    questions: questions([
      ['Which quantity directly determines the induced voltage?', 'The rate of change of flux linkage', 'The flux linkage at that instant', 'The length of the shaft', 'Faraday’s law relates emf to the negative time derivative of flux linkage.'],
      ['What is the induced emf at maximum linkage in this model?', 'Zero', 'Maximum positive emf', 'Maximum negative emf', 'The linkage curve has a horizontal tangent at its maximum, so its rate of change is zero.'],
      ['What happens to peak emf when speed doubles and peak linkage stays fixed?', 'It doubles', 'It halves', 'It stays fixed', 'The same change in linkage occurs in half the time, so the peak time derivative doubles.'],
      ['The ideal generator has an open output circuit. What power reaches the load?', 'Zero', 'Peak power', 'A steady negative power', 'The open circuit carries zero output current, so the voltage can be nonzero while output power is zero.'],
      ['What provides the energy absorbed by the resistive load?', 'Work done by the drive against electromagnetic torque', 'The static field alone', 'Charge created in the loop', 'The drive does mechanical work against the electromagnetic torque. In this lossless model the load absorbs that same power.'],
    ]),
  },
  {
    id: 'alternator',
    title: 'Alternator',
    category: 'machines',
    objectives: [
      'Trace how one rotating field produces a sequence of three phase voltages.',
      'Explain the zero instantaneous sum of balanced phase emfs.',
    ],
    concept: 'The two-pole rotor passes three stationary winding axes spaced 120 electrical degrees apart. Each phase sees the same sinusoidal flux-linkage pattern at a different rotor position. The induced emfs have equal amplitude and frequency. Their sum is zero at every instant in this balanced, open-circuit model.',
    application: 'An alternator supplies phase-displaced voltages for a mathematical model of a three-phase power system. The color-coded winding axes show the spatial source of the time displacement in the traces.',
    example: 'With a phase peak of 2 V and θ = 90°, eA = 2 V, eB = 2 sin(−30°) = −1 V and eC = 2 sin(−150°) = −1 V. The three voltages sum to zero.',
    investigation: 'Predict the Phase B and C voltages when Phase A peaks. Select the phase windings and set the initial rotor angle to 90°. Press Play and follow the cursor across the three curves. Explain how the winding positions produce the one-third-cycle displacement.',
    reference: machinesReference,
    activity: {
      id: 'alternator-lab',
      mode: '3D',
      controls: [
        slider('Initial rotor angle', '°', 0, 270, 30, 15),
        slider('Angular speed', 'rad/s', 1, 3, 2),
      ],
      View: Alternator,
      timed: true,
    },
    questions: questions([
      ['What is the electrical separation of adjacent phase axes?', '120°', '90°', '180°', 'Three evenly spaced phase axes divide the electrical cycle into three 120° intervals.'],
      ['Which part supplies the rotating field in this illustration?', 'The rotor magnet', 'The housing', 'The stationary windings', 'The magnetic poles rotate with the shaft, changing the flux seen by stationary windings.'],
      ['When phase A is +2 V at its peak, what are phase B and phase C?', '−1 V each', '+1 V each', '0 V each', 'The displacement of ±120° puts the other two waves at half amplitude with the opposite sign.'],
      ['How many electrical cycles does one shaft revolution produce in a two-pole alternator?', 'One', 'Two', 'Three', 'There is one pair of poles, so each phase experiences one full magnetic cycle per shaft revolution.'],
      ['At fixed peak flux linkage, what changes when mechanical speed doubles?', 'Frequency and peak emf both double', 'Only phase separation doubles', 'The number of phases doubles', 'Faster rotation creates more cycles per second and a greater rate of change of flux linkage.'],
    ]),
  },
]
