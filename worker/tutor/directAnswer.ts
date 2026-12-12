import { inductionSpeeds, lineBalance } from '../../src/courses/learningMath.ts'
import { labReadings } from '../../src/labs/labReadings.ts'
import type { TutorAnswer, TutorRequest } from '../../src/tutor/contracts.ts'
import { citations, corpusPassage, namedComponents, normalizeContext, siblingComponents, type Passage } from './search.ts'
import { translation } from './localization.ts'
import { accuracyComparison, asksForExample, asksForFormula, slipDefinition, supplementalPassages } from './explanationEvidence.ts'

type Plan = { evidence: Passage[]; supplement?: Passage[]; label?: string; reading?: string; settings?: string[]; comparison?: boolean; limitation?: string; clarification?: boolean; weak?: boolean; lead?: { start: number; count: number } }
type Details = Pick<TutorAnswer, 'context' | 'resources' | 'references'>
const material = /\b(?:copper|made (?:from|of)|material|laminat\w*|eddy.currents?)\b/iu
const compare = /\b(?:difference|compare|versus|vs\.?)\b/iu
const simulation = /\b(?:(?:current|selected|displayed|this|these) (?:simulation|graph|trace|slider|reading|settings?)|(?:what|why) did (?:the|this) (?:graph|trace|reading) change)\b/iu
const generalReading = /^(?:what (?:do|does) (?:the |this )?(?:(?:current|selected|displayed) )?(?:simulation(?: settings?)?|settings?|graph|trace|reading) show|explain (?:the )?(?:(?:current|selected|displayed) )?(?:simulation(?: settings?)?|settings?|graph|trace|reading)(?: for this lesson)?)[.?]?$/iu
const quantityQuestion = /^(?:what (?:is|are)|how much(?: is)?|calculate|show me|give me) (?:the )?(.+?)(?: (?:at|for|with|under|using|in|from|given) (?:the )?(?:these|this|current|selected|displayed) (?:settings?|simulation|reading|step|values?))?[.?]?$/iu
const lessonQuestion = /\b(?:this lesson|this activity|operating principle for this lesson)\b/iu
const slipPurpose = /^(?:why\b[^.?]*(?:\bslip\b[^.?]*\b(?:needed|required|necessary|important)\b|\b(?:need|require)\b[^.?]*\b(?:slip|rotor currents?)\b)|bakit\s+mahalaga\s+ang\s+slip\b)/iu
const relatedOnly = new Set(['Learning objectives', 'Conceptual investigation', 'Objective'])
const excerptKey = (text: string) => text.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

type Metric = (typeof labReadings)[string]
const additionalReadings: Record<string, ({ names: RegExp } & Metric)[]> = {
  'transmission-loss': [
    { names: /^(?:normalized )?(?:line )?current(?: flows)?$/iu, metric: 'Line current', unit: 'pu', sample: ([voltage]) => lineBalance(voltage).current },
    { names: /^(?:(?:receiv(?:ed|ing end)|delivered|load) power|power (?:received|delivered)(?: at the receiving end)?)$/iu,
      metric: 'Received power', unit: 'pu', sample: ([voltage]) => lineBalance(voltage).delivered },
  ],
  'induction-motor-speed': [
    { names: /^(?:(?:synchronous|field|stator field) speed)$/iu,
      metric: 'Synchronous field speed', unit: 'rpm', sample: ([frequency, slip]) => inductionSpeeds(frequency, slip).synchronous },
  ],
}
const primaryAliases: Record<string, RegExp> = {
  'transmission-loss': /^(?:resistive (?:power )?loss|(?:line|power) loss|power dissipation)$/iu,
  'transformer-voltage': /^(?:secondary (?:voltage|peak voltage|voltage peak)|peak secondary voltage)$/iu,
  'oscilloscope-waveforms': /^(?:waveform|signal|cycle) period$/iu,
}

function simulationPlan(question: string, current: NonNullable<ReturnType<typeof normalizeContext>>): Plan | undefined {
  const key = current.readingKey
  const primary = key && labReadings[key]
  const requested = excerptKey(quantityQuestion.exec(question)?.[1] ?? '')
  const named = primary && key && requested
    ? (requested === excerptKey(primary.metric) || primaryAliases[key]?.test(requested)
        ? primary : additionalReadings[key]?.find(metric => metric.names.test(requested)))
    : undefined
  const matched = requested && current.metrics.find(metric => excerptKey(metric.label) === requested)
  const lessonSource = corpusPassage('lesson:' + current.lesson.id + ':0')
  if (!named && matched && lessonSource) return { evidence: [lessonSource], reading: matched.label + ' = ' + matched.value }
  if (!named && !simulation.test(question)) return undefined
  const source = corpusPassage('lab:' + key + ':theory') ?? corpusPassage('lesson:' + current.lesson.id + ':0')
  if (!source) return undefined
  if (named) {
    const value = current.values && named.sample(current.values)
    if (value !== undefined && Number.isFinite(value)) {
      return { evidence: [source], reading: [named.metric + ' = ' + Number(value.toFixed(4)), named.unit].filter(Boolean).join(' ') }
    }
    return { evidence: [], limitation: 'Open the activity and provide valid settings before asking for ' + named.metric.toLowerCase() + '.' }
  }
  if (generalReading.test(question)) {
    const readings = current.metrics.filter(metric => metric.emphasis).map(metric => metric.label + ' = ' + metric.value)
    const reading = current.reading ?? (readings.length ? readings.join(' · ') : undefined)
    return { evidence: [source], reading, settings: reading ? undefined : current.controls }
  }
  if (requested) {
    const available = primary && key
      ? [primary.metric, ...(additionalReadings[key] ?? []).map(metric => metric.metric)].join(', ')
      : ''
    return { evidence: [], limitation: 'This activity does not provide a verified reading for that request.' +
      (available ? ' Available readings are ' + available + '.' : '') }
  }
  // A generic explanation can cite the model relationship without guessing what changed.
  return { evidence: [source] }
}

export function componentIntent(question: string) {
  return /\b(?:(?:this|selected|the selected) (?:component|part|piece)|what (?:does|is) it (?:do|for)|its (?:function|role|operating principle)|how does it (?:work|contribute)|why is it (?:made|laminated)|(?:bahaging|component na) ito|(?:function|gamit|ginagawa) nito)\b/iu.test(question)
}

function explicitSibling(part: Passage, question: string) {
  const text = ' ' + excerptKey(question) + ' '
  const group = part.variantOf ?? part.component
  const peers = siblingComponents(part).filter(other => (other.variantOf ?? other.component) !== group)
  const exact = peers.filter(other => text.includes(' ' + excerptKey(other.section) + ' '))
    .sort((a, b) => b.section.length - a.section.length)
  if (exact.length) return exact[0]

  // Use only an unambiguous published base ID when a student names a short part such as “rotor”.
  const byBase = peers.filter(other => !other.variantOf && other.component && other.component.length > 2 &&
    text.includes(' ' + excerptKey(other.component.replaceAll('_', ' ')) + ' '))
  return byBase.length === 1 ? byBase[0] : undefined
}

function componentPlan(part: Passage, question: string): Plan {
  if (compare.test(question)) {
    const other = explicitSibling(part, question)
    if (other) return { evidence: [part, other], comparison: true, label: part.section + ' and ' + other.section }
    return { evidence: [part], clarification: true, limitation: 'Name the other component you want to compare with ' + part.section + '.' }
  }
  if (/\b(?:fails?|failure|breaks?|defective|damaged)\b/iu.test(question)) {
    return { evidence: [part], clarification: true, limitation: part.text + ' [1]\n\nThe model does not establish a failure outcome for this part. Compare its normal role with the lesson principle.' }
  }
  if (material.test(question)) {
    // Show a material rationale only when the selected component explicitly describes it.
    const hasLaminationRationale = /laminat/iu.test(part.text) && /eddy.currents?/iu.test(part.text)
    if (/copper/iu.test(question) || !hasLaminationRationale || !/laminat|eddy.currents?/iu.test(question)) {
      return { evidence: [part], clarification: true, limitation: part.text + ' [1]\n\nThe lesson describes what this component does. It has no verified explanation for why this material was chosen, so I will not guess.' }
    }
    const start = sentences(part.text).findIndex(sentence => /laminat/iu.test(sentence) && /eddy.currents?/iu.test(sentence))
    if (start >= 0) return { evidence: [part], label: part.section, lead: { start, count: 1 } }
  }
  return { evidence: [part], label: part.section }
}

function chooseAnswer(input: TutorRequest, retrieved: Passage[], strong: boolean): Plan {
  const current = normalizeContext(input.context)
  const part = current?.componentPassage
  const deictic = componentIntent(input.question)
  if (deictic || (part && /^(?:why is (?:it|that component) important|what happens if it fails|how does it interact with other components|what is its function|what is it)[?.!]*$/iu.test(input.question)) || (part && material.test(input.question) && /\b(?:it|this|the core)\b/iu.test(input.question))) {
    return part ? componentPlan(part, input.question) : {
      evidence: [], clarification: true, limitation: 'Select a component in the equipment viewer, or name the component and the equipment you mean.',
    }
  }

  if (current) {
    const activity = simulationPlan(input.question, current)
    if (activity) return activity
    const named = namedComponents(current.lesson.id, input.question)
    if (named.length === 1) return componentPlan(named[0], input.question)
    if (named.length === 2 && compare.test(input.question) && named[0].sourceId === named[1].sourceId) {
      return { evidence: named, comparison: true, label: named.map(item => item.section).join(' and ') }
    }
    if (asksForFormula(input.question) || asksForExample(input.question)) {
      const formula = current.lesson.formula && corpusPassage('formula:' + current.lesson.formula)
      if (formula) return { evidence: [formula], label: formula.section }
      return { evidence: [], limitation: 'This lesson has no verified formula example for that question. Try asking about its operating principle.' }
    }
  }

  if (current?.labId && /\b(?:lab|laboratory|step|hint|reading|assumption)\w*\b/iu.test(input.question)) {
    const theory = corpusPassage('lab:' + current.labId + ':theory')
    if (theory) return { evidence: [theory], reading: /\b(?:hint|reading)\b/iu.test(input.question) ? current.reading : undefined }
  }

  if (current && lessonQuestion.test(input.question)) {
    const operating = corpusPassage('lesson:' + current.lesson.id + ':0')
    if (operating) return { evidence: [operating] }
  }

  // The approved comparison needs both definitions, even when lexical ranking
  // finds only one. This does not change the confidence gate for generation.
  if (current?.lesson.id === 'measurement-accuracy-and-uncertainty' && accuracyComparison.test(input.question)) {
    const accuracy = corpusPassage('term:accuracy')
    const precision = corpusPassage('term:precision')
    if (accuracy && precision) return { evidence: [accuracy, precision], comparison: true }
  }

  const substantive = retrieved.filter(item => !relatedOnly.has(item.section))
  if (!substantive.length) return {
    evidence: [], limitation: 'This module does not cover that directly, and I will not guess. Ask about the equipment, quantity or concept in this lesson, or open a module that covers the topic.',
  }
  const induction = current ? current.lesson.id === 'induction-motor' : /\binduction motors?\b/iu.test(input.question)
  if (strong && induction && slipPurpose.test(input.question)) {
    const principle = corpusPassage('lesson:induction-motor:0')
    if (principle && substantive.some(passage => passage.id === principle.id)) {
      return { evidence: [principle], lead: { start: 1, count: 2 } }
    }
  }
  if (strong && induction && slipDefinition.test(input.question)) {
    const definition = corpusPassage('term:slip')
    if (definition) return { evidence: [definition, ...substantive.filter(passage => passage.id !== definition.id)].slice(0, substantive.length) }
  }
  const [first] = substantive
  if (strong && first.id === 'term:circuit-breaker' && /^how\b[^.?]*\binterrupt\w*\b/iu.test(input.question)) {
    return { evidence: [first], lead: { start: 1, count: 1 } }
  }
  return { evidence: substantive, label: first.kind === 'component' ? first.section : undefined, weak: !strong }
}

export function planReferenceAnswer(input: TutorRequest, retrieved: Passage[], strong: boolean): Plan {
  const plan = chooseAnswer(input, retrieved, strong)
  const [primary] = plan.evidence
  if (!primary || plan.comparison || plan.limitation || plan.weak) return plan
  return { ...plan, supplement: supplementalPassages(input, primary, retrieved) }
}

function sentences(text: string) {
  // Preserve punctuation and the exact wording of complete sentences.
  return text.split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}])/u).map(part => part.trim()).filter(Boolean)
}

// Lead with the sentence that answers, then keep the remaining complete sentences as the explanation.
function compose(text: string, lead = { start: 0, count: 1 }) {
  const parts = sentences(text)
  if (parts.length < 2 || lead.start + lead.count > parts.length) return text.trim()
  const answer = parts.slice(lead.start, lead.start + lead.count)
  const explanation = [...parts.slice(lead.start + lead.count), ...parts.slice(0, lead.start)]
  return [answer.join(' '), explanation.join(' ')].filter(Boolean).join('\n\n')
}

export function presentReferenceAnswer(input: TutorRequest, plan: Plan, details: Details, reason?: TutorAnswer['reason']): TutorAnswer {
  if (plan.limitation) return {
    ...details, kind: plan.evidence.length ? 'reference' : 'insufficient', reason,
    message: plan.limitation,
    citations: citations(plan.evidence),
  }
  if (plan.weak) {
    const [closest] = plan.evidence
    return {
      ...details, kind: 'insufficient', reason,
      message: 'This module does not answer that directly, so I will not guess. ' +
        (details.context?.title ? 'It covers ' + details.context.title + '. ' : '') +
        'The closest reviewed passage is “' + closest.section + '”, shown below. Ask about the equipment, quantity or concept in this lesson for a supported answer.',
      citations: citations([closest]),
    }
  }
  const chosen = [...plan.evidence.slice(0, plan.comparison ? 2 : 1), ...(plan.supplement ?? [])]
  const inLanguage = chosen.map(passage => translation(passage, input.language))
  const sections = chosen.map((passage, index) => {
    const copy = inLanguage[index] ?? passage.text
    const content = plan.comparison ? '• ' + passage.section + ' · ' + copy
      : index > 0 ? (index === 1 ? 'Supporting theory · ' : 'Model relationship · ') + copy
        : compose(copy, plan.lead)
    return content + ' [' + (index + 1) + ']'
  })
  const message = sections.join('\n\n')
  const readingLead = input.language === 'fil' ? 'Sa napiling mga halaga, ang resulta ng modelo ay '
    : input.language === 'taglish' ? 'Sa current settings, ang model reading ay '
    : 'At the selected settings, the idealized model gives '
  return {
    ...details, context: plan.reading && details.context ? { ...details.context, reading: plan.reading } : details.context,
    kind: 'reference', reason, answerLabel: plan.label,
    message: plan.reading ? readingLead + plan.reading + '. [1]\n\n' + message
      : plan.settings?.length ? message + '\n\nCurrent settings · ' + plan.settings.join(' · ') : message,
    citations: citations(chosen),
    translationCoverage: input.language === 'en' ? undefined : inLanguage.filter(Boolean).length,
  }
}
