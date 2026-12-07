import type { TutorAnswer, TutorRequest } from '../../src/tutor/contracts.ts'
import { citations, corpusPassage, normalizeContext, siblingComponents, type Passage } from './search.ts'
import { translation } from './localization.ts'

type Plan = { evidence: Passage[]; label?: string; reading?: string; settings?: string[]; comparison?: boolean; limitation?: string; clarification?: boolean; weak?: boolean }
type Details = Pick<TutorAnswer, 'context' | 'resources' | 'references'>
const material = /\b(?:made (?:from|of)|material|laminat\w*|eddy.currents?)\b/iu
const compare = /\b(?:difference|compare|versus|vs\.?)\b/iu
const simulation = /\b(?:(?:current|selected|displayed|this|these) (?:simulation|graph|trace|slider|reading|settings)|(?:what|why) did (?:the|this) (?:graph|trace|reading) change)\b/iu
const lessonQuestion = /\b(?:this lesson|this activity|operating principle for this lesson)\b/iu
const relatedOnly = new Set(['Learning objectives', 'Conceptual investigation', 'Objective'])
const excerptKey = (text: string) => text.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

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
  if (material.test(question)) {
    // Show a material rationale only when the selected component explicitly describes it.
    const hasLaminationRationale = /laminat/iu.test(part.text) && /eddy.currents?/iu.test(part.text)
    if (!hasLaminationRationale || !/laminat|eddy.currents?/iu.test(question)) {
      return { evidence: [part], clarification: true, limitation: 'The lesson describes what this component does. It has no verified explanation for why this material was chosen, so I will not guess.' }
    }
  }
  return { evidence: [part], label: part.section }
}

export function planReferenceAnswer(input: TutorRequest, retrieved: Passage[], strong: boolean): Plan {
  const current = normalizeContext(input.context)
  const part = current?.componentPassage
  const deictic = componentIntent(input.question)
  if (deictic || (part && material.test(input.question) && /\b(?:it|this|the core)\b/iu.test(input.question))) {
    return part ? componentPlan(part, input.question) : {
      evidence: [], clarification: true, limitation: 'Select a component in the equipment viewer, or name the component and the equipment you mean.',
    }
  }

  if (current?.labId && /\b(?:lab|laboratory|step|hint|reading|assumption)\w*\b/iu.test(input.question)) {
    const theory = corpusPassage('lab:' + current.labId + ':theory')
    if (theory) return { evidence: [theory], reading: current.reading }
  }

  if (current && (lessonQuestion.test(input.question) || simulation.test(input.question))) {
    const operating = corpusPassage('lesson:' + current.lesson.id + ':0')
    if (operating) {
      const theory = current.lesson.reading && corpusPassage('lab:' + current.lesson.reading + ':theory')
      const reading = simulation.test(input.question) ? current.reading : undefined
      return { evidence: [reading && theory ? theory : operating], reading,
        settings: simulation.test(input.question) && !reading ? current.controls : undefined }
    }
  }

  const substantive = retrieved.filter(item => !relatedOnly.has(item.section))
  if (!substantive.length) return {
    evidence: [], limitation: 'This module does not cover that directly, and I will not guess. Ask about the equipment, quantity or concept in this lesson, or open a module that covers the topic.',
  }
  const [first] = substantive
  return { evidence: substantive, label: first.kind === 'component' ? first.section : undefined, weak: !strong }
}

function sentences(text: string) {
  // Preserve punctuation and the exact wording of complete sentences.
  return text.split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}])/u).map(part => part.trim()).filter(Boolean)
}

// Lead with the sentence that answers, then keep the remaining complete sentences as the explanation.
function compose(text: string) {
  const parts = sentences(text)
  if (parts.length < 2) return text.trim()
  return parts[0] + '\n\n' + parts.slice(1).join(' ')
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
  const chosen = plan.evidence.slice(0, plan.comparison ? 2 : 1)
  const inLanguage = chosen.map(passage => translation(passage, input.language))
  const sections = chosen.map((passage, index) => {
    const copy = inLanguage[index] ?? passage.text
    return (plan.comparison ? '• ' + passage.section + ' · ' : '') + compose(copy) + ' [' + (index + 1) + ']'
  })
  const message = sections.join('\n\n')
  return {
    ...details, kind: 'reference', reason, answerLabel: plan.label,
    message: plan.reading ? 'At the selected settings, the idealized model gives ' + plan.reading + '. [1]\n\n' + message
      : plan.settings?.length ? message + '\n\nCurrent settings · ' + plan.settings.join(' · ') : message,
    citations: citations(chosen),
    translationCoverage: input.language === 'en' ? undefined : inLanguage.filter(Boolean).length,
  }
}
