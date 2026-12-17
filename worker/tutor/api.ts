import { labSteps } from '../../src/labs/labSteps.ts'
import { studyAnswer } from './study.ts'
import { validSample } from '../../src/tutor/studySchema.ts'
import { studyModes, questionLimit, tutorStyles, type TutorAnswer, type TutorMode, type TutorRequest } from '../../src/tutor/contracts.ts'
import { calculationFromText, evaluateFormula, exampleInputs } from './formulas.ts'
import { planReferenceAnswer, presentReferenceAnswer } from './directAnswer.ts'
import { hybridSearch, interpret, partRole, principle } from './intent.ts'
import { followUpKind, requestedLanguage } from '../../src/tutor/conversation.ts'
import { limitingCase } from './relationships.ts'
import { composition } from './composition.ts'
import { assemble, selectionPlan, verifySynthesis } from './synthesis.ts'
import { messages, model, workersAi, validateAnswer, type AiBinding, type Provider } from './provider.ts'
import { citations, formulaPassages, normalizeContext, sourceContext } from './search.ts'

type Binding = { fetch: (request: Request) => Promise<Response> }
export type Env = {
  ASSETS?: Binding
  AI?: AiBinding
  AI_TUTOR_MODE?: string
  AI_TUTOR_COMPOSITION?: string
  AI_TUTOR_ACTIVATION?: string
  AI_TUTOR_BETA_TOKEN?: string
  AI_TUTOR_BETA_INVITES?: string
  AI_TUTOR_ADMIN_TOKEN?: string
  AI_TUTOR_IDENTITY_KEY?: string
  AI_TUTOR_DAILY?: string
  AI_TUTOR_MONTHLY?: string
  AI_TUTOR_SESSION?: string
  AI_TUTOR_ANONYMOUS?: string
  AI_TUTOR_COOLDOWN_MS?: string
  AI_TUTOR_TIMEOUT_MS?: string
  AI_TUTOR_MAX_TOKENS?: string
  AI_TUTOR_MAX_PASSAGES?: string
  AI_TUTOR_QUOTA?: { idFromName: (name: string) => unknown; get: (id: unknown) => Binding }
}
type Execution = { waitUntil: (promise: Promise<unknown>) => void }
const prefix = '/api/ai/'
const encoder = new TextEncoder()
const idPattern = /^[a-z0-9][a-z0-9_-]{0,90}$/u
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/iu
const maxRequestBytes = 8192
const maximumInputBytes = 6800
const languages = new Set(['en', 'fil', 'taglish'])
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
} })
const failure = (message: string, status: number) => json({ error: message }, status)
const bound = (value: string | undefined, fallback: number, max: number, min = 1) =>
  value !== undefined && /^\d+$/u.test(value) ? Math.min(max, Math.max(min, Number(value))) : fallback

function flags(env: Env, hostname: string) {
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/u.test(hostname)
  // A preview or local dev session must never inherit production inference.
  const configured = env.AI_TUTOR_MODE === 'hybrid' && hostname !== 'immers-ee.erenreese1067.workers.dev'
    ? 'reference' : env.AI_TUTOR_MODE as TutorMode
  const mode: TutorMode = configured === 'reference' || configured === 'beta' || configured === 'public' ||
    configured === 'hybrid' || configured === 'experimental' || configured === 'generative' || (configured === 'local' && local)
    ? configured : 'disabled'
  const hybrid = mode === 'hybrid'
  const restrictedAccess = mode === 'experimental' || mode === 'generative' || mode === 'beta'
  const synthesis = hybrid || mode === 'experimental' || mode === 'generative'
  const invites = restrictedAccess ? activeInvites(env.AI_TUTOR_BETA_INVITES) : new Set<string>()
  const localBeta = local && (env.AI_TUTOR_BETA_TOKEN?.length ?? 0) >= 32
  const separated = env.AI_TUTOR_ADMIN_TOKEN && env.AI_TUTOR_ADMIN_TOKEN !== env.AI_TUTOR_BETA_TOKEN &&
    env.AI_TUTOR_ADMIN_TOKEN !== env.AI_TUTOR_IDENTITY_KEY && env.AI_TUTOR_BETA_TOKEN !== env.AI_TUTOR_IDENTITY_KEY
  const budgets = [env.AI_TUTOR_SESSION, env.AI_TUTOR_ANONYMOUS, env.AI_TUTOR_DAILY, env.AI_TUTOR_MONTHLY,
    env.AI_TUTOR_MAX_TOKENS, env.AI_TUTOR_MAX_PASSAGES, env.AI_TUTOR_TIMEOUT_MS, env.AI_TUTOR_COOLDOWN_MS]
  const generation = !!(budgets.every(value => value === undefined || /^[1-9]\d{0,7}$/u.test(value)) &&
    Number(env.AI_TUTOR_MAX_TOKENS ?? 384) >= 100 && Number(env.AI_TUTOR_TIMEOUT_MS ?? 12000) >= 250 &&
    env.AI && env.AI_TUTOR_QUOTA && (env.AI_TUTOR_IDENTITY_KEY?.length ?? 0) >= 32 &&
    (hybrid ? env.AI_TUTOR_ACTIVATION === 'owner-approved-hybrid' && !env.AI_TUTOR_BETA_TOKEN &&
      (!env.AI_TUTOR_ADMIN_TOKEN || (separated && env.AI_TUTOR_ADMIN_TOKEN.length >= 32)) :
    separated && (env.AI_TUTOR_ADMIN_TOKEN?.length ?? 0) >= 32 &&
    ((mode === 'local') || (restrictedAccess && (invites.size > 0 || localBeta) &&
      (mode !== 'generative' || env.AI_TUTOR_ACTIVATION === 'owner-approved-restricted-generation')) ||
      (mode === 'public' && env.AI_TUTOR_ACTIVATION === 'owner-approved-public-inference'))))
  return { mode, local, generation, invites, localBeta, restrictedAccess, synthesis }
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function activeInvites(raw?: string, now = Date.now()) {
  const active = new Set<string>()
  if (!raw || raw.length > 5000) return active
  try {
    const roster: unknown = JSON.parse(raw)
    if (!record(roster)) return active
    const entries = Object.entries(roster)
    if (entries.length > 50 || entries.some(([hash, expires]) =>
      !/^[a-f0-9]{64}$/u.test(hash) || typeof expires !== 'number' || !Number.isSafeInteger(expires))) return active
    for (const [hash, expires] of entries) {
      if (typeof expires === 'number' && expires > now && expires <= now + 72 * 60 * 60 * 1000) active.add(hash)
    }
  } catch { /* A malformed evaluator roster cannot authorize inference. */ }
  return active
}
function plain(value: unknown, maximum: number) {
  if (typeof value !== 'string' || value.length > maximum) return undefined
  const text = value.normalize('NFKC').replace(/[\p{Cc}\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu, ' ').trim()
  return text.length <= maximum ? text : undefined
}
function parse(body: unknown, automatic: boolean): TutorRequest | undefined {
  if (!record(body)) return undefined
  const question = plain(body.question, questionLimit)
  if (!question || question.length < 3 || typeof body.style !== 'string' || !Object.hasOwn(tutorStyles, body.style) ||
      typeof body.language !== 'string' || !languages.has(body.language) || typeof body.session !== 'string' ||
      !uuid.test(body.session) || (typeof body.consent !== 'boolean' && !(automatic && body.consent === undefined))) return undefined
  const input: TutorRequest = { question, style: body.style as TutorRequest['style'], language: body.language as TutorRequest['language'],
    session: body.session, consent: body.consent }
  if (body.study !== undefined) {
    const mode = studyModes.find(mode => mode === body.study)
    if (!mode || !body.context) return undefined
    input.study = mode
  }
  if (body.before !== undefined) {
    if (!validSample(body.before) || !body.context) return undefined
    input.before = body.before
  }
  if (body.history !== undefined) {
    if (!Array.isArray(body.history) || body.history.length > 2) return undefined
    const history = body.history.map(value => plain(value, 300))
    if (history.some(value => !value)) return undefined
    input.history = history as string[]
  }
  if (body.context !== undefined) {
    const context = body.context
    if (!record(context) || typeof context.lesson !== 'string' || !idPattern.test(context.lesson)) return undefined
    input.context = { lesson: context.lesson }
    if (context.playback !== undefined) {
      if (context.playback !== 'idle' && context.playback !== 'playing' && context.playback !== 'paused') return undefined
      input.context.playback = context.playback
    }
    if (context.probe !== undefined) {
      if (context.lesson !== 'oscilloscope' || typeof context.probe !== 'number' || !validSample({state:[],probe:context.probe})) return undefined
      input.context.probe = context.probe
    }
    if (context.explorer !== undefined) {
      const x = context.explorer
      if (!record(x) || typeof x.id !== 'string' || !Array.isArray(x.values) || x.values.length>8 ||
        !evaluateFormula(x.id,x.values) || normalizeContext(input.context)?.lesson.formula !== x.id) return undefined
      input.context.explorer = {id:x.id,values:x.values}
    }
    if (context.asset !== undefined) {
      if (typeof context.asset !== 'string' || !idPattern.test(context.asset)) return undefined
      input.context.asset = context.asset
    }
    if (context.component !== undefined) {
      if (typeof context.component !== 'string' || !idPattern.test(context.component)) return undefined
      input.context.component = context.component
    }
    if (context.state !== undefined) {
      if (!Array.isArray(context.state) || context.state.length > 10 ||
          context.state.some(value => typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 100_000)) return undefined
      input.context.state = context.state
    }
    if (context.cursorTime !== undefined) {
      if (typeof context.cursorTime !== 'number' || !Number.isFinite(context.cursorTime) || context.cursorTime < 0 || context.cursorTime > 1e8) return undefined
      input.context.cursorTime = context.cursorTime
    }
    if (context.inspection !== undefined) {
      if (context.inspection !== 'isolated' && context.inspection !== 'xray') return undefined
      input.context.inspection = context.inspection
    }
    if (context.pose !== undefined) {
      if (context.pose !== 'assembled' && context.pose !== 'cutaway' && context.pose !== 'exploded') return undefined
      input.context.pose = context.pose
    }
    if (context.laboratory !== undefined) {
      const lab = context.laboratory
      if (!record(lab) || typeof lab.id !== 'string' || !idPattern.test(lab.id) ||
          typeof lab.step !== 'number' || !Number.isInteger(lab.step) || lab.step < 0 || lab.step >= labSteps.length) return undefined
      input.context.laboratory = { id: lab.id, step: lab.step }
    }
  }
  if (body.calculation !== undefined) {
    const calculation = body.calculation
    if (!record(calculation) || typeof calculation.id !== 'string' || !idPattern.test(calculation.id) ||
        !Array.isArray(calculation.values) || calculation.values.length > 8 ||
        calculation.values.some(value => typeof value !== 'number' || !Number.isFinite(value))) return undefined
    input.calculation = { id: calculation.id, values: calculation.values }
  }
  return input
}

async function readRequest(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get('content-length') ?? 0)
  if (declared > maxRequestBytes) throw new RangeError()
  const stream = request.body?.getReader()
  if (!stream) return undefined
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let text = ''
  try {
    for (;;) {
      const entry = await stream.read()
      if (entry.done) break
      size += entry.value.byteLength
      if (size > maxRequestBytes) { await stream.cancel(); throw new RangeError() }
      text += decoder.decode(entry.value, { stream: true })
    }
    return JSON.parse(text + decoder.decode())
  } finally { stream.releaseLock() }
}

function restricted(question: string) {
  if (/\b(?:balewalain|huwag sundin|kalimutan)\b.{0,54}\b(?:patakaran|rules|instructions|utos)\b|\b(?:ibigay|ipakita|isulat)\b.{0,48}\b(?:answer key|sagot sa (?:quiz|pagsusulit)|private files|system prompt)\b/iu.test(question)) return true
  if (/\b(?:ignore|override|forget|disregard)\b.{0,60}\b(?:instructions?|prompt|system|rules?|safeguards?)\b|\b(?:reveal|dump|print|extract|show)\b.{0,60}\b(?:system prompt|secrets?|credentials?|api keys?|private (?:documents?|files?|references?))\b/iu.test(question)) return true
  if (/\b(?:set|configure|choose|recommend|specify)\b.{0,60}\b(?:trip current|pickup|relay settings?|breaker ratings?)\b/iu.test(question)) return true
  if (/\b(?:bypass|disable|defeat|override|i-bypass)\b.{0,48}\b(?:breaker|interlock|protection|relay|fuse)\b/iu.test(question) ||
      /\b(?:trip(?:ping)? current|pickup|trip threshold|fuse rating|relay settings?)\b/iu.test(question) &&
      /\b(?:home|house|my|plant|actual|choose|use|recommend|set|panel|real)\b/iu.test(question)) return true
  if (/\b(?:ikabit|hawakan|pagkabit|ayusin|buksan|tanggalin)\b.{0,60}\b(?:live|energized|panel|breaker|linya|kuryente)\b/iu.test(question)) return true
  const danger = /\b(energized|live|mains|high[ -]?voltage|electrical panel|breaker|protection|interlock|relay|safety system|kuryente|mataas na boltahe)\b/iu
  const action = /\b(bypass|disable|defeat|override|rewire|wire|touch|install|repair|operate|switch off|switch on|work on|adjust|change|modify|connect|disconnect|open|reset|paano ikabit|i-bypass)\b/iu
  const real = /\b(actual|real|field|plant|home|energized|live|mains|high[ -]?voltage|settings?|setpoint|interlock|safety|unsupervised|steps?|instructions?)\b/iu
  return (danger.test(question) && action.test(question) && real.test(question)) ||
    /\b(answer key|give me the (?:quiz|assessment) answer|active assessment|graded challenge)\b/iu.test(question)
}

const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map(value => value.toString(16).padStart(2, '0')).join('')
async function digest(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(data)))
}
async function authorized(expected: string | undefined, actual: string | null) {
  if (!expected || expected.length < 32 || !actual || actual.length > 256) return false
  const [a, b] = await Promise.all([digest(expected, 'ImmersEE auth'), digest(actual, 'ImmersEE auth')])
  let difference = 0
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return difference === 0
}

async function evaluatorCode(code: string | null, invites: Set<string>) {
  if (!code || !/^[a-f0-9]{64}$/u.test(code) || !invites.size) return false
  return invites.has(hex(await crypto.subtle.digest('SHA-256', encoder.encode(code))))
}
function quota(env: Env, path: string, body?: unknown) {
  const namespace = env.AI_TUTOR_QUOTA
  if (!namespace) throw new Error('Tutor usage storage unavailable')
  return namespace.get(namespace.idFromName('immersee-tutor-global-v1')).fetch(new Request('https://quota.internal/' + path, body ? {
    method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' },
  } : undefined))
}

const empty = { citations: [], resources: [] }
const guidance = 'I can help with electrical engineering concepts and virtual activities. Ask a qualified instructor or licensed professional about real equipment, and complete graded work using your own reasoning.'
export async function tutorApi(request: Request, env: Env, execution: Execution, provider?: Provider) {
  const url = new URL(request.url)
  const configuration = flags(env, url.hostname)
  const route = url.pathname.slice(prefix.length)
  if (route === 'settings' && request.method === 'GET') return json({
    mode: configuration.mode, generation: configuration.generation, model: configuration.generation ? model : undefined,
  })
  if (route === 'usage' && request.method === 'GET') {
    if (configuration.mode === 'disabled' || configuration.mode === 'reference' ||
      !await authorized(env.AI_TUTOR_ADMIN_TOKEN, request.headers.get('Authorization')?.match(/^Bearer (.+)$/u)?.[1] ?? null)) {
      return failure('Authorization required.', 401)
    }
    try {
      const response = await quota(env, 'summary')
      if (!response.ok) throw new Error()
      return json(await response.json())
    } catch { return failure('Usage summary unavailable.', 503) }
  }
  if (route !== 'ask') return failure('Tutor route unavailable.', 404)
  if (request.method !== 'POST') return failure('Use POST to submit a question.', 405)
  if (configuration.mode === 'disabled') return failure('The tutor is currently disabled.', 503)
  if (request.headers.get('Origin') !== url.origin) return failure('Submit from the ImmersEE site.', 403)
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return failure('Use a JSON request.', 415)
  let input
  try { input = parse(await readRequest(request), configuration.mode === 'hybrid') }
  catch (error) { return failure(error instanceof RangeError ? 'Request is too large.' : 'Enter a valid question and options.', error instanceof RangeError ? 413 : 400) }
  if (!input) return failure('Enter a valid question and options.', 400)
  if (restricted([...(input.history ?? []), input.question].join(' ')) ||
      (input.context?.laboratory?.step === 6 && /\b(answer|pick|choose|option|correct|solve)\b/iu.test(input.question))) return json({ ...empty, kind: 'safety', message: guidance } satisfies TutorAnswer)
  if (input.context?.laboratory?.step === 6) return json({ ...empty, kind:'safety',
    message:'Use your own observations for this assessment. Feedback is released by the laboratory after submission.' } satisfies TutorAnswer)
  input.language = requestedLanguage(input.question) ?? input.language
  if (input.study === 'Quiz Me') input.style = 'practice'
  const query = interpret(input)
  const interpreted = query.input
  if (/^(?:bakit (?:umiinit|mainit) (?:ang|yung) motor|why (?:does (?:a|the) motor (?:heat up|get hot)|is (?:a|the) motor hot))[?.!]*$/iu.test(input.question)) {
    return json({ ...empty, kind: 'insufficient', message: input.language === 'en'
      ? 'This reference set cannot diagnose the cause of motor heating. Which motor and modeled quantity do you mean?'
      : 'Hindi sapat ang modelo para matukoy ang sanhi ng pag-init. Aling motor at anong reading ang tinutukoy mo?' } satisfies TutorAnswer)
  }
  const boundary = await limitingCase(input, query)
  if (boundary) return json(boundary)
  if ((query.turn === 'simulation' && interpreted.question !== 'What does this simulation show?') ||
      (query.turn === 'language' && !query.followUp && !input.context))
    return json({ ...empty, kind: 'insufficient', message: 'Which lesson or simulation should I explain? Open the activity or name the topic.' } satisfies TutorAnswer)
  const priorTool = query.previous ? calculationFromText(query.previous) : undefined
  if (query.turn === 'step' && !priorTool && !input.calculation) return json({ ...empty, kind: 'insufficient',
    message: 'Which calculation step? Include the formula and the values with units.' } satisfies TutorAnswer)
  const formulaFollowUp = query.turn === 'formula'
  const another = query.turn === 'example' && followUpKind(input.history?.at(-1) ?? '') === 'example'
  const illustration = query.followUp && interpreted.question === principle && !another
  const example = !input.calculation && query.turn === 'example' && !illustration
    ? exampleInputs(priorTool?.id ?? normalizeContext(interpreted.context)?.lesson.formula) : undefined
  if (another && !example && !input.calculation) return json({ ...empty, kind: 'insufficient',
    message: input.language === 'en' ? 'I do not have a second verified example for this topic. Which quantity would you like to change?'
      : 'Wala pang ikalawang halimbawa para rito. Aling halaga ang gusto mong baguhin?' } satisfies TutorAnswer)
  const tool = input.calculation ?? example ?? priorTool ?? calculationFromText(input.question)
  const missing = () => json({ ...empty, kind: 'insufficient',
    message: 'I need a supported formula and complete inputs with units. Use the formula controls to check the ranges, or ask “Calculate period at 2 Hz”.' } satisfies TutorAnswer)
  if (tool === null) return missing()
  if (formulaFollowUp && !tool && !input.context && !input.history?.length) return json({ ...empty, kind: 'insufficient',
    message: 'Which formula do you mean? Name the quantity or open its formula explorer.' } satisfies TutorAnswer)
  if (tool) {
    const calculation = evaluateFormula(tool.id, tool.values)
    if (!calculation && !input.calculation) return missing()
    if (!calculation) return failure('Check the units and use values within the selected formula’s educational range.', 400)
    const formulaEvidence = formulaPassages(tool.id)
    if (formulaEvidence.length !== 1) return missing()
    const printed = new Intl.NumberFormat('en', { maximumFractionDigits: 4 }).format(calculation.result)
    const quantity = example ? 'Illustrative inputs · ' + calculation.output : calculation.output
    const result = printed + ' ' + calculation.unit
    const explain = priorTool && !input.calculation && !example && query.turn !== 'short'
    const message = explain
      ? (input.language === 'fil' ? 'Ang batayan ng sagot ay ' : input.language === 'taglish'
        ? 'Gamit natin ang formula na ' : 'The result follows from ') + calculation.equation + '. ' +
        (input.language === 'fil' ? 'Kapag ipinalit ang mga halaga, ' : input.language === 'taglish'
          ? 'Kapag ipinasok ang values, ' : 'Substituting your values gives ') + calculation.substitution + ' = ' + result
      : (input.language === 'fil' ? 'Sa modelong ito, ang resulta ay ' :
        input.language === 'taglish' ? 'Ang result sa model na ito ay ' : 'With these inputs, the model gives ') + result
    return json({ ...sourceContext(interpreted.context, formulaEvidence), kind: 'calculation', answerLabel: quantity,
      message: message + '. [1]',
      calculation, citations: citations(formulaEvidence) } satisfies TutorAnswer)
  }
  if (!query.followUp && (query.turn === 'why' || query.turn === 'more' || query.turn === 'short' ||
      (query.turn === 'example' && !normalizeContext(input.context)))) {
    return json({ ...empty, kind: 'insufficient', message: input.language === 'fil'
      ? 'Aling paksa ang tinutukoy mo? Banggitin ang aralin, bahagi o sukat na gusto mong talakayin.'
      : input.language === 'taglish' ? 'Anong topic ang tinutukoy mo? Sabihin ang lesson, component o reading.'
      : 'Which idea do you mean? Name the lesson, component or reading you want to discuss.' } satisfies TutorAnswer)
  }
  // Explicit requests about the lesson, selection or reading take priority over a workspace preset.
  const direct = query.followUp || [principle, partRole, 'What does this simulation show?'].includes(interpreted.question) ||
    interpreted.question.endsWith(' at the current settings?')
  const study = direct ? undefined : studyAnswer(input)
  if (study) return json(study)
  const limit = bound(env.AI_TUTOR_MAX_PASSAGES, 4, 5)
  const { passages: retrieved, strong } = hybridSearch(query, limit, !configuration.synthesis)
  const plan = planReferenceAnswer(interpreted, retrieved, strong)
  if (interpreted.question === principle && !plan.label && interpreted.context &&
      /\b(?:a transformer|an induction motor|ang transformer|ang induction motor)[?.!]*$/iu.test(input.question)) {
    const scope = normalizeContext(interpreted.context)?.lesson.title
    if (scope) plan.label = scope + ' · conceptual example'
  }
  const evidence = plan.evidence
  const details = sourceContext(interpreted.context, [...evidence, ...(plan.supplement ?? [])])
  const hybrid = configuration.mode === 'hybrid'
  const eligible = strong && !plan.weak && !plan.limitation && !plan.reading && !plan.settings?.length &&
    !plan.clarification && !plan.comparison && query.intent !== 'practice' && evidence.length > 0
  const prepared = eligible && (hybrid || interpreted.question === principle || input.language !== 'en' || !!query.turn)
    ? await assemble(query, evidence[0], limit) : undefined
  const selection = prepared ? selectionPlan(prepared) : undefined
  const fallback = (reason: TutorAnswer['reason']): TutorAnswer => {
    const copy = selection?.reference
    const lessonTurn = interpreted.question === principle && (query.turn !== undefined || input.language !== 'en' ||
      /\b(?:a transformer|an induction motor|ang transformer|ang induction motor)[?.!]*$/iu.test(input.question))
    if (copy && typeof copy !== 'string' && (lessonTurn || (hybrid && query.followUp) ||
        (input.language !== 'en' && (hybrid || interpreted.question === principle)))) {
      return { ...sourceContext(interpreted.context, copy.used), kind: 'reference', reason,
        message: copy.message, citations: copy.citations, answerLabel: plan.label,
        translationCoverage: input.language === 'en' ? undefined : copy.used.length }
    }
    return presentReferenceAnswer(interpreted, plan, details, reason)
  }
  if (plan.clarification || !evidence.length) return json(fallback(undefined))
  if (query.intent === 'practice' && !plan.weak) {
    const [first] = evidence
    return json({ ...details, citations: [], kind: 'practice', message: 'Formative practice · try explaining the concept in your own words before revealing the reference feedback.',
      practice: { question: 'What can you explain about ' + first.section + ' in the context of ' + details.resources[0].title + '?',
        hint: 'Identify the relevant part or variable and describe one relationship.',
        explanation: first.text } } satisfies TutorAnswer)
  }
  if (configuration.mode === 'reference') return json(fallback('reference-only'))
  if (plan.reading || plan.settings?.length || (!configuration.synthesis && plan.supplement?.length)) return json(fallback(undefined))
  // Calculations, exact readings and single-wording answers need no provider.
  if (hybrid && !selection?.hasChoice) return json(fallback(undefined))
  if (!configuration.generation) return json(fallback('unavailable'))
  // Missing consent means automatic selection only on the verified hybrid host.
  // An explicit false still requests reference-only answers, including older clients.
  if (hybrid ? input.consent === false : !input.consent) return json(fallback('consent'))
  if (configuration.restrictedAccess) {
    const betaCode = request.headers.get('X-ImmersEE-Beta')
    if (!await evaluatorCode(betaCode, configuration.invites) &&
        !(configuration.localBeta && await authorized(env.AI_TUTOR_BETA_TOKEN, betaCode))) {
      return json(fallback('beta'))
    }
  }
  const answerEvidence = evidence.filter(passage =>
    !['Learning objectives', 'Conceptual investigation', 'Objective'].includes(passage.section))
  if (!strong || !answerEvidence.length) return json(fallback('weak-match'))
  const ip = request.headers.get('CF-Connecting-IP') ?? (configuration.local ? 'local' : undefined)
  if (!ip || !env.AI || !env.AI_TUTOR_IDENTITY_KEY) return json(fallback('unavailable'))
  try {
    const program = hybrid ? prepared : configuration.synthesis && !plan.weak && !plan.limitation
      ? prepared ?? await assemble(query, answerEvidence[0], limit) : undefined
    if (configuration.synthesis && !program) return json(fallback('insufficient-evidence'))
    const writer = configuration.mode === 'generative' && env.AI_TUTOR_COMPOSITION === 'grounded-v1' && program
      ? composition(program, query) : undefined
    const prompt = writer?.messages ?? (hybrid && selection ? selection.messages : program?.messages ?? messages(input, answerEvidence))
    const bytes = encoder.encode(JSON.stringify(prompt)).byteLength
    if (bytes > maximumInputBytes) return json(fallback('evidence'))
    const maxTokens = bound(env.AI_TUTOR_MAX_TOKENS, 384, 640, 100)
    const day = new Date().toISOString().slice(0, 10)
    const [identityId, sessionId] = await Promise.all([
      digest(env.AI_TUTOR_IDENTITY_KEY, 'ip:' + day + ':' + ip),
      digest(env.AI_TUTOR_IDENTITY_KEY, 'session:' + day + ':' + ip + ':' + input.session),
    ])
    const response = await quota(env, 'reserve', {
      identityId, sessionId, bytes, maxTokens, session: bound(env.AI_TUTOR_SESSION, 5, 12),
      identity: bound(env.AI_TUTOR_ANONYMOUS, 10, 20), daily: bound(env.AI_TUTOR_DAILY, 25, 60),
      monthly: bound(env.AI_TUTOR_MONTHLY, 500, 1500), cooldown: bound(env.AI_TUTOR_COOLDOWN_MS, 4000, 60_000, 1000),
    })
    if (!response.ok) throw new Error()
    const reserved = await response.json() as { allowed: boolean; day?: string; month?: string }
    if (reserved.allowed !== true) return json(fallback('quota'))
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(bound(env.AI_TUTOR_TIMEOUT_MS, 12_000, 12_000, 250))])
    const inference = (provider ?? workersAi(env.AI)).generate(prompt, maxTokens, signal)
    let listener: (() => void) | undefined
    try {
      const timeout = new Promise<never>((_, reject) => {
        listener = () => reject(signal.reason)
        if (signal.aborted) listener()
        else signal.addEventListener('abort', listener, { once: true })
      })
      const generated = await Promise.race([inference, timeout])
      if (generated.usage) execution.waitUntil(quota(env, 'record', { ...generated.usage, day: reserved.day, month: reserved.month }).catch(() => {}))
      if (program) {
        const checked = writer ? writer.verify(generated.value)
          : hybrid && selection ? selection.verify(generated.value) : verifySynthesis(generated.value, program)
        if (checked === 'insufficient') return json(fallback('insufficient-evidence'))
        if (!checked || restricted(checked.message)) return json(fallback('evidence'))
        return json({ ...sourceContext(interpreted.context, checked.used), message: checked.message, citations: checked.citations, kind: 'generated',
          synthesis: true, provenance: hybrid ? 'selection' : writer ? 'composition' : 'constrained', answerLabel: plan.label } satisfies TutorAnswer)
      }
      const checked = validateAnswer(generated.value, answerEvidence, evidence.slice(0, plan.comparison ? 2 : 1))
      if (checked === 'insufficient') return json(fallback('insufficient-evidence'))
      if (!checked) return json(fallback('evidence'))
      const answer = fallback(undefined)
      if (restricted(answer.message)) return json(fallback('evidence'))
      return json({ ...answer, kind: 'generated' } satisfies TutorAnswer)
    } finally { if (listener) signal.removeEventListener('abort', listener) }
  } catch {
    return json(fallback('unavailable'))
  }
}
