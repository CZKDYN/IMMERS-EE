import { within } from '../../src/tutor/studySchema.ts'
import { benchReadings } from '../../src/simulationBench/readings.ts'
import { labReadings } from '../../src/labs/labReadings.ts'
import { labSteps, summaryStep } from '../../src/labs/labSteps.ts'
import indexedCorpus from './corpus.json'
import type { Citation, Resource, Source, TutorContext } from '../../src/tutor/contracts.ts'

export type Passage = {
  id: string; sourceId: string; kind: string; section: string; text: string; lessons: string[]
  category?: string; component?: string; variantOf?: string; aliases?: string
}
type Context = {
  id: string; title: string; category: string; path: string; level: string; componentIds: string[]
  controls: { index: number; label: string; unit: string; min: number; max: number; step: number; choices?: string[] }[]
  labs: Resource[]; calculator: boolean; formula?: string; reading?: string; references?: string[]
}
const { documents, contexts, labControls, passages } = indexedCorpus as {
  documents: Record<string, Source>; contexts: Record<string, Context>; labControls: Record<string, Context['controls']>; passages: Passage[]
}
// Keep a small set of unambiguous equipment names. Never guess which motor or transformer.
const lessonAliases = new Map([
  ['solar panel', 'solar-photovoltaic-systems'], ['oscilloscope waveform', 'oscilloscope'],
  ['circuit breaker', 'circuit-breakers'], ['fuse', 'fuses'], ['piyus', 'fuses'],
  ['protective relay', 'protective-relays'], ['surge protection device', 'surge-protection-devices'],
  ['distribution transformer', 'distribution-transformers'], ['substation', 'electrical-substations'],
  ['inverter', 'introduction-to-inverters'], ['solar cell', 'solar-cell-operating-principles'],
  ['wind turbine', 'wind-energy-systems'], ['battery', 'battery-energy-storage-concepts'],
  ['3 phase induction motor', 'induction-motor'], ['3 phase transformer', 'three-phase-transformer'],
])
const titleKey = (title: string) => title.toLowerCase().replace(/[-‐‑–]/gu, ' ')
export function lessonByTitle(title: string) {
  const key = titleKey(title)
  const alias = lessonAliases.get(key)
  if (alias && Object.hasOwn(contexts, alias)) return alias
  const matches = Object.values(contexts).filter(lesson => titleKey(lesson.title) === key)
  return matches.length === 1 ? matches[0].id : undefined
}

const components = passages.filter(item => item.kind === 'component')
const byComponent = new Map<string, Passage[]>()
const byId = new Map(passages.map(passage => [passage.id, passage]))
for (const item of components) {
  const key = item.component!
  const matches = byComponent.get(key) ?? []
  matches.push(item)
  byComponent.set(key, matches)
}

export const corpusPassage = (id: string) => byId.get(id)
export const componentAsset = (part: Passage) => part.sourceId.slice('asset:'.length)
export const siblingComponents = (part: Passage) => components.filter(item => item.sourceId === part.sourceId)
export function namedComponents(lesson: string, question: string) {
  const normalize = (text: string) => ' ' + text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' '
  const query = normalize(question)
  return components.flatMap(item => {
    if (!item.lessons.includes(lesson)) return []
    const exact = query.indexOf(normalize(item.section))
    const offset = exact < 0 && !item.variantOf && (item.component === 'rotor' || item.component === 'stator')
      ? query.indexOf(' ' + item.component + ' core ') : exact
    return offset < 0 ? [] : [{ item, offset }]
  }).sort((a, b) => a.offset - b.offset).map(({ item }) => item)
}
const stop = new Set('a an and ako ang ano ba bakit can could component explain describe compare difference different do does for from function ginagawa ginagamit how i in is it ito ka kapag kung mahalaga make may mga means na nagbago nagbabago nang ng naman of on one or paano parte part para please role sa saan same so that the their them these they thing this to tungkol use used what when where which who why will with would you change happens between show tell about gawain purpose'.split(' '))
const alternatives: Record<string, string> = {
  kuriyente: 'current', kuryente: 'current', boltahe: 'voltage', boltaheya: 'voltage',
  dalas: 'frequency', ikot: 'rotation', bilis: 'speed', init: 'heat', enerhiya: 'energy',
  hangin: 'wind', araw: 'solar', tubig: 'water', lakas: 'power', pagitan: 'difference',
  sungaw: 'leakage', natutunaw: 'melt', natunaw: 'melt', melts: 'melt', melting: 'melt',
  pangsukat: 'measurement', sukat: 'measurement', windings: 'winding', daloy: 'flow',
  dumoble: 'double', dinoble: 'double', dodoble: 'double', doubling: 'double', doubles: 'double',
  resistor: 'resistance', resistive: 'resistance', insulate: 'insulation',
  currents: 'current', voltages: 'voltage', insulators: 'insulator', contacts: 'contact',
  losses: 'loss', frequencies: 'frequency', measured: 'measurement', measuring: 'measurement',
  measure: 'measurement', rotates: 'rotation', rotating: 'rotation', sensed: 'sense', sensing: 'sense',
}
function terms(text: string) {
  return [...new Set((text.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu) ?? []).flatMap(word => {
    if (word.length < 2 || stop.has(word) || /^\d+$/u.test(word)) return []
    const singular = word.length > 4 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word
    return [alternatives[word] ?? singular]
  }))]
}
const indexed = passages.map(passage => {
  const heading = terms(passage.section + ' ' + (passage.aliases ?? ''))
  const sourceTitle = terms(documents[passage.sourceId].title)
  const subject = new Set(heading)
  const title = new Set(sourceTitle)
  return { passage, subject, title, body: new Set(terms(passage.text)),
    phrases: new Set([heading, sourceTitle].flatMap(words => words.slice(1).map((word, i) => words[i] + ' ' + word))) }
})
const frequency = new Map<string, number>()
for (const entry of indexed) for (const term of new Set([...entry.subject, ...entry.title, ...entry.body])) {
  frequency.set(term, (frequency.get(term) ?? 0) + 1)
}
const weight = (term: string) => Math.log(1 + indexed.length / (4 + (frequency.get(term) ?? 0)))

export function normalizeContext(context?: TutorContext) {
  const lesson = context && Object.hasOwn(contexts, context.lesson) ? contexts[context.lesson] : undefined
  if (!lesson) return undefined
  const labId = context?.laboratory?.id
  const lab = labId && lesson.labs.find(item => item.url === '/laboratory/' + labId)
  const step = context?.laboratory?.step
  // The comparison lab switches between two published equipment lessons.
  const equipmentLesson = lab && labId === 'protective-device-comparison' && step !== undefined && step < summaryStep - 1
    ? (context?.state?.[1] === 1 ? 'circuit-breakers' : context?.state?.[1] === 0 ? 'protective-relays' : lesson.id)
    : lesson.id
  const matches = (byComponent.get(context?.component ?? '') ?? []).filter(part =>
    part.lessons.includes(equipmentLesson) && (!context?.asset || componentAsset(part) === context.asset))
  const componentPassage = matches.length === 1 ? matches[0] : undefined
  const schema = lab && labId && step !== undefined && step < summaryStep - 1 ? labControls[labId]
    : lab ? [] : lesson.controls
  const controls = schema.map(control => {
    const value = context?.state?.[control.index]
    if (value === undefined || !within(control, value)) return null
    if (control.choices) return control.choices[value] ? control.label + ' = ' + control.choices[value] : null
    return [control.label + ' = ' + value, control.unit].filter(Boolean).join(' ')
  }).filter((value): value is string => value !== null)
  const readingKey = lab ? labId : lesson.reading
  const metric = readingKey ? labReadings[readingKey] : undefined
  const values = schema.length && controls.length === schema.length && context?.state?.length === schema.length ? context.state : undefined
  const value = metric && values ? metric.sample(values) : undefined
  const reading = metric && value !== undefined && Number.isFinite(value)
    ? [metric.metric + ' = ' + Number(value.toFixed(4)), metric.unit].filter(Boolean).join(' ') : undefined
  const calculate = Object.hasOwn(benchReadings, lesson.id) ? benchReadings[lesson.id] : undefined
  const metrics = calculate && values && values.length === schema.length && !schema.some(c => c.label === 'Sample count' && !Number.isInteger(values[c.index]))
    ? calculate(values, context?.cursorTime ?? 0) : []
  return { lesson, schema, metrics, component: componentPassage?.component, componentPassage, controls, reading, readingKey, values, labId: lab ? labId : undefined,
    laboratory: lab && step !== undefined ? lab.title + ' · ' + labSteps[step] : undefined }

}

export function findEvidence(question: string, inputContext?: TutorContext, limit = 4, recentQuestion?: string) {
  const context = normalizeContext(inputContext)
  const tokens = terms(question).slice(0, 30)
  const contextualQuestion = /\b(?:(?:this|selected) (?:part|component)|it|ito|nito|its)\b/iu.test(question)
  const lessonQuestion = /\b(?:this lesson|this activity|its principle|its assumptions)\b/iu.test(question)
  const conversational = /\b(?:that|it|this|ito|nito|elaborate|more)\b/iu.test(question)
  const previous = conversational && recentQuestion ? terms(recentQuestion).slice(0, 18) : []
  const shownState = !!context?.controls.length && /\b(?:simulation|slider|setting|stage|trace|selected)\b/iu.test(question)
  const ranked = []
  const queryPhrases = tokens.slice(1).map((word, i) => tokens[i] + ' ' + word)
  for (const { passage, subject, title, body, phrases } of indexed) {
    const inLesson = !!context && passage.lessons.includes(context.lesson.id)
    const selected = passage.id === context?.componentPassage?.id
    if (passage.sourceId.startsWith('asset:bench-') && !inLesson) continue
    let matches = 0
    let directMatches = 0
    let relevance = 0
    for (const term of tokens) {
      const strength = subject.has(term) ? 2.8 : title.has(term) ? 1.8 : body.has(term) ? 1 : 0
      if (strength) {
        relevance += strength * weight(term)
        matches++
        if (subject.has(term) || body.has(term)) directMatches++
      }
    }
    const priorMatches = previous.filter(term => subject.has(term) || title.has(term) || body.has(term)).length
    const labMatch = context?.labId && passage.sourceId === 'lab:' + context.labId &&
      /\b(?:lab|laboratory|experiment|step|hint|reading)\b/iu.test(question)
    const contextMatch = Boolean(labMatch) || (selected && contextualQuestion) || (inLesson && (shownState || lessonQuestion) && passage.kind === 'lesson')
    if (!contextMatch && matches === 0 && priorMatches < 2) continue
    if (!contextMatch && matches === 1 && tokens.length > 2 && relevance < 7 && priorMatches < 2) continue
    if (!contextMatch && relevance < 2.7 && priorMatches < 2) continue
    const score = relevance * (tokens.length ? 0.5 + 0.5 * matches / tokens.length : 1) +
      (inLesson ? (contextMatch && !selected ? 9 : 1.65) : 0) + (selected && contextualQuestion ? 13 : 0) + (labMatch ? 11 : 0) + Math.min(priorMatches * 1.15, 5) +
      Math.min(queryPhrases.filter(phrase => phrases.has(phrase)).length, 2) * 1.25
    ranked.push({ passage, score, directMatches, matches, contextMatch, priorMatches })
  }
  ranked.sort((a, b) => b.score - a.score)
  const primary = ranked[0]
  if (primary && !primary.contextMatch) {
    const neighbors = ranked.slice(1)
    for (const item of neighbors) {
      if (item.directMatches && item.passage.lessons.some(lesson => primary.passage.lessons.includes(lesson))) item.score += .65
    }
    neighbors.sort((a, b) => b.score - a.score)
    ranked.splice(1, neighbors.length, ...neighbors)
  }
  const best = ranked[0]?.score ?? 0
  const selected = []
  const perSource = new Map<string, number>()
  const seen = new Set<string>()
  for (const { passage, score } of ranked) {
    if (score < best * .36 || seen.has(passage.text) || (perSource.get(passage.sourceId) ?? 0) >= 2) continue
    selected.push(passage)
    seen.add(passage.text)
    perSource.set(passage.sourceId, (perSource.get(passage.sourceId) ?? 0) + 1)
    if (selected.length === limit) break
  }
  const selectedIds = new Set(selected.map(passage => passage.id))
  const strong = !!primary && (
    Boolean(primary.contextMatch && tokens.length <= 2) ||
    ranked.some(item => selectedIds.has(item.passage.id) &&
      item.passage.lessons.some(lesson => primary.passage.lessons.includes(lesson)) &&
      item.directMatches >= Math.min(2, tokens.length) && item.matches >= Math.max(1, Math.ceil(tokens.length * .4))) ||
    (primary.priorMatches >= 2 && tokens.length <= 1)
  )
  return { passages: selected, strong }
}

export function retrieve(question: string, inputContext?: TutorContext, limit = 4, recentQuestion?: string): Passage[] {
  return findEvidence(question, inputContext, limit, recentQuestion).passages
}

export function citations(evidence: Passage[]): Citation[] {
  return evidence.map(passage => ({
    id: passage.id, section: passage.section, excerpt: passage.text, source: documents[passage.sourceId],
  }))
}

export function formulaPassages(id: string) {
  if (id === 'field-speed') return passages.filter(p => p.id === 'lesson:synchronous-motor:2')
  if (id === 'motor-slip') return passages.filter(p => p.id === 'term:slip')
  return passages.filter(passage => passage.sourceId === 'formula:' + id)
}

export function sourceContext(inputContext: TutorContext | undefined, evidence: Passage[]) {
  const normalized = normalizeContext(inputContext)
  const selected = normalized?.componentPassage
  const primary = normalized?.lesson ?? contexts[evidence[0]?.lessons[0]]
  const related = [...new Set([primary?.id, ...evidence.flatMap(passage => passage.lessons)])]
    .filter((id): id is string => !!id).map(id => contexts[id]).slice(0, 3)
  const resources: Resource[] = related.map(({ title, path, level }) => ({
    title, url: path, kind: level === '3D lesson' ? '3D equipment lesson' : 'Scientific simulation',
  }))
  for (const item of related) resources.push(...item.labs)
  if (primary?.formula) resources.push({ title: 'Explore the formula', url: primary.path + '#formula-explorer', kind: 'Formula explorer' })
  if (related.some(item => item.calculator)) resources.push({ title: 'EE calculators', url: '/calculators', kind: 'Calculator' })
  for (const passage of evidence.filter(item => item.kind === 'glossary').slice(0, 2)) {
    resources.push({ title: passage.section, url: documents[passage.sourceId].url, kind: 'Glossary' })
  }
  if (!resources.length) resources.push({ title: 'Electrical engineering glossary', url: '/glossary', kind: 'Glossary' })
  return {
    resources: [...new Map(resources.map(resource => [resource.url, resource])).values()].slice(0, 10),
    references: (primary?.references ?? []).slice(0, 3).map(id => documents[id]),
    context: normalized ? {
      title: normalized.lesson.title,
      lesson: normalized.lesson.id,
      asset: selected && componentAsset(selected),
      componentId: selected?.component,
      component: selected?.section,
      description: selected?.text,
      controls: normalized.controls, laboratory: normalized.laboratory, reading: normalized.reading,
      visualization: normalized.lesson.level === '3D lesson' && inputContext?.pose
        ? [inputContext.pose, selected && (inputContext.inspection === 'isolated' ? 'component isolated' :
          inputContext.inspection === 'xray' && inputContext.pose === 'assembled' ? 'X-ray enclosure' : undefined)].filter(Boolean).join(' · ')
        : undefined,
    } : undefined,
  }
}

export const publicationStats = {
  lessons: Object.keys(contexts).length, passages: passages.length, sources: Object.keys(documents).length,
}
