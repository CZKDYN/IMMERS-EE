import type { TutorRequest } from '../../src/tutor/contracts.ts'
import { followUpKind, previousSubject } from '../../src/tutor/conversation.ts'
import { slipDefinition } from './explanationEvidence.ts'
import { lessonByTitle, normalizeContext, findEvidence, corpusPassage } from './search.ts'

const intents = [
  ['practice', /\b(?:practice|quiz me|review question|pagsasanay)\b/iu],
  ['comparison', /\b(?:compare|difference|different|versus|vs|pagkakaiba)\b/iu],
  ['simulation', /\b(?:simulation|settings|reading|selected value|graph|trace)\b/iu],
  ['calculation', /\b(?:calculate|compute|solve|kalkulahin)\b/iu],
  ['formula', /\b(?:formula|equation|relationship|pormula)\b/iu],
  ['troubleshooting', /\b(?:troubleshoot|fails?|fault|problem|stopped|malfunction)\b/iu],
  ['cause', /\b(?:why|bakit|happen|affect|increase|decrease|effect|cause)\b/iu],
  ['function', /\b(?:component|purpose|function|part|role|gamit|ginagawa|what does)\b/iu],
  ['principle', /\b(?:principle|how|paano|works?)\b/iu],
  ['definition', /^(?:define|what (?:is|are)|ano ang)\b/iu],
] as const

export const principle = 'Explain the operating principle for this lesson.'
export const partRole = 'What does this component do?'
const overview = /^(?:explain (?:the )?operating principle for this lesson|what is the operating principle of this lesson|how does this work|explain this lesson|what is this lesson about|ano (?:po )?ang (?:prinsipyo|operating principle) (?:ng|sa) (?:araling|lesson na) ito|ipaliwanag (?:ang )?(?:araling|lesson na) ito|explain (?:mo )?(?:ang |yung )?lesson na ito|paano (?:po )?gumagana (?:ito|ang modelong ito)|how does this model work)[?.!]*$/iu
const deictic = /^(?:what does it do|how does that work|paano (?:po )?ito gumagana|how does it work)[?.!]*$/iu
const part = /^(?:ano (?:po )?(?:ang |yung )?(?:gamit|tungkulin|ginagawa|role|function) (?:nito|ng (?:bahaging|component na|part na) ito)|para saan (?:ang )?(?:bahaging|component na|part na) ito|what does this (?:part|component) do|what is the (?:role|function) of this (?:part|component))[?.!]*$/iu
const named = /^(?:how (?:do|does) (?:an? |the )?(.+?) work|paano (?:po )?gumagana (?:ang |yung )?(.+?)|explain (?:the )?(.+?)|ipaliwanag (?:ang )?(.+?))[?.!]*$/iu

function resolveContext(input: TutorRequest, selected: boolean) {
  const q = input.question
  const current = normalizeContext(input.context)
  if (selected && /^explain what i am currently seeing[?.!]*$/iu.test(q)) return { ...input, question: partRole }
  if (part.test(q) || (selected && (deictic.test(q) || /^paano (?:po )?gumagana ito[?.!]*$/iu.test(q)))) {
    return { ...input, question: partRole }
  }
  if (current && (overview.test(q) || deictic.test(q))) return { ...input, question: principle }
  const title = named.exec(q)?.slice(1).find(Boolean)
  // Preserve the active variant for a generic question, never a part from another lesson.
  const example = title?.toLowerCase() === 'transformer' ? 'single-phase-transformer'
    : title?.toLowerCase() === 'induction motor' ? 'induction-motor' : undefined
  const sameFamily = (title?.toLowerCase() === 'transformer' && current?.lesson.id.endsWith('transformer')) ||
    (title?.toLowerCase() === 'induction motor' && current?.lesson.id.endsWith('induction-motor'))
  const lesson = sameFamily ? current?.lesson.id : example ?? (title && lessonByTitle(title))
  if (lesson) return { ...input, question: principle, context: current?.lesson.id === lesson ? input.context : { lesson } }
  const question = q
    .replace(/^(?:ilan|magkano|gaano kalaki|ano) (?:po )?ang (rotor speed|line loss|power loss|current|voltage|period|power|frequency) (?:sa|ng) (?:current |kasalukuyang )?(?:simulation|settings)[?.!]*$/iu, 'What is the $1 at the current settings?')
    .replace(/^ano (?:po )?ang (?:ipinapakita|reading|resulta) (?:ng|sa) (?:kasalukuyang |current )?simulation[?.!]*$/iu, 'What does this simulation show?')
    .replace(/^ano (?:po )?ang (?:pormula|formula) (?:dito|nito|sa (?:araling|lesson na) ito)[?.!]*$/iu, 'What formula is related to this?')
    .replace(/^ano (?:po )?ang (?:mangyayari sa )?period (?:kapag|kung) (?:dinoble|doble|dumoble) ang (?:frequency|dalas)[?.!]*$/iu, 'What happens to the period when frequency doubles?')
    .replace(/^paano (?:maaapektuhan|naaapektuhan) (?:ng (?:mas mataas|pagtaas) (?:na|ng) (?:boltahe|line voltage)) ang (?:line loss|resistive loss|losses)[?.!]*$/iu, 'How does increasing line voltage affect resistive loss?')
    .replace(/^bakit (?:kailangan|importante) (?:ang|ng) slip(?: sa (?:three.phase )?induction motor)?[?.!]*$/iu, 'Why is slip needed in an induction motor?')
    .replace(/^(?:explain mo|ipaliwanag) (?:ang |yung )?slip[?.!]*$/iu, 'What is slip in an induction motor?')
    .replace(/^ano (?:ang )?(?:gamit|role|function|ginagawa) ng commutator(?: sa dc motor)?[?.!]*$/iu, 'What does the commutator do in a DC motor?')
  return { ...input, question }
}

function normalizeQuestion(text: string) {
  return text.replace(/\s+/gu, ' ').trim()
    .replace(/\s+in (?:taglish|english|filipino|tagalog)[?.!]*$/iu, '')
    .replace(/^(?:(?:could|can|would) you (?:please )?(?:tell me |help me understand )|please )/iu, '')
    .replace(/^(?:can|could|would) you (?:please )?(explain|describe|summarize) /iu, '$1 ')
    .replace(/^(?:what about|how about|tell me about|what is|ano (?:po )?ang|paano naman (?:ang|yung)) (?:the |an? )?(.+?)[?.!]*$/iu,
      (original, topic) => lessonByTitle(topic) || /^(?:transformer|induction motor)$/iu.test(topic) ? 'Explain ' + topic : original)
    .replace(/^what (.+) is[?.]?$/iu, 'What is $1?')
    .replace(/^(?:how come|why do|why does) (?:an? |the )?(?:three.phase )?induction motors? (?:need|require) slip[?.]?$/iu, 'Why is slip needed in an induction motor?')
    .replace(/^what is slip in (?:a |an )?motor[?.]?$/iu, 'What is motor slip?')
    .replace(/^what is motor slip[?.]?$/iu, 'What is slip in an induction motor?')
    .replace(/^(?:describe|tell me about|explain) (?:the )?(?:function|role|purpose) of (?:the |a )?(.+?)[?.]?$/iu, 'What does the $1 do?')
    .replace(/^(?:paki-explain|pakipaliwanag|explain mo) (?!pa[?.!]*$)(?:ang |yung )?(.+?)[?.]?$/iu, 'Explain $1')
}

export function interpret(raw: TutorRequest) {
  const turn = followUpKind(raw.question)
  const selected = !!normalizeContext(raw.context)?.component
  const previous = turn && !(selected && turn === 'pronoun') ? previousSubject(raw.history) : undefined
  const followUp = !!previous
  const subject = normalizeQuestion(previous ?? raw.question)
  let input = resolveContext({ ...raw, question: subject }, selected)
  // An explicit concept in the conversation takes priority over a different open lesson.
  if (previous && (turn === 'formula' || turn === 'example' || turn === 'why')) {
    const topic = slipDefinition.test(input.question) ? 'induction-motor'
      : /^(?:what is|ano ang|define|explain) (?:the )?period[?.!]*$/iu.test(input.question) ? 'oscilloscope'
      : /^(?:what is|ano ang|define|explain) resistive loss[?.!]*$/iu.test(input.question) ? 'electrical-transmission'
      : undefined
    if (topic && topic !== input.context?.lesson) input.context = { lesson: topic }
  }
  if (turn === 'example' && !previous && normalizeContext(input.context)) {
    input.question = principle
  }
  if (turn === 'simulation' && raw.context?.state && raw.context.lesson === input.context?.lesson) {
    input = { ...input, question: 'What does this simulation show?' }
  } else if (turn === 'formula') {
    input = { ...input, question: input.context ? 'What formula is related to this?' : 'Explain the formula for ' + subject, style: 'formula' }
  } else if (turn && turn !== 'example' && turn !== 'language' && followUp && raw.style !== 'practice') {
    input = { ...input, style: turn === 'short' ? 'beginner' : 'engineering' }
    if (turn === 'why' && slipDefinition.test(subject)) input.question = 'Why is slip needed in an induction motor?'
  }
  const intent = input.style === 'practice' ? 'practice' : input.style === 'formula' ? 'formula'
    : intents.find(([, pattern]) => pattern.test(input.question))?.[0] ?? 'concept'
  return { input, intent, followUp, turn, previous }
}
export type Interpretation = ReturnType<typeof interpret>

// A small, explicit concept index complements term frequency. Require both the topic and
// its relation. Never promote a lesson just because the student has it open.
const topics: [RegExp, RegExp, string, ...string[]][] = [
  [/\bdistribution transformer\b/iu, /\b(?:housing|enclosure|tank)\b/iu, 'asset:distribution-transformer:housing', 'lesson:distribution-transformers:0'],
  [/\bsubstation\b/iu, /\b(?:busbars?|collection points?)\b/iu, 'lesson:electrical-substations:0', 'term:substation'],
  [/\b(?:generation|transmission)\b/iu, /\b(?:stage|follows|energy path)\b/iu, 'lesson:introduction-to-power-systems:0', 'term:transmission'],
  [/\bpower generation\b/iu, /\b(?:energy|conversion|output)\b/iu, 'lesson:power-generation:0'],
  [/\b(?:selective protection|electrical protection)\b/iu, /\b(?:branch|isolate|isolation)\b/iu, 'lesson:fundamentals-of-electrical-protection:0'],
  [/\b(?:ohmmeter|resistance meter)\b/iu, /\b(?:resistance|measure|source|reading)\b/iu, 'lesson:ohmmeter:0'],
  [/\bslip\b/iu, /\b(?:why|bakit|needed|required|necessary)\b/iu, 'lesson:induction-motor:0', 'term:slip'],
  [/\bslip\b/iu, /^(?:what is|define|ano ang|explain)\b/iu, 'term:slip', 'lesson:induction-motor:0'],
  [/\bcommutator\b/iu, /\b(?:function|role|purpose|do|gamit|does|motor)\b/iu, 'asset:dc-motor:commutator', 'lesson:dc-motor:0'],
  [/\bsingle.phase (?:induction )?motor\b/iu, /\bstart\w*\b/iu, 'lesson:single-phase-induction-motor:0'],
  [/\bsynchronous motor\b/iu, /\b(?:field|rotor|speed)\b/iu, 'lesson:synchronous-motor:0'],
  [/\balternator\b/iu, /\b(?:phase|induce|generate|voltage)\b/iu, 'lesson:alternator:0'],
  [/\b(?:inverter|inverters)\b/iu, /\b(?:dc|ac|alternating|convert\w*)\b/iu, 'lesson:introduction-to-inverters:0'],
  [/\b(?:loss|losses|pagkawala)\b/iu, /\b(?:transmission|sending voltage|line voltage|boltahe)\b/iu, 'formula:line-energy-balance', 'term:resistive-loss'],
  [/\b(?:resistive loss|resistive losses)\b/iu, /\b(?:what|ano|define|explain)\b/iu, 'term:resistive-loss', 'lesson:electrical-transmission:0'],
  [/\b(?:fusible element|fuse)\b/iu, /\b(?:melt\w*|happens|function|fusible|natutunaw)\b/iu, 'term:fusible-element', 'lesson:fuses:0'],
  [/\b(?:breaker|circuit breaker)\b/iu, /\b(?:interrupt\w*|current)\b/iu, 'term:circuit-breaker', 'lesson:circuit-breakers:0'],
  [/\bprotective relay\b/iu, /\b(?:signal|decision|what|ano|function)\b/iu, 'term:protective-relay', 'lesson:protective-relays:0'],
  [/\b(?:period|cycle)\b/iu, /\b(?:frequency|dalas)\b/iu, 'formula:waveform-period', 'term:period'],
  [/\b(?:period|waveform period)\b/iu, /^(?:define|what is|ano ang|explain)\b/iu, 'term:period', 'lab:oscilloscope-waveforms:theory'],
  [/\bprecision\b/iu, /\baccuracy\b/iu, 'term:accuracy', 'term:precision'],
  [/\bwind speed\b|\bbilis ng hangin\b/iu, /\b(?:power|lakas|energy|doubl\w*|dinoble)\b/iu, 'formula:wind-conversion', 'lesson:wind-energy-systems:0'],
  [/\b(?:solar cell|photovoltaic cell)\b/iu, /\b(?:junction|separate|charge)\b/iu, 'lesson:solar-cell-operating-principles:0', 'term:photovoltaic-cell'],
  [/\b(?:transformer|three.phase)\b/iu, /\b(?:magnetic core|laminations?)\b/iu, 'asset:transformer:magnetic_core', 'lesson:three-phase-transformer:0'],
]

export function hybridSearch(query: Interpretation, limit: number, lexicalOnly = false) {
  const { question, context, history } = query.input
  const current = normalizeContext(context)
  const exact = current && question === principle ? corpusPassage('lesson:' + current.lesson.id + ':0')
    : question === partRole ? current?.componentPassage : undefined
  if (exact) return { passages: [exact], strong: true }
  const base = findEvidence(question, context, limit, history?.at(-1))
  if (lexicalOnly || query.intent === 'simulation' || current?.labId || current?.component ||
      /\b(?:selected|this (?:lesson|activity|component|part)|these settings)\b/iu.test(question)) return base
  const match = topics.find(([topic, relation]) => topic.test(question) && relation.test(question))
  if (!match) return base
  const [, , ...ids] = match
  const promoted = ids.flatMap(id => corpusPassage(id) ?? [])
  if (!promoted.length || (current && !promoted.some(p => p.lessons.includes(current.lesson.id)))) return base
  // Keep the lexical confidence barrier for long or unrelated questions.
  if (!base.strong && (question.split(' ').length > 11 || !base.passages.some(p =>
    p.lessons.some(lesson => promoted[0].lessons.includes(lesson))))) return base
  const passages = [...promoted, ...base.passages.filter(p => !ids.includes(p.id))].slice(0, limit)
  return { passages, strong: base.strong || promoted.some(p => base.passages.includes(p)) }
}
