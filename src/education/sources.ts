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

const eia = 'US Energy Information Administration'
const doe = 'US Department of Energy'
const source = (organization: string, title: string, section: string, url: string, concept: string): EducationalSource =>
  ({ organization, title, section, url, concept })
const overcurrent = source('OpenStax', 'College Physics for AP® Courses', '§20.6 Electric Hazards and the Human Body, Figure 20.25',
  'https://openstax.org/books/college-physics-ap-courses/pages/20-6-electric-hazards-and-the-human-body',
  'Conceptual comparison of a fusible strip and a circuit-breaker mechanism')

const additionalSources = {
  synchronous: {
    ...educationalSources.motors,
    section: 'Course Notes 4 · Elementary Synchronous Machine Models',
    url: 'https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/resources/mit6_685f13_chapter4/',
    concept: 'Synchronous machine fields and the relationship between rotor position and electrical behavior',
  },
  grid: source(eia, 'Delivery to Consumers', 'Electricity transmission and distribution', 'https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php', 'Generation, transmission, substations, and distribution'),
  generation: source(eia, 'How Electricity Is Generated', 'Electricity generators', 'https://www.eia.gov/energyexplained/electricity/how-electricity-is-generated.php', 'Prime movers and conversion to electrical energy'),
  insulation: openStax('2', '5-2-conductors-insulators-and-charging-by-induction', '§5.2 Conductors, Insulators, and Charging by Induction', 'Electrical conductors, insulators, and grounding'),
  waveAddition: openStax('1', '16-5-interference-of-waves', '§16.5 Interference of Waves', 'Superposition as background for a synthetic distorted waveform'),
  relay: source('ABB', 'Protection Relays', 'Protection relays overview', 'https://new.abb.com/medium-voltage/digital-substations/protection-relays', 'Protection devices that sense conditions and produce response signals'),
  surge: source('Schneider Electric · Electrical Installation Guide', 'The Surge Protection Device (SPD)', 'Principle of operation', 'https://www.electrical-installation.org/enwiki/The_Surge_Protection_Device_(SPD)', 'Qualitative transient protection and a nonlinear shunt path'),
  coordination: source('Schneider Electric · Electrical Installation Guide', 'Coordination Between Circuit-Breakers', 'Selectivity', 'https://www.electrical-installation.org/enwiki/Coordination_between_circuit-breakers', 'Concept of selectivity in protection coordination'),
  cell: source(doe, 'Solar Photovoltaic Cell Basics', 'How Do Photovoltaic Cells Work?', 'https://www.energy.gov/cmei/systems/solar-photovoltaic-cell-basics', 'Photovoltaic conversion and charge collection'),
  hydro: source(doe, 'How Hydropower Works', 'Hydropower generation', 'https://www.energy.gov/cmei/water/how-hydropower-works', 'Water-to-turbine-to-generator energy conversion'),
  geothermal: source(doe, 'Geothermal Electricity Generation', 'Geothermal power generation', 'https://www.energy.gov/hgeo/geothermal/geothermal-electricity-generation', 'Using Earth’s thermal energy for useful outputs'),
  battery: source(eia, 'Energy Storage for Electricity Generation', 'Battery energy storage', 'https://www.eia.gov/energyexplained/electricity/energy-storage-for-electricity-generation.php', 'Energy storage, discharge, and losses'),
  renewable: source(eia, 'Renewable Energy Explained', 'Renewable energy sources', 'https://www.eia.gov/energyexplained/renewable-sources/', 'Energy sources and their conversion pathways'),
  inverter: source(doe, 'Solar Systems Integration Basics', 'The Electrical Grid', 'https://www.energy.gov/cmei/systems/solar-systems-integration-basics', 'The role of inverters in photovoltaic systems'),
  units: source('National Institute of Standards and Technology', 'SI Units', 'SI base and derived units', 'https://www.nist.gov/pml/owm/metric-si/si-units', 'Quantity and unit conventions'),
  meters: openStax('2', '10-4-electrical-measuring-instruments', '§10.4 Electrical Measuring Instruments', 'Conceptual models for voltage and current sensing'),
  resistance: openStax('2', '9-3-resistivity-and-resistance', '§9.3 Resistivity and Resistance', 'Resistance and its relationship to material and dimensions'),
  uncertainty: {
    ...source('NIST · Barry N. Taylor and Chris E. Kuyatt', 'Guidelines for Evaluating and Expressing the Uncertainty of NIST Measurement Results', 'Appendix D.1 · Terminology',
      'https://www.nist.gov/pml/nist-technical-note-1297', 'Distinguishing error, precision and uncertainty'), year: 1994,
  },
}

const e = educationalSources
const a = additionalSources
export const referencesByLesson: Record<string, EducationalSource[]> = {
  'induction-motor': [e.motors],
  'single-phase-induction-motor': [e.motors],
  'dc-motor': [e.induction],
  'synchronous-motor': [a.synchronous],
  'electrical-generator': [e.induction],
  alternator: [a.synchronous, e.induction],
  'single-phase-transformer': [e.transformers],
  'three-phase-transformer': [e.transformers],
  'introduction-to-power-systems': [a.grid],
  'power-generation': [a.generation],
  'electrical-transmission': [a.grid, e.transformers],
  'electrical-distribution': [a.grid],
  'electrical-substations': [a.grid],
  'transmission-towers-and-insulators': [a.grid, a.insulation],
  'distribution-transformers': [e.transformers],
  'introduction-to-power-quality': [a.waveAddition],
  'fundamentals-of-electrical-protection': [overcurrent, a.relay],
  'circuit-breakers': [overcurrent],
  fuses: [overcurrent],
  'protective-relays': [a.relay],
  'surge-protection-devices': [a.surge],
  'grounding-and-bonding-concepts': [a.insulation],
  'overcurrent-and-fault-concepts': [overcurrent],
  'protection-coordination-fundamentals': [a.coordination],
  'solar-photovoltaic-systems': [a.cell, e.solar],
  'solar-cell-operating-principles': [a.cell],
  'wind-energy-systems': [e.wind],
  'hydroelectric-energy': [a.hydro],
  'geothermal-energy': [a.geothermal],
  'battery-energy-storage-concepts': [a.battery],
  'renewable-energy-conversion': [a.renewable],
  'introduction-to-inverters': [a.inverter],
  'electrical-measurement-fundamentals': [a.units],
  voltmeter: [a.meters, a.units],
  ammeter: [a.meters, a.units],
  ohmmeter: [a.resistance],
  'digital-multimeter': [a.meters],
  oscilloscope: [e.oscillations],
  wattmeter: [e.power],
  'measurement-accuracy-and-uncertainty': [a.uncertainty, e.measurement],
}
