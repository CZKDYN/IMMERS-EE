import type { TutorRequest } from '../../src/tutor/contracts.ts'
import { corpusPassage, type Passage } from './search.ts'

// Reviewed pairings connect a component or concept to its actual module relationship.
// The passages themselves stay in the published index.
const companions: Record<string, readonly string[]> = {
  'asset:three-phase-induction-motor:rotor': ['lesson:induction-motor:0', 'formula:induction-slip'],
  'asset:three-phase-induction-motor:stator': ['lesson:induction-motor:0'],
  'asset:three-phase-induction-motor:section_stator': ['lesson:induction-motor:0'],
  'asset:transformer:magnetic_core': ['lesson:three-phase-transformer:0'],
  'asset:circuit-breaker:fixed_contact': ['lesson:circuit-breakers:0', 'lab:breaker-observation:theory'],
  'asset:circuit-breaker:moving_contact': ['lesson:circuit-breakers:0', 'lab:breaker-observation:theory'],
  'asset:oscilloscope:display': ['lesson:oscilloscope:0', 'lab:oscilloscope-waveforms:theory'],
  'asset:oscilloscope:timebase': ['lesson:oscilloscope:0', 'lab:oscilloscope-waveforms:theory'],
  'asset:solar-photovoltaic-systems:cells': ['lesson:solar-photovoltaic-systems:0', 'lab:solar-conversion:theory'],
  'asset:wind-energy-systems:blades': ['lesson:wind-energy-systems:0', 'lab:wind-conversion:theory'],
  'term:resistive-loss': ['lesson:electrical-transmission:0', 'lab:transmission-loss:theory'],
  'term:fusible-element': ['lesson:fuses:0'],
  'term:protective-relay': ['lesson:protective-relays:0'],
  'term:period': ['lab:oscilloscope-waveforms:theory'],
  'term:photovoltaic-cell': ['lesson:solar-cell-operating-principles:0'],
  'formula:line-energy-balance': ['lab:transmission-loss:theory'],
  'formula:wind-conversion': ['lab:wind-conversion:theory'],
}

// Only a complete definition question can override a general lab or viewer prompt.
// Keep the same evidence boundary for reference answers and restricted synthesis.
export const slipDefinition = /^(?:define|what is|explain|ano (?:po )?ang) (?:motor )?slip(?: (?:in|sa|for) (?:an? )?(?:three[ -]phase )?induction motor)?[.?!]*$/iu

export const accuracyComparison = /^(?:what is the difference between|compare) (?:precision and accuracy|accuracy and precision)(?: in synthetic measurements)?[.?]?$/iu

const explanatory = /^(?:how|why|explain|what happens|what does .* do)\b/iu
const formula = /^(?:what formula (?:is related to this|applies here)|explain the related formula)[?.!]?$/iu
const example = /^(?:give me an example|can you give (?:me )?an example)[?.!]?$/iu

export const asksForFormula = (question: string) => formula.test(question)
export const asksForExample = (question: string) => example.test(question)

export function supplementalPassages(input: TutorRequest, primary: Passage, ranked: Passage[] = []) {
  if (input.style === 'beginner' || input.style === 'practice') return []
  const detailed = input.style === 'engineering'
  if (!detailed && !explanatory.test(input.question)) return []
  const related = companions[primary.id] ?? []
  const supported = related.map(corpusPassage).filter((source): source is Passage => !!source)
  // Expand only with an operation passage in the same module and substantial query vocabulary.
  if (!supported.length && detailed && primary.kind !== 'component') {
    const words = new Set(input.question.toLowerCase().match(/[a-z]{5,}/gu) ?? [])
    for (const word of ['explain', 'operating', 'principle', 'which', 'about', 'current']) words.delete(word)
    const neighbor = ranked.find(source => source.id !== primary.id && source.sourceId !== primary.sourceId &&
      ['formula', 'lab', 'glossary'].includes(source.kind) && source.lessons.some(lesson => primary.lessons.includes(lesson)) &&
      [...words].filter(word => (source.section + ' ' + source.text).toLowerCase().includes(word)).length >= 2)
    if (neighbor) supported.push(neighbor)
  }
  return supported.filter(source => source.text !== primary.text).slice(0, detailed ? 2 : 1)
}
