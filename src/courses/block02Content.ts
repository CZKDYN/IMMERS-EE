import type { Course } from './types'
import { slider, select } from './types'
import { questions } from './questions'
import { Energy, Wave, Material } from './block02'

export const block02: Course[] = [
  {
    id: "power-and-energy", title: "Electrical power and energy", category: 'fundamentals',
    objectives: ["Distinguish an energy transfer from its rate.","Calculate energy from the area under P(t)."],
    concept: "Power is the rate of energy transfer. The integral of power over time is energy. When power is constant, the corresponding area is a rectangle whose height is power and whose width is duration.",
    application: "An energy budget counts how much energy a simulated instrument consumes during each operating interval.",
    example: "At 4 W for 6 s the rectangle has area 24 W·s = 24 J. A 2 W load would require 12 s to transfer the same energy.",
    investigation: "Predict which change doubles energy while keeping power fixed. Change the duration, observe the shaded region, then explain why its height stays fixed.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 9 5 electrical energy and power","url":"https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power"},
    activity: { id: "power-and-energy-lab", mode: 'VIS', controls: [slider('Power','W',1,10,4), slider('Elapsed time','s',0,10,6)], View: Energy, timed: false },
    questions: questions([
      ["A watt measures what?","Joules per second","Seconds per joule","Joules times seconds","Power measures how quickly energy transfers."],
      ["3 W for 5 s transfers how much energy?","15 J","8 J","0.6 J","Multiplying rate by duration gives 3 × 5 = 15 J."],
      ["Which graph feature represents energy?","Area under power versus time","Slope of constant power","Peak power alone","Each time slice contributes power multiplied by its width."],
      ["How can two different constant powers yield equal energy?","Use inversely proportional durations","Use equal durations","Use identical peak voltage","The product of power and duration must be equal."],
      ["If elapsed time is zero, what is accumulated energy?","Zero","Equal to power","Undefined","A finite power integrated over a zero-width interval gives zero."],
    ]),
  },
  {
    id: "ac-and-dc", title: "Alternating current and direct current", category: 'fundamentals',
    objectives: ["Compare a constant current with a periodic reversal.","Read amplitude and period independently."],
    concept: "A steady DC trace keeps one value. A sinusoidal alternating current reverses sign twice per cycle. Its peak sets the vertical scale, while frequency determines how many complete cycles occur each second.",
    application: "Waveform comparison helps interpret mathematical signals before considering the circuit that produces them.",
    example: "For i(t) = 3 sin(4πt) A, peak current is 3 A, frequency is 2 Hz and period is 0.5 s. The signed mean over a cycle is zero.",
    investigation: "Predict which trace changes when frequency doubles. Move the frequency slider, count the crests, then explain why changing frequency alone leaves the peak fixed.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 15 1 ac sources","url":"https://openstax.org/books/university-physics-volume-2/pages/15-1-ac-sources"},
    activity: { id: "ac-and-dc-lab", mode: 'VIS', controls: [slider('Frequency','Hz',1,4,2), slider('Peak amplitude','A',1,4,2)], View: Wave, timed: true },
    questions: questions([
      ["What characterizes this AC trace?","It reverses sign periodically","It stays positive","It remains constant","The sine alternates between positive and negative values."],
      ["What is the period at 4 Hz?","0.25 s","4 s","2 s","Period is the reciprocal of cycles per second."],
      ["Changing amplitude alone affects what?","Peak height","Frequency","Number of cycles per second","The amplitude multiplies the sine without changing its time argument."],
      ["What is the mean of a symmetric sine over one full period?","Zero","Its peak","Twice its peak","Positive and negative signed areas cancel over a full period."],
      ["Which mathematical current is steady DC?","i = 2 A","i = 2 sin(t) A","i = cos(t) A","A constant positive value has fixed magnitude and direction."],
    ]),
  },
  {
    id: "material-carriers", title: "Conductors, insulators, and semiconductors", category: 'fundamentals',
    objectives: ["Compare carrier availability in three material models.","Distinguish carrier density from carrier mobility."],
    concept: "Charge transport requires mobile charge carriers. Conductivity reflects both the number of carriers per volume and their response to an electric field. Metals have many mobile electrons. Insulators have very few. In semiconductors, temperature and impurities can change the available electrons and holes.",
    application: "Material-dependent conduction helps explain why a sensing element can respond to light or temperature.",
    example: "In a single-carrier ideal model σ = n|q|μ. If density n triples and mobility μ halves, conductivity rises by 3/2. An animation marker represents a group of carriers.",
    investigation: "Predict the relative number of drifting markers. Play the animation and switch materials. Observe both count and speed, then explain why speed alone cannot determine conductivity.",
    reference: {"title":"OpenStax · University Physics, Volume 2 · 9 3 resistivity and resistance","url":"https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance"},
    activity: { id: "material-carriers-lab", mode: 'VIS', controls: [select('Material',['Metal','Insulator','Semiconductor'])], View: Material, timed: true },
    questions: questions([
      ["What does carrier density count?","Mobile carriers per volume","Drift speed per volt","Resistance per length","Density describes how many mobile charges occupy a volume."],
      ["Which quantity relates drift speed to field strength?","Mobility","Carrier charge","Volume","For a weak field the drift speed magnitude is mobility times field strength."],
      ["Why can an insulator conduct very weakly?","Few mobile carriers are available","It contains no charges","Its atoms have no electrons","Most charge is bound and cannot drift freely."],
      ["At constant mobility, doubling carrier density does what?","Doubles single-carrier conductivity","Halves conductivity","Leaves conductivity fixed","The single-carrier expression is proportional to density."],
      ["Which carriers can contribute in a semiconductor?","Electrons and holes","Only protons","Only neutrons","Conduction-band electrons and mobile vacancies in the valence band both transport charge."],
    ]),
  },
]
