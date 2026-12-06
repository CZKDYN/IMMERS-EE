export type EducationalSource = {
  organization: string
  title: string
  year?: number
  section: string
  url: string
  concept: string
}

function openStax(volume: '1' | '2', page: string, section: string, concept: string): EducationalSource {
  return {
    organization: 'OpenStax · William Moebs, Samuel J. Ling, and Jeff Sanny',
    title: 'University Physics, Volume ' + volume,
    year: 2016, section, concept,
    url: 'https://openstax.org/books/university-physics-volume-' + volume + '/pages/' + page,
  }
}

export const educationalSources = {
  transformers: openStax('2', '15-6-transformers', '§15.6 Transformers', 'Shared magnetic flux, ideal voltage ratio, and resistive transmission loss'),
  induction: openStax('2', '13-6-electric-generators-and-back-emf', '§13.6 Electric Generators and Back Emf', 'Voltage from changing flux linkage in a rotating coil'),
  motors: {
    organization: 'MIT OpenCourseWare · James L. Kirtley Jr.',
    title: '6.685 Electric Machines', year: 2013, section: 'Course Notes 8 · Analytic Design Evaluation of Induction Machines',
    url: 'https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/resources/mit6_685f13_chapter8/',
    concept: 'Synchronous field speed and the role of slip in induction machines',
  },
  power: openStax('2', '15-4-power-in-an-ac-circuit', '§15.4 Power in an AC Circuit', 'Average sinusoidal power, RMS values, and power factor'),
  measurement: openStax('1', '1-6-significant-figures', '§1.6 Significant Figures', 'Accuracy, precision, and discrepancy from a reference'),
  oscillations: openStax('1', '15-1-simple-harmonic-motion', '§15.1 Simple Harmonic Motion', 'The reciprocal relationship between frequency and period'),
  solar: {
    organization: 'National Renewable Energy Laboratory · Aron P. Dobos',
    title: 'PVWatts Version 5 Manual', year: 2014, section: 'DC Power',
    url: 'https://research-hub.nlr.gov/en/publications/pvwatts-version-5-manual/',
    concept: 'Irradiance and PV output. ImmersEE isolates the fixed-temperature proportional relationship.',
  },
  wind: {
    organization: 'US Department of Energy', title: 'Enabling Wind Power Nationwide', year: 2015, section: '3.0 Understanding Wind Energy',
    url: 'https://www.energy.gov/sites/prod/files/2015/05/f22/Enabling%20Wind%20Power%20Nationwide_18MAY2015_FINAL.pdf#page=19',
    concept: 'Cubic speed dependence under fixed conversion conditions',
  },
} satisfies Record<string, EducationalSource>
