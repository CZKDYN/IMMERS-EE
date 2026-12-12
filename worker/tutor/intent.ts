import type { TutorRequest } from '../../src/tutor/contracts.ts'
import { followUpRequest } from './explanationEvidence.ts'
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

const repeat = /^(?:why|why is that|how does that happen|can you explain (?:further|more)|explain (?:further|more)|how does this affect the equipment|bakit|bakit po|paki(?:paliwanag| explain) pa|explain mo pa|tell me more(?: about it)?|explain (?:it|that)|paano iyon|paano ito gumagana|how does it work)[?.!]*$/iu
const simplify = /^(?:simplify (?:it|that)|explain (?:it |that )?in simpler terms|paki-?simple|simplify mo|mas simple|can you explain that more simply)[?.!]*$/iu
const previousFormula = /^(?:explain (?:the |that )?previous formula|explain that formula|paliwanag ng nakaraang formula|what formula applies here|what formula is related to this)[?.!]*$/iu

export const principle = 'Explain the operating principle for this lesson.'
export const partRole = 'What does this component do?'
const overview = /^(?:explain (?:the )?operating principle for this lesson|what is the operating principle of this lesson|how does this work|explain this lesson|what is this lesson about|ano (?:po )?ang (?:prinsipyo|operating principle) (?:ng|sa) (?:araling|lesson na) ito|ipaliwanag (?:ang )?(?:araling|lesson na) ito|explain (?:mo )?(?:ang |yung )?lesson na ito|paano (?:po )?gumagana (?:ito|ang modelong ito)|how does this model work)[?.!]*$/iu
const deictic = /^(?:paano (?:po )?ito gumagana|how does it work)[?.!]*$/iu
const part = /^(?:ano (?:po )?(?:ang |yung )?(?:gamit|tungkulin|ginagawa|role|function) (?:nito|ng (?:bahaging|component na|part na) ito)|para saan (?:ang )?(?:bahaging|component na|part na) ito|what does this (?:part|component) do|what is the (?:role|function) of this (?:part|component))[?.!]*$/iu
const named = /^(?:how (?:do|does) (?:an? |the )?(.+?) work|paano (?:po )?gumagana (?:ang |yung )?(.+?)|explain (?:the )?(.+?)|ipaliwanag (?:ang )?(.+?))[?.!]*$/iu

function resolveContext(input: TutorRequest, selected: boolean) {
  const q = input.question
  const current = normalizeContext(input.context)
  if (part.test(q) || (selected && (deictic.test(q) || /^paano (?:po )?gumagana ito[?.!]*$/iu.test(q)))) {
    return { ...input, question: partRole }
  }
  if (current && (overview.test(q) || deictic.test(q))) return { ...input, question: principle }
  const title = named.exec(q)?.slice(1).find(Boolean)
  const lesson = title && lessonByTitle(title)
  if (lesson) return { ...input, question: principle, context: current?.lesson.id === lesson ? input.context : { lesson } }
  const question = q
    .replace(/^(?:ilan|magkano|gaano kalaki|ano) (?:po )?ang (rotor speed|line loss|power loss|current|voltage|period|power|frequency) (?:sa|ng) (?:current |kasalukuyang )?(?:simulation|settings)[?.!]*$/iu, 'What is the $1 at the current settings?')
    .replace(/^ano (?:po )?ang (?:ipinapakita|reading|resulta) (?:ng|sa) (?:kasalukuyang |current )?simulation[?.!]*$/iu, 'What does this simulation show?')
    .replace(/^ano (?:po )?ang (?:pormula|formula) (?:dito|nito|sa (?:araling|lesson na) ito)[?.!]*$/iu, 'What formula is related to this?')
    .replace(/^ano (?:po )?ang (?:mangyayari sa )?period (?:kapag|kung) (?:dinoble|doble|dumoble) ang (?:frequency|dalas)[?.!]*$/iu, 'What happens to the period when frequency doubles?')
    .replace(/^paano (?:maaapektuhan|naaapektuhan) (?:ng (?:mas mataas|pagtaas) (?:na|ng) (?:boltahe|line voltage)) ang (?:line loss|resistive loss|losses)[?.!]*$/iu, 'How does increasing line voltage affect resistive loss?')
    .replace(/^bakit (?:kailangan|importante) ang slip(?: sa (?:three.phase )?induction motor)?[?.!]*$/iu, 'Why is slip needed in an induction motor?')
    .replace(/^ano (?:ang )?(?:gamit|role|function|ginagawa) ng commutator(?: sa dc motor)?[?.!]*$/iu, 'What does the commutator do in a DC motor?')
  return { ...input, question }
}

export function interpret(raw: TutorRequest) {
  const question = raw.question.replace(/\s+/gu, ' ').trim()
    .replace(/^(?:(?:could|can|would) you (?:please )?(?:tell me |help me understand )|please )/iu, '')
    .replace(/^what (.+) is[?.]?$/iu, 'What is $1?')
    .replace(/^(?:how come|why do) (?:three.phase )?induction motors? (?:need|require) slip[?.]?$/iu, 'Why is slip needed in an induction motor?')
    .replace(/^what is slip in (?:a |an )?motor[?.]?$/iu, 'What is motor slip?')
    .replace(/^what is motor slip[?.]?$/iu, 'What is slip in an induction motor?')
    .replace(/^(?:describe|tell me about|explain) (?:the )?(?:function|role|purpose) of (?:the |a )?(.+?)[?.]?$/iu, 'What does the $1 do?')
    .replace(/^(?:paki-explain|pakipaliwanag|explain mo) (?!pa[?.!]*$)(?:ang |yung )?(.+?)[?.]?$/iu, 'Explain $1')
  const previous = raw.history?.slice().reverse().find(q => !repeat.test(q) && !simplify.test(q) && !previousFormula.test(q))
  const followUp = !!previous && (repeat.test(question) || simplify.test(question) || previousFormula.test(question))
  let input = followUpRequest({ ...raw, question })
  const selected = !!normalizeContext(raw.context)?.component
  if (selected && deictic.test(question)) input = { ...raw, question }
  if (previous && followUp && !previousFormula.test(question) &&
      !(selected && deictic.test(question))) {
    input = { ...input, question: previous, style: simplify.test(question) ? 'beginner' : 'engineering' }
  }
  if (previousFormula.test(question)) {
    input = { ...input, question: input.context ? 'What formula is related to this?' : 'Explain the formula for ' + (previous ?? ''), style: 'formula' }
  }
  input = resolveContext(input, selected)
  const intent = input.style === 'practice' ? 'practice' : input.style === 'formula' ? 'formula'
    : intents.find(([, pattern]) => pattern.test(input.question))?.[0] ?? 'concept'
  return { input, intent, followUp }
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

export function hybridSearch(query: Interpretation, limit: number) {
  const { question, context, history } = query.input
  const current = normalizeContext(context)
  const exact = current && question === principle ? corpusPassage('lesson:' + current.lesson.id + ':0')
    : question === partRole ? current?.componentPassage : undefined
  if (exact) return { passages: [exact], strong: true }
  const base = findEvidence(question, context, limit, history?.at(-1))
  if (query.intent === 'simulation' || current?.labId || current?.component ||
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
