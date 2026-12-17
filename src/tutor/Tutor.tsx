import { memo, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { BookOpen, Calculator, ChevronRight, Copy, History, Plus, Send, Settings2, Sparkles, Trash2 } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { TutorModule } from './LearningTutor'
import type { TutorPrompt, WorkspaceContext } from './lessonContext'
import { detectLanguage, followUpKind, previousSubject } from './conversation'
import { captureContext } from './contextSnapshot'
import { workspaceSuggestions } from './suggestions'
import { CitedExplanation, useCitationPrefix } from './CitedExplanation'
import TutorSources from './TutorSources'
import { useStoredState } from '../storage'
import { formulaCatalog, formatValue, type FormulaId } from '../education/formulaCatalog'
import { formulaForLesson } from '../education/formulaLinks'
import { questionLimit, tutorStyles, type TutorAnswer, type TutorContext, type TutorLanguage, type TutorRequest, type TutorSettings, type TutorStyle } from './contracts'
import type { StudyMode } from './contracts'
import { ResultVisual, StudyTools, SuggestedAction } from './StudyTools'
import './tutor.css'

type HistoryItem = { id: string; question: string; answer: TutorAnswer; snapshot?: TutorContext }
type Conversation = { id: string; items: HistoryItem[] }
type RequestDetails = Pick<TutorRequest, 'question' | 'calculation'>
type SubmittedQuestion = RequestDetails & Pick<TutorRequest, 'context' | 'history' | 'style' | 'language' | 'study' | 'before'>
const sameContext = (first?: TutorContext, second?: TutorContext) => JSON.stringify(first) === JSON.stringify(second)
function relatedHistory(threads: HistoryItem[], snapshot: TutorContext | undefined, question: string) {
  if (!followUpKind(question)) return []
  const questions: string[] = []
  for (const turn of threads.slice().reverse()) {
    if (!sameContext(turn.snapshot, snapshot) || turn.answer.kind === 'safety' ||
        turn.answer.kind === 'insufficient' || turn.answer.kind === 'practice' || turn.question.length > 300) break
    questions.unshift(turn.question)
    if (!followUpKind(turn.question)) break
  }
  const subject = previousSubject(questions)
  const last = questions.at(-1)
  return subject ? last && last !== subject ? [subject, last] : [subject] : []
}

const storageKey = 'immersee.tutor.history.v1'
// The Worker stops inference at 12 seconds; this only catches a stalled connection.
const responseTimeout = 30_000
const inviteMode = (mode: TutorSettings['mode']) => ['beta', 'experimental', 'generative'].includes(mode)
const examples = [
  'Why is slip needed in an induction motor?', 'How does a transformer’s magnetic core guide flux?',
  'How does a circuit breaker interrupt current?', 'How does wind speed affect power?',
]
const headings: Record<TutorAnswer['kind'], string> = {
  reference: 'Answer from this lesson', generated: 'AI-assisted answer', calculation: 'Calculated example',
  practice: 'Formative practice', insufficient: 'Not covered by this module', safety: 'Learning and safety guidance',
}
const reasons: Partial<Record<NonNullable<TutorAnswer['reason']>, string>> = {
  'reference-only': 'AI generation is off in this configuration, so this answer is quoted and summarised from the module’s reviewed text.',
  consent: 'This answer uses the reference library only.',
  unavailable: 'AI assistance is unavailable right now, so this answer uses the module’s reviewed text.',
  quota: 'The AI-assisted allowance for now has been reached — this can be a short cooldown or the daily limit. Lesson-based answers stay available.',
  beta: 'An authorized beta code is required for AI generation.',
  evidence: 'The AI response did not pass the grounding checks, so this answer uses the module’s reviewed text.',
  'weak-match': 'These references are related, but they give limited support for this question.',
  'insufficient-evidence': 'AI synthesis is unavailable for this question. The answer uses the reference library.',
}

function sessionId() {
  const key = 'immersee.tutor.tab'
  const fresh = crypto.randomUUID()
  try {
    const saved = sessionStorage.getItem(key)
    if (saved) return saved
    sessionStorage.setItem(key, fresh)
  } catch { /* Browser storage may be restricted. */ }
  return fresh
}

function Practice({ data }: { data: NonNullable<TutorAnswer['practice']> }) {
  const [attempt, setAttempt] = useState('')
  const [revealed, reveal] = useState(false)
  return <div className="tutor-practice">
    <p><strong>{data.question}</strong></p>
    <details><summary>Show a hint</summary><p>{data.hint}</p></details>
    <label>Your attempt<textarea rows={2} value={attempt} maxLength={600} onChange={event => setAttempt(event.target.value)} /></label>
    <button type="button" className="button secondary" disabled={!attempt.trim() || revealed} onClick={() => reveal(true)}>Reveal reference feedback</button>
    {revealed && <p role="status">{data.explanation}</p>}
  </div>
}

const Answer = memo(function Answer({ data, copy, closeOnNavigate, turnId, selectSources }: {
  data: TutorAnswer; copy: (value: string) => void; closeOnNavigate?: () => void
  turnId: string; selectSources?: (turn: string, index: number) => void
}) {
  const math = data.calculation
  const prefix = useCitationPrefix()
  const hypothetical = data.answerLabel?.startsWith('Illustrative inputs') || /^(Hypothetical one-step|Halimbawa lang kung)/u.test(data.message)
  const reason = data.reason && reasons[data.reason]
  return <article className="tutor-answer" aria-label={headings[data.kind]}>
    <div className="tutor-answer-head">
      <h3>{selectSources && data.kind === 'reference' ? 'Answer' : headings[data.kind]}</h3>
      <button type="button" className="tutor-quiet" onClick={() => copy([data.answerLabel, data.message, math &&
        math.equation + '\n' + math.substitution + ' = ' + formatValue.format(math.result) + ' ' + math.unit,
        ...data.citations.map((citation, index) => '[' + (index + 1) + '] ' + citation.source.title + ' · ' + citation.section + '\n' + citation.excerpt),
      ].filter(Boolean).join('\n\n'))}><Copy size={15} aria-hidden="true" /> Copy response</button>
    </div>
    {data.answerLabel && <p className="tutor-answer-label"><strong>{data.answerLabel}</strong></p>}
    <CitedExplanation message={data.message} citations={data.citations} prefix={prefix}
      onCitation={selectSources && (index => selectSources(turnId, index))} />
    {data.kind === 'generated' && <p className="tutor-note">{data.provenance === 'composition'
      ? 'AI-generated explanation · restricted evaluation. Check each statement against its cited passage.'
      : data.synthesis && data.provenance !== 'selection' ? 'AI-assisted explanation checked against the cited lesson statements.' :
      'AI-assisted source selection. The explanation uses reviewed module text.'}</p>}
    {reason && (!selectSources || data.reason !== 'reference-only') && <p className="tutor-note">{reason}</p>}
    {data.translationCoverage !== undefined && data.translationCoverage < data.citations.length &&
      <p className="tutor-note">Some passages are shown in the source language because a translation is unavailable.</p>}
    {data.study && <ResultVisual data={data.study} />}
    {data.practice && <Practice data={data.practice} />}
    {math && <section className="tutor-math" aria-label={math.title}>
      <p className="tutor-math-origin">{hypothetical ? 'Hypothetical example · ' : ''}Verified calculation</p>
      <h4>{math.title}</h4>
      {math.relationship && <p>{math.relationship}</p>}
      <p className="tutor-equation" role="math" aria-label={math.equation}>{math.equation}</p>
      <p className="tutor-note">Given values{math.output && ' · Find ' + math.output}</p>
      <dl>{math.variables.map(variable => <div key={variable.symbol}>
        <dt>{variable.symbol} · {variable.label}</dt><dd>{formatValue.format(variable.value)} {variable.unit}</dd>
      </div>)}</dl>
      <ol className="tutor-solution" aria-label="Calculation steps">
        {math.previousStep && <li>{math.previousStep}</li>}
        <li><output>{math.substitution} = <strong>{formatValue.format(math.result)} {math.unit}</strong></output></li>
      </ol>
      <details className="tutor-note"><summary>Assumptions and units</summary><p>{math.assumptions}</p></details>
    </section>}
    {data.message.length > 650 && <button type="button" className="tutor-quiet" onClick={event => {
      const start = event.currentTarget.closest('li')
      start?.focus({ preventScroll: true })
      start?.scrollIntoView({ block: 'start' })
    }}>Back to question</button>}
    {selectSources && data.citations.length > 0 && <button type="button" className="tutor-quiet workspace-source-link"
      onClick={() => selectSources(turnId, 0)}><BookOpen size={15} aria-hidden="true" /> Supporting sources ({data.citations.length})</button>}
    {!selectSources && data.citations.length > 0 && <section className="tutor-sources" aria-label="Sources">
      <h4><BookOpen size={16} aria-hidden="true" /> Supporting sources</h4>
      <ol>{data.citations.map((citation, index) => {
        const excerpt = <>
          <p>{citation.excerpt}</p>
          <Link to={citation.source.url} onClick={closeOnNavigate}>{citation.source.title}</Link>
          <small>{citation.source.author} · {citation.source.authorization} · {citation.source.review}
            {citation.source.pdfPageIndex !== undefined && ' · PDF viewer page ' + (citation.source.pdfPageIndex + 1)}
            {citation.source.printedPage && ' · Printed page ' + citation.source.printedPage}</small>
        </>
        return <li key={citation.id}><details id={prefix + (index + 1)} className="tutor-source-card">
          <summary>{citation.section}</summary>{excerpt}</details></li>
      })}</ol>
    </section>}
    {!selectSources && !!data.references?.length && <details className="tutor-reference-links">
      <summary>Publisher references from the lesson</summary>
      <ul>{data.references.map(source => <li key={source.id}>
        <a href={source.url} rel="noreferrer">{source.title}</a> · {source.section} · {source.author}{source.year && ' · ' + source.year}
      </li>)}</ul>
      <p className="tutor-note">These links provide further reading. The search index contains bibliographic metadata for these sources.</p>
    </details>}
    {!!data.resources.length && <section className="tutor-related" aria-label="Related learning resources">
      <h4>Continue learning</h4>
      <ul>{data.resources.map(resource => <li key={resource.url}>
        <Link to={resource.url} onClick={closeOnNavigate}><span><small>{resource.kind}</small>{resource.title}</span><ChevronRight size={16} aria-hidden="true" /></Link>
      </li>)}</ul>
    </section>}
  </article>
})

function FormulaInputs({ id, onChange, disabled }: { id: FormulaId; onChange: (values: number[]) => void; disabled: boolean }) {
  const formula = formulaCatalog[id]
  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onChange(formula.variables.map((_, index) => Number(data.get('variable-' + index))))
  }
  return <form className="tutor-formula-form" onSubmit={calculate}>
    <p className="tutor-equation">{formula.equation}</p>
    {formula.variables.map((variable, index) => <label key={variable.symbol}>
      {variable.label} {variable.unit && '(' + variable.unit + ')'}
      <input type="number" required name={'variable-' + index} min={variable.min} max={variable.max}
        step={variable.unit === 'readings' ? 1 : 'any'} defaultValue={variable.initial} />
    </label>)}
    <button type="submit" className="button secondary" disabled={disabled}><Calculator size={16} aria-hidden="true" /> Calculate example</button>
  </form>
}

type EmbeddedProps = { module: TutorModule; current: WorkspaceContext; readContext: () => WorkspaceContext; prompt?: TutorPrompt; active: boolean; focusRequest: number; closeOnNavigate?: () => void }

export default function Tutor({ embedded }: { embedded?: EmbeddedProps }) {
  const location = useLocation()
  const linked = (embedded ? null : location.state) as (TutorContext & { title?: string }) | null
  const lesson = embedded?.module.lesson ?? (typeof linked?.lesson === 'string' ? linked.lesson : undefined)
  const current = embedded?.current
  const room = embedded ? storageKey + ':module:' + (embedded.module.lab ? 'lab:' + embedded.module.lab : lesson) : storageKey
  const prepared = embedded?.prompt
  const [usedPrompt, setUsedPrompt] = useState<TutorPrompt>()
  const context = captureContext(lesson, embedded?.module.lab, current, linked)
  const [settings, setSettings] = useState<TutorSettings | null>(null)
  const [settingsError, setSettingsError] = useState(false)
  const [settingsAttempt, retrySettings] = useState(0)
  const [saved, save] = useStoredState<Conversation[]>(room, [])
  const conversations = Array.isArray(saved) ? saved : []
  const [active, activate] = useStoredState<string | null>(room + ':active', linked ? null : conversations[0]?.id ?? null)
  const [draft, setDraft] = useState('')
  const [preparedCalculation, setCalculation] = useState<TutorRequest['calculation']>()
  const displayedPrompt = prepared !== usedPrompt ? prepared : undefined
  const question = displayedPrompt?.question ?? draft
  function setQuestion(value: string) {
    setUsedPrompt(prepared)
    setDraft(value)
    setCalculation(undefined)
  }
  const [language, setLanguage] = useState<TutorLanguage | 'auto'>('auto')
  const [storedStyle, rememberStyle] = useStoredState<TutorStyle>('immersee.tutor.response-style', 'academic')
  const [specialStyle, selectSpecialStyle] = useState<'formula' | 'practice'>()
  const style = specialStyle ?? (storedStyle === 'beginner' || storedStyle === 'engineering' ? storedStyle : 'academic')
  function setStyle(value: TutorStyle) {
    if (value === 'formula' || value === 'practice') selectSpecialStyle(value)
    else { selectSpecialStyle(undefined); rememberStyle(value) }
  }
  const [consent, giveConsent] = useState(false)
  const [referenceOnly, setReferenceOnly] = useStoredState<boolean>('immersee.tutor.reference-only', false)
  const hybrid = settings?.mode === 'hybrid'
  const synthesis = hybrid || settings?.mode === 'experimental' || settings?.mode === 'generative'
  const [beta, setBeta] = useState('')
  const [mode, chooseMode] = useState<StudyMode>('Explain')
  const [baseline, pin] = useState<TutorContext>()
  const [historyPreference, sendHistory] = useState<boolean>()
  const historyContext = historyPreference ?? hybrid
  const [formulaId, setFormula] = useState<FormulaId>(() => lesson && Object.hasOwn(formulaForLesson, lesson)
    ? formulaForLesson[lesson] : 'transformer-ratio')
  const [pending, setPending] = useState(false)
  const [problem, setProblem] = useState('')
  const [announcement, announce] = useState('')
  const [last, setLast] = useState<SubmittedQuestion | null>(null)
  const [session] = useState(sessionId)
  const request = useRef<AbortController | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const latestTurn = useRef<HTMLLIElement>(null)
  const cleared = useRef<HTMLDialogElement>(null)
  const threads = conversations.find(thread => thread.id === active)?.items ?? []
  const [workspaceTab, showWorkspaceTab] = useState<{ name: 'chat' | 'sources'; prompt?: TutorPrompt }>({ name: 'chat' })
  const tab = workspaceTab.prompt === prepared ? workspaceTab.name : 'chat'
  const setTab = (name: 'chat' | 'sources') => showWorkspaceTab({ name, prompt: prepared })
  const navigationId = useId()
  const sourcePrefix = useCitationPrefix()
  const [selection, setSelection] = useState<{ turn: string; index: number }>()
  const sourceFocus = useRef(false)
  const toolsArea = useRef<HTMLDivElement>(null)
  const closeTools = () => {
    const menu = toolsArea.current?.querySelector<HTMLDetailsElement>('details.workspace-menu[open]')
    if (menu) menu.open = false
  }
  const scrollArea = useRef<HTMLDivElement>(null)
  const latestId = threads.at(-1)?.id
  const addedTurn = useRef<string>(undefined)
  const appliedFocus = useRef(0)
  const selectedAnswer = threads.find(item => item.id === selection?.turn) ?? threads.at(-1)
  const sourceIndex = selectedAnswer?.id === selection?.turn ? selection?.index ?? 0 : 0
  const selectSources = useCallback((turn: string, index: number) => {
    sourceFocus.current = true
    setSelection({ turn, index })
    showWorkspaceTab({ name: 'sources', prompt: prepared })
  }, [prepared, setSelection, showWorkspaceTab])
  useLayoutEffect(() => {
    if (tab !== 'sources' || !sourceFocus.current) return
    sourceFocus.current = false
    const target = document.getElementById(sourcePrefix + (sourceIndex + 1))
    target?.focus()
  }, [tab, selection, sourceIndex, sourcePrefix])
  const available = settings && settings.mode !== 'disabled'
  const suggestions = embedded ? workspaceSuggestions(current) : linked
    ? [linked.component ? 'What does this component do?' : 'Explain the operating principle for this lesson.'] : examples
  const suggested = suggestions.filter(suggestion => !threads.some(item =>
    item.question.toLowerCase() === suggestion.toLowerCase() && sameContext(item.snapshot, context)))
  const formulaSuggestion = current?.formula && !threads.some(item =>
    item.question === 'Explain this formula using the current values.' && sameContext(item.snapshot, context) &&
    item.answer.calculation?.variables.every((variable, index) => variable.value === current.formula?.calculation.values[index]))
  const recent = threads.at(-1)
  const followUp = !embedded && historyContext && recent && sameContext(recent.snapshot, captureContext(lesson, undefined, undefined, linked)) &&
    ['reference','calculation','generated'].includes(recent.answer.kind) ?
    (recent.answer.calculation ? (recent.answer.answerLabel?.startsWith('Illustrative') || !/\d/u.test(recent.question) ? undefined : 'Can you explain the previous step?')
      : followUpKind(recent.question) ? 'Make it shorter.' : 'Explain more.') : embedded && threads.length > 0 ? [
    current?.equipment && 'How does this component contribute to the operating principle?',
    current?.formula && 'Explain the related formula',
    current?.equipment?.description.includes('eddy-current') && 'Why is this component laminated?',
  ].find(candidate => candidate && !threads.some(item => item.question === candidate && sameContext(item.snapshot, context))) : undefined
  const modeLabel = settingsError || settings?.mode === 'disabled' ? 'Service unavailable'
    : settings?.generation ? hybrid ? (referenceOnly ? 'Reference mode' : 'Hybrid · Automatic') : (inviteMode(settings.mode) ? 'Restricted AI' : 'AI-assisted answers')
    : settings ? (embedded ? 'Reference mode' : 'Lesson-based answers') : undefined

  useEffect(() => {
    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(responseTimeout)])
    void fetch('/api/ai/settings', { signal }).then(async response => {
      if (!response.ok) throw new Error()
      const data = await response.json() as TutorSettings
      if (!['disabled', 'reference', 'local', 'beta', 'public', 'experimental', 'generative', 'hybrid'].includes(data.mode)) throw new Error()
      setSettings(data)
      setSettingsError(false)
    }).catch(() => { if (!controller.signal.aborted) setSettingsError(true) })
    return () => controller.abort()
  }, [settingsAttempt])
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => {
    if (prepared?.question && available) input.current?.focus({ preventScroll: true })
  }, [prepared, available])
  useEffect(() => {
    const focusRequest = embedded?.focusRequest
    if (!embedded?.active || !available || !focusRequest || appliedFocus.current === focusRequest) return
    const frame = requestAnimationFrame(() => {
      appliedFocus.current = focusRequest
      input.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [embedded?.active, embedded?.focusRequest, available])
  useLayoutEffect(() => {
    if (tab !== 'chat' || !latestId || addedTurn.current !== latestId) return
    addedTurn.current = undefined
    // The status region announces the answer; keep focus in the composer while the student is still writing.
    const composer = input.current?.closest('.tutor-composer')
    const writing = composer && document.activeElement instanceof Node && composer.contains(document.activeElement)
    if (!writing) latestTurn.current?.focus({ preventScroll: true })
    // New answers arrive as a whole message: show its beginning instead of its last line.
    const box = scrollArea.current
    const turn = latestTurn.current
    if (!turn) return
    if (!box || box.scrollHeight <= box.clientHeight) { turn.scrollIntoView({ block: 'start' }); return }
    const top = turn.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 12
    const destination = Math.min(box.scrollHeight - box.clientHeight, Math.max(top, 0))
    box.scrollTop = destination
  }, [latestId, tab])
  useLayoutEffect(() => {
    const box = input.current
    if (!box) return
    box.style.height = 'auto'
    box.style.height = Math.min(Math.max(box.scrollHeight + 2, 72), 216) + 'px'
  }, [question])

  function newThread() {
    pin(undefined)
    chooseMode('Explain')
    request.current?.abort()
    request.current = null
    setPending(false)
    activate(null)
    setQuestion('')
    setProblem('')
    setLast(null)
    setTab('chat')
    setSelection(undefined)
    closeTools()
    input.current?.focus()
  }

  function prepare(details: RequestDetails, captureFormula = false, study: StudyMode = mode): SubmittedQuestion {
    const snapshot = embedded?.readContext()
    const payloadContext = captureContext(lesson, embedded?.module.lab, snapshot, linked)
    const currentCalculation = snapshot?.formula?.calculation
    const selectedCalculation = captureFormula && details.calculation && currentCalculation?.id === details.calculation.id
      ? currentCalculation : details.calculation
    const calculation = selectedCalculation && { ...selectedCalculation, values: selectedCalculation.values.slice() }
    const prior = baseline ?? threads.at(-1)?.snapshot
    const comparable = prior && prior.lesson === payloadContext?.lesson && prior.laboratory?.id === payloadContext?.laboratory?.id
    const explorer = payloadContext?.explorer && (study === 'Solve' || !payloadContext.state?.length || /explorer/i.test(details.question))
    const samples = snapshot?.lab?.samples
    const recorded = samples && samples.length>=2 && snapshot?.lab?.step===4
    if (recorded && payloadContext && study==='Compare') payloadContext.state = samples.at(-1)?.slice()
    const priorValues = recorded && study==='Compare' ? samples.at(-2) : comparable ?
      explorer ? prior.explorer?.id === payloadContext?.explorer?.id ? prior.explorer?.values : undefined : prior.state : undefined
    const before = priorValues?.length ? { state: priorValues.slice(), cursorTime: explorer || recorded ? undefined : prior?.cursorTime,
      probe: explorer || recorded ? undefined : prior?.probe } : undefined
    return { ...details, calculation, context: payloadContext, style,
      language: language === 'auto' ? detectLanguage(details.question) : language,
      ...(embedded && study !== 'Explain' && { study }),
      ...(embedded && before && { before }),
      history: historyContext ? relatedHistory(threads, payloadContext, details.question) : undefined }
  }

  async function submit(details: SubmittedQuestion) {
    if (request.current || !available || details.question.trim().length < 3) return
    const controller = new AbortController()
    request.current = controller
    let timedOut = false
    const timer = setTimeout(() => { timedOut = true; controller.abort() }, responseTimeout)
    setPending(true)
    setProblem('')
    setLast(details)
    announce('')
    setTab('chat')
    setSelection(undefined)
    closeTools()
    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json',
          ...(!hybrid && consent && beta ? { 'X-ImmersEE-Beta': beta } : {}) },
        body: JSON.stringify({ ...details, session, consent: hybrid ? (referenceOnly ? false : undefined) : consent } satisfies TutorRequest),
      })
      const data = await response.json()
      if (controller.signal.aborted) return
      if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Your request could not be completed.')
      const id = active ?? crypto.randomUUID()
      const item = { id: crypto.randomUUID(), question: details.question, answer: data as TutorAnswer, snapshot: details.context }
      addedTurn.current = item.id
      save([{ id, items: [...threads.slice(-9), item] }, ...conversations.filter(thread => thread.id !== id).slice(0, 7)])
      activate(id)
      setQuestion('')
      announce(headings[item.answer.kind] + ' received.')
    } catch (error) {
      if (timedOut) setProblem('The tutor took too long to answer. Your question is still in the box — retry when the connection is stable.')
      else if (!controller.signal.aborted) setProblem(error instanceof TypeError ? 'Could not reach the tutor. Check your connection and retry.'
        : error instanceof Error ? error.message : 'The tutor is temporarily unavailable.')
    } finally {
      clearTimeout(timer)
      if (request.current === controller) {
        request.current = null
        setPending(false)
      }
    }
  }

  const copy = useCallback(async (value: string) => {
    try { await navigator.clipboard.writeText(value); announce('Response copied.') }
    catch { announce('Clipboard unavailable. You can select and copy the response text.') }
  }, [announce])

  const conversationsPanel = <div className="tutor-sidebar-section">
          <h2>Conversations</h2>
          <button type="button" className="button secondary" onClick={newThread}><Plus size={16} aria-hidden="true" /> New conversation</button>
          {conversations.length > 0 && <>
            <label>Open recent conversation
              <select value={active ?? ''} disabled={pending} onChange={event => {
                pin(undefined); chooseMode('Explain'); activate(event.target.value || null); setProblem(''); setLast(null); setSelection(undefined); setTab('chat')
              }}>
                <option value="">New conversation</option>
                {conversations.map(thread => <option key={thread.id} value={thread.id}>{thread.items[0]?.question.slice(0, 48)}</option>)}
              </select>
            </label>
            <button type="button" className="tutor-quiet" onClick={() => cleared.current?.showModal()}><Trash2 size={15} aria-hidden="true" /> Clear conversation history</button>
          </>}
          <p className="tutor-note">Conversations are saved in this browser. ImmersEE learning progress stays separate.</p>
        </div>
  const preferences = available && <div className="tutor-sidebar-section">
          <h2>Response preferences</h2>
          <label>Explanation style<select value={style} onChange={event => setStyle(event.target.value as TutorStyle)}>
            {Object.entries(tutorStyles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
          <label>Answer language<select value={language} onChange={event => setLanguage(event.target.value as TutorLanguage | 'auto')}>
            <option value="auto">Match question</option><option value="en">English</option><option value="fil">Filipino</option><option value="taglish">Taglish</option>
          </select></label>
          <p className="tutor-note">Available reviewed translations are shown with their sources.</p>
          <label className="tutor-check"><input type="checkbox" checked={historyContext} onChange={event => sendHistory(event.target.checked)} />
            Include up to two recent questions as context</label>
          {settings?.generation && hybrid && <>
            <label className="tutor-check"><input type="checkbox" checked={referenceOnly}
              onChange={event => setReferenceOnly(event.target.checked)} />Use reference answers only</label>
            <p className="tutor-note">Workers AI can automatically select a cited explanation. Your question and conversation stay out of the AI prompt.</p>
          </>}
          {settings?.generation && !hybrid && <>
            <label className="tutor-check"><input type="checkbox" checked={consent} onChange={event => giveConsent(event.target.checked)} />
              {synthesis ? 'Allow Workers AI to compose an explanation using the topic, style, language and lesson evidence' :
                'Allow Cloudflare Workers AI to process my question and included context'}</label>
            {inviteMode(settings.mode) && <label>Restricted beta code<input type="password" autoComplete="off" maxLength={256}
              value={beta} onChange={event => setBeta(event.target.value)} /></label>}
          </>}
        </div>

  const formulaTools = <details open className="tutor-formula-tools">
    <summary>Calculate an idealized example</summary>
    <label>Formula<select value={formulaId} onChange={event => setFormula(event.target.value as FormulaId)}>
      {Object.entries(formulaCatalog).map(([id, formula]) => <option key={id} value={id}>{formula.title}</option>)}
    </select></label>
    <FormulaInputs key={formulaId} id={formulaId} disabled={pending} onChange={values => void submit(prepare({
      question: 'Calculate ' + formulaCatalog[formulaId].title, calculation: { id: formulaId, values },
    }))} />
  </details>

  return <div className={embedded ? "embedded-chat" : "container tutor-page"}>
    {!embedded && <header className="tutor-header">
      <div className="tutor-title-icon"><Sparkles size={27} aria-hidden="true" /></div>
      <div><h1>ImmersEE AI Tutor</h1><p>Ask in English, Filipino or Taglish. Check each explanation against its sources.</p></div>
      {modeLabel && <span className="tutor-mode">{modeLabel}</span>}
        {available && <button type="button" className="button secondary tutor-jump" onClick={() => input.current?.focus()}>Go to question</button>}
    </header>}
    <div className={embedded ? "embedded-chat-body" : "tutor-layout"}>
      {!embedded && <aside className="tutor-sidebar" aria-label="Tutor settings">{conversationsPanel}{preferences}</aside>}
      <section className={embedded ? 'tutor-workspace embedded-conversation' : 'tutor-workspace'} aria-label="Ask ImmersEE conversation"
        aria-busy={pending}>
        {embedded && <div className="embedded-context">
          <p>{current?.equipment ? <><strong>Selected component</strong> · {current.equipment.label} · {current.equipment.pose}{current.equipment.inspection && (current.equipment.inspection === 'isolated' ? ' · component isolated' : ' · X-ray enclosure')}</>
            : current?.lab ? <><strong>Laboratory step</strong> · {current.lab.label}</>
              : current?.formula?.label ?? (current?.activity?.mode === 'VIS' ? 'Simulation' : 'Lesson context')}</p>
          {(current?.equipment || current?.activity || current?.formula || current?.lab) && <details>
            <summary>Current learning context</summary>
            {current.equipment && <p>{current.equipment.pose} · {current.equipment.description}</p>}
            {current.equipment?.reading && <p>{current.equipment.reading}</p>}
            {current.activity?.controls.map(control => <p key={control}>{control}</p>)}
            {current.lab && <p>{current.lab.reading}</p>}
            {current.formula && <p>{current.formula.label} · {current.formula.reading}</p>}
          </details>}
        </div>}
        {embedded && <div className="workspace-toolbar">
          <div className="workspace-tabs" role="tablist" aria-label="Tutor workspace"
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
              event.preventDefault()
              const next = event.key === 'Home' ? 'chat' : event.key === 'End' ? 'sources' : tab === 'chat' ? 'sources' : 'chat'
              setTab(next)
              document.getElementById(navigationId + next)?.focus()
            }}>
            {(['chat', 'sources'] as const).map(name => <button key={name} type="button"
              id={navigationId + name} aria-controls={navigationId + name + '-panel'}
              role="tab" aria-selected={tab === name} tabIndex={tab === name ? 0 : -1}
              onClick={() => setTab(name)}>{name === 'chat' ? 'Chat' : 'Sources'}</button>)}
          </div>
          <span className="workspace-mode">{modeLabel}</span>
          <div className="workspace-tools" ref={toolsArea} onKeyDown={event => {
            if (event.key !== 'Escape') return
            const menu = event.currentTarget.querySelector<HTMLDetailsElement>('details.workspace-menu[open]')
            if (!menu) return
            event.preventDefault()
            event.stopPropagation()
            menu.open = false
            menu.querySelector('summary')?.focus()
          }}>
            <button type="button" className="tutor-quiet" aria-label="New conversation" title="New conversation" onClick={newThread}><Plus size={16} aria-hidden="true" /></button>
            <details className="workspace-menu" name={navigationId + 'menu'}>
              <summary aria-label="Conversation history" title="Conversation history"><History size={16} aria-hidden="true" /></summary>
              <div className="workspace-popover">{conversationsPanel}</div>
            </details>
            <details className="workspace-menu" name={navigationId + 'menu'}>
              <summary aria-label="Conversation and response settings" title="Settings"><Settings2 size={16} aria-hidden="true" /></summary>
              <div className="workspace-popover">
                {preferences}
                <p className="tutor-note">Use the Tutor for virtual learning. Verify claims against the cited material and keep private information out of questions.</p>
              </div>
            </details>
          </div>
        </div>}
        <div ref={scrollArea} className={embedded ? 'embedded-scroll' : 'tutor-messages'}
          id={embedded ? navigationId + 'chat-panel' : undefined} role={embedded ? 'tabpanel' : undefined}
          aria-labelledby={embedded ? navigationId + 'chat' : undefined} hidden={!!embedded && tab !== 'chat'}>
        {embedded && available && current && <StudyTools lesson={embedded.module.lesson} current={current}
          read={embedded.readContext} close={embedded.closeOnNavigate} pending={pending} mode={mode} setMode={chooseMode}
          hasExplorer={!!lesson && Object.hasOwn(formulaForLesson,lesson)} saved={baseline}
          save={()=>pin(captureContext(lesson,embedded.module.lab,embedded.readContext()))}
          ask={text=>void submit(prepare({question:text},false,mode))} />}
        {available && embedded && style === 'formula' && formulaTools}
        {context && !embedded && <div className="tutor-context"><BookOpen size={18} aria-hidden="true" /><div>
          <strong>Lesson context</strong><p>{linked?.title ?? context.lesson}{context.component && ' · Selected equipment component'}</p>
        </div><Link to={'/learn/' + context.lesson}>Back to lesson</Link></div>}
        {!embedded && <details className="tutor-disclosure"><summary>About Tutor answers and privacy</summary>
          <p>For learning and virtual practice. {settings?.generation
            ? hybrid ? 'ImmersEE uses relevant earlier questions to understand follow-ups. Workers AI can select an explanation from checked lesson material. You can turn either option off in settings.'
              : synthesis ? 'AI can compose cited explanations within the supported lesson material. If a check fails, the Tutor returns to reference answers.' :
              'AI can help select reviewed module passages. ImmersEE displays the approved wording.'
            : 'Answers are composed from the module’s reviewed lesson text.'}
            {' '}Check the cited passages and ask an instructor when you need to verify a claim. Keep names, contact information and private documents out of questions.</p>
        </details>}
        {!settings && !settingsError && <p role="status" className="tutor-empty">Checking tutor availability…</p>}
        {settingsError && <div className="tutor-empty" role="alert"><p>We couldn’t connect to the Tutor. Check your connection and try again.</p>
          <button className="button secondary" type="button" onClick={() => { setSettingsError(false); retrySettings(value => value + 1) }}>Retry connection</button></div>}
        {settings?.mode === 'disabled' && <div className="tutor-empty"><h2>Tutor access is currently off</h2>
          <p>Explore the existing lessons, laboratories and glossary.</p><Link className="button secondary" to="/explore">Explore lessons</Link></div>}
        {!threads.length && available && (suggested.length > 0 || formulaSuggestion) && <div className="tutor-empty">
          <span className="tutor-prompt-label"><BookOpen size={15} aria-hidden="true" /> {embedded ? 'Current activity' : 'Guided questions'}</span>
          <h2>{embedded ? 'Ask about this lesson' : 'What would you like to understand?'}</h2>
          <div className="tutor-suggestions" role="group" aria-label={embedded ? 'Questions about this activity' : 'Suggested questions'}>{suggested.map(suggestion => <button key={suggestion} className="tutor-suggestion" type="button"
            onClick={() => { setQuestion(suggestion); input.current?.focus() }}><span>{suggestion}</span><ChevronRight size={15} aria-hidden="true" /></button>)}
          {embedded && formulaSuggestion && <button type="button" className="tutor-suggestion" onClick={() => {
            setQuestion('Explain this formula using the current values.')
            setCalculation(current.formula?.calculation)
            input.current?.focus()
          }}>Explain the current formula<ChevronRight size={15} aria-hidden="true" /></button>}
          </div>
        </div>}
        {threads.length > 0 && <ol className="tutor-thread" aria-label="Conversation messages">{threads.map((item, index) => <li key={item.id}
          tabIndex={-1} ref={index === threads.length - 1 ? latestTurn : undefined}>
          <p className="tutor-question">{item.question}</p>
          {item.answer.context && <details className="tutor-turn-context" data-component={item.answer.context.componentId}>
            <summary>{[item.answer.context.component ?? item.answer.context.title, item.answer.context.visualization,
              item.answer.context.laboratory].filter(Boolean).join(' · ')}</summary>
            <p>{[item.answer.context.title, ...(item.answer.context.controls ?? []), item.answer.context.reading].filter(Boolean).join(' · ')}</p>
            {item.snapshot?.playback && <p>Playback · {item.snapshot.playback}</p>}
            {item.answer.context.description && <p>{item.answer.context.description}</p>}
          </details>}
          <Answer closeOnNavigate={embedded?.closeOnNavigate} data={item.answer} copy={copy} turnId={item.id}
            selectSources={embedded ? selectSources : undefined} />
          {embedded && current && index===threads.length-1 && item.answer.kind==='reference' &&
            <SuggestedAction lesson={embedded.module.lesson} read={embedded.readContext} current={current}
              close={embedded.closeOnNavigate} question={item.question} snapshot={item.snapshot}/>}
        </li>)}</ol>}
        {followUp && !pending && <button type="button" className="tutor-quiet workspace-follow-up"
          onClick={() => { setQuestion(followUp); input.current?.focus() }}>{followUp}<ChevronRight size={14} aria-hidden="true" /></button>}
        {pending && <div className="tutor-request" role="status"><span>{synthesis && (hybrid ? !referenceOnly : consent) && settings?.generation && !last?.calculation
          ? 'Checking references and preparing your explanation…' : last?.calculation ? 'Checking inputs and units…' : 'Looking up supporting passages…'}</span>
          <button type="button" className="tutor-quiet" onClick={() => { request.current?.abort(); announce('Request canceled.') }}>Cancel</button></div>}
        {problem && <div className="tutor-request" role="alert"><p>{problem}</p>
          {last && <button type="button" className="button secondary" onClick={() => void submit(last)}>Retry question</button>}</div>}
        </div>
        {embedded && <div className="embedded-scroll workspace-source-panel" hidden={tab !== 'sources'}
          id={navigationId + 'sources-panel'} role="tabpanel" aria-labelledby={navigationId + 'sources'}>
          {tab === 'sources' && (selectedAnswer ? <>
            <label className="workspace-answer-choice">Sources for question
              <select value={selectedAnswer.id} onChange={event => setSelection({ turn: event.target.value, index: 0 })}>
                {threads.map(item => <option key={item.id} value={item.id}>{item.question.slice(0, 90)}</option>)}
              </select>
            </label>
            <TutorSources answer={selectedAnswer.answer} prefix={sourcePrefix} selected={sourceIndex} closeOnNavigate={embedded.closeOnNavigate} />
          </> : <p className="tutor-note">Ask a question to see its supporting sources here.</p>)}
        </div>}
        {available && <div className="tutor-composer">
          {!embedded && style === 'formula' && formulaTools}
          <form onSubmit={event => { event.preventDefault(); void submit(prepare({ question: question.trim(), calculation: displayedPrompt?.calculation ?? preparedCalculation }, true)) }}>
            <label htmlFor="tutor-question">Your question</label>
            <textarea id="tutor-question" rows={3} ref={input} maxLength={questionLimit} aria-keyshortcuts="Control+Enter Meta+Enter"
              placeholder="Ask about a concept, component or formula…"
              value={question} onChange={event => setQuestion(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }} />
            <div className="tutor-send"><span className="tutor-note">{question.length}/{questionLimit}</span>
              {!embedded && <small className="tutor-shortcut">Send with <kbd>Ctrl</kbd> or <kbd>⌘</kbd> + <kbd>Enter</kbd></small>}
              <button className="button primary" type="submit" disabled={pending || question.trim().length < 3}><Send size={16} aria-hidden="true" /> {embedded && (displayedPrompt?.calculation || preparedCalculation) ? 'Calculate and explain' : 'Send'}</button></div>
          </form>
        </div>}
        <span className="tutor-sr" role="status">{announcement}</span>
      </section>
    </div>
    <dialog className="tutor-dialog" ref={cleared} aria-labelledby="tutor-clear-heading">
      <h2 id="tutor-clear-heading">Clear conversation history?</h2>
      <p>{embedded ? 'This clears Tutor conversations for this module.' : 'This deletes saved tutor conversations from this browser.'}</p>
      <div><button type="button" className="button secondary" onClick={() => cleared.current?.close()}>Keep history</button>
        <button type="button" className="button primary" onClick={() => {
          save([])
          try { localStorage.removeItem(room) } catch { /* Current session is already cleared. */ }
          cleared.current?.close()
          newThread()
          announce('Conversation history cleared.')
        }}>Clear history</button></div>
    </dialog>
  </div>
}
