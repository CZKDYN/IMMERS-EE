import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, FlaskConical, Save } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import LearningTutor from '../tutor/LearningTutor'
import AskTutorLink from '../tutor/AskTutorLink'
import { useTutorContext } from '../tutor/lessonContext'
import { activeCategories } from '../catalog'
import { MissingPage } from '../Home'
import { ActivityWorkspace } from '../courses/ActivityWorkspace'
import { availableCurriculum, courses } from '../courses/registry'
import type { Activity } from '../courses/types'
import FormulaPanel from '../education/FormulaPanel'
import { referencesByLesson } from '../education/sources'
import { laboratories, laboratoryPath } from './catalog'
import { additionalAssessments } from './additionalAssessments'
import { formatSetting, labReading, ObservationGraph, ObservationTable, restoreLabDraft } from './LabObservations'
import { lessonPreview } from '../courses/preview'
import { emptyDraft, labReportPath, labSteps, summaryStep, type LabDraft, type LabProgress, type LabRecord } from './labProgress'
import type { LabDefinition } from './types'
import './laboratory.css'

type Props = { records?: LabProgress; saveLab: (id: string, patch: Partial<LabRecord>) => void }
const attemptDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function LabIndex({ records }: Pick<Props, 'records'>) {
  return <div className="container laboratory-shell">
    <header className="lab-heading">
      <span className="eyebrow"><FlaskConical size={16} aria-hidden="true" /> Virtual Laboratory</span>
      <h1>Test a prediction</h1>
      <p>Record synthetic results, explain what changed, and check your understanding with {laboratories.length} guided virtual experiments. Your work is saved in this browser.</p>
    </header>
    {activeCategories.map(category => <section className="lab-index-section" key={category.id}>
      <h2>{category.title}</h2>
      <div className="lab-index-grid">{laboratories.filter(lab => lab.category === category.id).map(lab => {
        const record = records?.[lab.id]
        const topic = availableCurriculum.find(item => item.id === lab.lesson)
        return <Link className="lab-card lab-index-link" to={laboratoryPath(lab.id)} key={lab.id}>
          {topic && <img loading="lazy" decoding="async" width="160" height="108" src={lessonPreview(topic.id, topic.level)} alt="" />}
          <h3>{lab.title}</h3><p>{lab.objective}</p>
          <span>{record?.draft && record.draft.step < summaryStep ? `Resume experiment · Step ${record.draft.step + 1} of ${labSteps.length}` : record?.result ? 'Completed · Review' : 'Open experiment'} <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
      })}</div>
    </section>)}
    <section className="lab-index-section"><h2>More component assessments</h2>
      <div className="lab-index-grid">{availableCurriculum.filter(lesson => Object.hasOwn(additionalAssessments, lesson.id)).map(lesson =>
        <Link className="lab-card lab-index-link" to={'/components/' + lesson.id} key={lesson.id}><h3>{lesson.title}</h3>
          <span>Identify equipment components <ArrowRight size={16} aria-hidden="true" /></span></Link>)}</div>
    </section>
  </div>
}

type GuidedProps = { lab: LabDefinition; activity: Activity; saved?: LabRecord; saveLab: Props['saveLab'] }

function GuidedLab(props: GuidedProps) {
  const { lab } = props
  return <LearningTutor module={{ lesson: lab.lesson, lab: lab.id, title: lab.title,
    category: activeCategories.find(category => category.id === lab.category)?.title }}>
    <GuidedLabBody {...props} />
  </LearningTutor>
}

function GuidedLabBody({ lab, activity, saved, saveLab }: GuidedProps) {
  const [draft, setDraft] = useState(() => restoreLabDraft(saved?.draft, activity))
  const [status, setStatus] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [hint, showHint] = useState(false)
  const [comparison, setComparison] = useState<number>()
  const detail = availableCurriculum.find(item => item.id === lab.lesson)!
  const reference = referencesByLesson[lab.lesson]?.[0]
  const parameter = activity.controls[lab.parameter]
  const practiceStep = draft.step < summaryStep - 1
  const tutorLab = useMemo(() => ({
    kind: 'lab' as const, parameter: lab.parameter, compare: lab.compare, samples: draft.samples,
    task: lab.task, hint: lab.hint, objective: lab.objective, step: draft.step, label: labSteps[draft.step], values: practiceStep ? draft.values : [],
    reading: practiceStep ? lab.metric + ' · ' + labReading(lab, draft.values) : 'Conceptual guidance is available.',
  }), [draft.step, draft.values, draft.samples, lab, practiceStep])
  useTutorContext(tutorLab)
  const distinct = new Set(draft.samples.map(row => row[lab.parameter])).size
  const mayAdvance = [true, Boolean(draft.prediction.trim()), true, distinct >= 2,
    Boolean(draft.analysis.trim()), Boolean(draft.reflection.trim())][draft.step]
  const attempts = saved?.attempts ?? []
  const earlier = comparison === undefined ? undefined : attempts[comparison]
  const graphicalStep = draft.step === 4 || draft.step === summaryStep
  const focusStep = () => requestAnimationFrame(() => document.getElementById('experiment-step')?.focus())

  function change(patch: Partial<LabDraft>) {
    setDraft(previous => ({ ...previous, ...patch }))
    setStatus('')
  }

  function persist(next: LabDraft, message: string, result?: LabRecord['result']) {
    setDraft(next)
    saveLab(lab.id, { draft: next, ...(result ? { result } : {}) })
    setStatus(message)
  }

  function move(step: number) {
    showHint(false)
    persist({ ...draft, step }, '')
    focusStep()
  }

  function reset() {
    persist(emptyDraft(activity.controls.map(control => control.initial)), 'A new attempt is ready.')
    showHint(false)
    setConfirmReset(false)
    setComparison(attempts.length ? attempts.length - 1 : undefined)
    focusStep()
  }

  function complete() {
    if (draft.interpretation === undefined) return
    persist({ ...draft, step: summaryStep }, 'Experiment completed.',
      { score: Number(draft.interpretation === lab.interpretation.answer), total: 1, at: Date.now() })
    focusStep()
  }

  return <div className="container laboratory-shell lab-workspace" data-practical={draft.step === 2 || draft.step === 3}>
    <Link className="text-link" to="/laboratory"><ArrowLeft size={16} aria-hidden="true" /> Virtual Laboratory</Link>
    <header className="lab-heading"><h1>{lab.title}</h1><p>{lab.objective}</p></header>
    <div className="lab-step-strip">
      <div className="step-caption">Step {draft.step + 1} of {labSteps.length} <strong>{labSteps[draft.step]}</strong>
        {draft.step < summaryStep && <span>Next · {labSteps[draft.step + 1]}</span>}
      </div>
      <ol aria-label="Experiment steps">{labSteps.map((step, index) => <li key={step}
        aria-current={index === draft.step ? 'step' : undefined} data-completed={index < draft.step}>
        <span>{index < draft.step ? <Check size={13} aria-hidden="true" /> : index + 1}</span>{step}</li>)}</ol>
      <progress aria-label="Experiment progress" aria-valuetext={`Step ${draft.step + 1} of ${labSteps.length}`} value={draft.step} max={summaryStep} />
    </div>
    <div className="guided-lab-layout">
      <div className="guided-lab-main">
        <section className="lab-card guided-step" aria-labelledby="experiment-step">
          <h2 id="experiment-step" tabIndex={-1}>{labSteps[draft.step]}</h2>
          {draft.step === 0 && <>
            <p>{lab.theory}</p>
            <p>Compare two cases in the virtual experiment. Record the parameter settings and use the readings to explain what changed.</p>
          </>}
          {draft.step === 1 && <>
            <label>{lab.prediction}<textarea value={draft.prediction} maxLength={1500}
              onChange={event => change({ prediction: event.target.value })} rows={3} /></label>
          </>}
          {draft.step === 2 && <p>{lab.task}</p>}
          {draft.step === 3 && <>
            <p>Record at least two trials with different {parameter.label.toLowerCase()} settings. Keep other simulation settings steady when possible.</p>
          </>}
          {draft.step === 4 && <>
            <p>{lab.observation}</p>
            <ObservationGraph lab={lab} samples={draft.samples} previous={earlier?.draft.samples} />
            <ObservationTable lab={lab} activity={activity} samples={draft.samples} />
            <label>Which trial settings and readings show the change?
              <textarea rows={3} value={draft.analysis} maxLength={1500} onChange={event => change({ analysis: event.target.value })} />
            </label>
          </>}
          {draft.step === 5 && <>
            <p>{lab.theory}</p>
            <label>Why did the readings change? Compare them with your prediction and explain one limitation of the model.
              <textarea rows={4} value={draft.reflection} maxLength={1500} onChange={event => change({ reflection: event.target.value })} />
            </label>
          </>}
          {draft.step === 6 && <fieldset className="guided-questions">
            <legend>{lab.interpretation.prompt}</legend>
            {lab.interpretation.options.map((option, i) => <label key={option}>
              <input type="radio" name={lab.id + '-interpretation'} checked={draft.interpretation === i} onChange={() => change({ interpretation: i })} /> {option}
            </label>)}
          </fieldset>}
          {draft.step === summaryStep && <>
            <p><strong>{draft.interpretation === lab.interpretation.answer ? 'Correct interpretation' : 'Review your interpretation'}</strong></p>
            <p>{lab.interpretation.explanation}</p>
            <dl className="lab-reflection"><dt>Prediction</dt><dd>{draft.prediction}</dd>
              {draft.analysis && <><dt>Analysis</dt><dd>{draft.analysis}</dd></>}<dt>Reflection</dt><dd>{draft.reflection}</dd></dl>
            <div className="lab-actions">
              <Link className="button primary" to={labReportPath(lab.id)}>Open laboratory report</Link>
              <button className="button secondary" type="button" onClick={reset}>Repeat experiment</button>
              <Link className="button secondary" to={laboratoryPath(lab.id) + '/assessment'}>Component assessment <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </>}
          {draft.step < summaryStep && <div className="lab-actions">
            {draft.step > 0 && <button className="button secondary" type="button" onClick={() => move(draft.step - 1)}>Previous step</button>}
            {draft.step < summaryStep - 1
              ? <button className="button primary" type="button" disabled={!mayAdvance} onClick={() => move(draft.step + 1)}>Next step <ArrowRight size={16} aria-hidden="true" /></button>
              : <button className="button primary" type="button" disabled={draft.interpretation === undefined} onClick={complete}>Complete experiment</button>}
            <button className="button secondary" type="button" aria-expanded={hint} aria-controls="experiment-hint" onClick={() => showHint(!hint)}>{hint ? 'Hide hint' : 'Show hint'}</button>
          </div>}
          <p id="experiment-hint" hidden={!hint || draft.step === summaryStep} className="lab-hint">{lab.hint}</p>
          <AskTutorLink topic="laboratory" />
          {draft.step !== 3 && <p className="lab-inline-status" role="status">{status}</p>}
        </section>
        {(draft.step === 0 || graphicalStep) && <FormulaPanel lesson={lab.lesson} />}
        {(draft.step === 2 || draft.step === 3) && <ActivityWorkspace activity={activity} values={draft.values}
          onValues={next => {
            setDraft(previous => ({ ...previous, values: typeof next === 'function' ? next(previous.values) : next }))
            setStatus('')
          }}
          sampling={draft.step === 3 && <section className="lab-card lab-sampling" aria-label="Collect synthetic data">
            <div className="sample-heading"><strong>Synthetic readings</strong><span>{draft.samples.length} of 6 samples</span></div>
            <div className="lab-trial-presets">{lab.compare.map((value, index) => <button key={value} className="button secondary" type="button"
              onClick={() => change({ values: draft.values.map((prior, i) => i === lab.parameter ? value : prior) })}>
              {index === 0 ? 'Trial A' : 'Trial B'} · {formatSetting(parameter, value)}</button>)}</div>
            <div className="sample-display"><p>{parameter.label} <strong>{formatSetting(parameter, draft.values[lab.parameter])}</strong></p>
              <p>{lab.metric} <strong>{labReading(lab, draft.values)}</strong></p></div>
            <button type="button" className="button primary" disabled={draft.samples.length >= 6}
              onClick={() => persist({ ...draft, samples: [...draft.samples, draft.values.slice()] }, 'Sample recorded.')}>Record sample</button>
            <p className="lab-inline-status" role="status">{status}</p>
            {draft.samples.length > 0 && <div className="lab-samples-inline">
              <ObservationTable lab={lab} activity={activity} samples={draft.samples} />
              <button type="button" className="button secondary"
                onClick={() => persist({ ...draft, samples: draft.samples.slice(0, -1) }, 'Last sample removed.')}>Remove last sample</button>
            </div>}
          </section>} />}
        {(draft.step === summaryStep || earlier) && <section className="lab-card">
          <h2>{earlier ? 'Compare attempts' : 'Recorded results'}</h2>
          {draft.step !== 4 && <ObservationGraph lab={lab} samples={draft.samples} previous={earlier?.draft.samples} />}
          {draft.step !== 4 && draft.samples.length > 0 && <ObservationTable lab={lab} activity={activity} samples={draft.samples} />}
          {earlier && <ObservationTable lab={lab} activity={activity} samples={earlier.draft.samples} caption="Earlier attempt · synthetic readings" />}
        </section>}
      </div>
      <aside className="lab-guidance" aria-label="Experiment guide">
        {attempts.length > 0 && <section className="lab-card"><h2>Completed attempts</h2>
          <label className="lab-select">Compare with an attempt
            <select value={comparison ?? ''} onChange={event => setComparison(event.target.value === '' ? undefined : Number(event.target.value))}>
              <option value="">Choose an attempt</option>
              {attempts.map((attempt, index) => <option key={attempt.result.at + '-' + index} value={index}>
                Attempt {index + 1} · {attemptDate.format(attempt.result.at)}
              </option>)}
            </select>
          </label>
          {earlier && <>
            <p>Compare each trial’s settings before drawing a conclusion.</p>
            <Link className="text-link" to={labReportPath(lab.id, earlier.result.at)}>Open this attempt’s report <ArrowRight size={15} aria-hidden="true" /></Link>
          </>}
        </section>}
        <section className="lab-card"><h2>Study notes</h2><p>{lab.theory}</p>
          <Link className="text-link" to={detail.path}>Related lesson <ArrowRight size={15} aria-hidden="true" /></Link>
          <Link className="text-link" to={laboratoryPath(lab.id) + '/assessment'}>Component assessment <ArrowRight size={15} aria-hidden="true" /></Link>
          {reference && <a className="text-link" href={reference.url}>{reference.title} · {reference.section}</a>}
        </section>
        <section className="lab-card"><h2>Save your work</h2><p>Your experiment is saved in this browser.</p>
          <div className="lab-actions">
            <button className="button secondary" type="button" onClick={() => persist(draft, 'Progress saved in this browser.')}>
              <Save size={16} aria-hidden="true" /> Save progress
            </button>
            <button className="button secondary" type="button" onClick={() => setConfirmReset(!confirmReset)}>{confirmReset ? 'Keep current attempt' : 'Reset experiment'}</button>
            {confirmReset && <button className="button secondary" type="button" onClick={reset}>Discard current attempt</button>}
          </div>
        </section>
      </aside>
    </div>
  </div>
}

export default function Laboratory({ records, saveLab }: Props) {
  const { id } = useParams()
  if (!id) return <LabIndex records={records} />
  const lab = laboratories.find(item => item.id === id)
  const activity = lab?.activity ?? courses.find(item => item.id === lab?.lesson)?.activity
  if (!lab || !activity) return <MissingPage />
  return <GuidedLab key={lab.id} lab={lab} activity={activity} saved={records?.[lab.id]} saveLab={saveLab} />
}
