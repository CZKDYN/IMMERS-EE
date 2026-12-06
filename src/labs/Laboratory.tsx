import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, FlaskConical, Save } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { activeCategories } from '../catalog'
import { MissingPage } from '../Home'
import { ActivityWorkspace } from '../courses/ActivityWorkspace'
import { availableCurriculum, courses } from '../courses/registry'
import type { Activity } from '../courses/types'
import { laboratories, laboratoryPath } from './catalog'
import { additionalAssessments } from './additionalAssessments'
import { emptyDraft, type LabDraft, type LabProgress, type LabRecord } from './labProgress'
import type { LabDefinition } from './types'
import './laboratory.css'

type Props = { records?: LabProgress; saveLab: (id: string, patch: Partial<LabRecord>) => void }
const steps = ['Predict', 'Investigate', 'Interpret', 'Assessment', 'Summary']
const format = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 })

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
        return <Link className="lab-card lab-index-link" to={laboratoryPath(lab.id)} key={lab.id}>
          <h3>{lab.title}</h3><p>{lab.objective}</p>
          <span>{record?.result ? 'Completed · Review' : record?.draft ? 'Resume experiment' : 'Open experiment'} <ArrowRight size={16} aria-hidden="true" /></span>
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

function normalize(values: number[], activity: Activity) {
  return activity.controls.map((control, index) => {
    const value = values[index]
    if (value === undefined || value < control.min || value > control.max) return control.initial
    return Number((control.min + Math.round((value - control.min) / control.step) * control.step).toFixed(8))
  })
}

function restore(draft: LabDraft | undefined, activity: Activity) {
  if (!draft) return emptyDraft(activity.controls.map(control => control.initial))
  const samples = draft.samples.map(row => normalize(row, activity))
  return { ...draft, values: normalize(draft.values, activity), samples }
}

function GuidedLab({ lab, activity, saved, saveLab }: {
  lab: LabDefinition; activity: Activity; saved?: LabRecord; saveLab: Props['saveLab']
}) {
  const [draft, setDraft] = useState(() => restore(saved?.draft, activity))
  const [assessment, chooseAssessment] = useState<number>()
  const [status, setStatus] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetCount, countReset] = useState(0)
  const [hint, showHint] = useState(false)
  const detail = availableCurriculum.find(item => item.id === lab.lesson)!
  const lesson = courses.find(item => item.id === lab.lesson)
  const parameter = activity.controls[lab.parameter]
  const distinct = new Set(draft.samples.map(row => row[lab.parameter])).size
  const mayAdvance = [Boolean(draft.prediction.trim()), distinct >= 2, Boolean(draft.reflection.trim()), false, false][draft.step]
  const reading = (values: number[]) => [format.format(lab.sample(values)), lab.unit].filter(Boolean).join(' ')
  const label = (value: number) => parameter.choices?.[value] ?? [format.format(value), parameter.unit].filter(Boolean).join(' ')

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
    requestAnimationFrame(() => document.getElementById('experiment-step')?.focus())
  }

  function reset() {
    persist(emptyDraft(activity.controls.map(control => control.initial)), 'A new attempt is ready.')
    chooseAssessment(undefined)
    countReset(count => count + 1)
    setConfirmReset(false)
  }

  function complete() {
    if (assessment === undefined) return
    persist({ ...draft, step: 4, interpretation: assessment }, 'Experiment completed.',
      { score: Number(assessment === lab.interpretation.answer), total: 1, at: Date.now() })
    requestAnimationFrame(() => document.getElementById('experiment-step')?.focus())
  }

  return <div className="container laboratory-shell">
    <Link className="text-link" to="/laboratory"><ArrowLeft size={16} aria-hidden="true" /> Virtual Laboratory</Link>
    <header className="lab-heading"><h1>{lab.title}</h1><p>{lab.objective}</p></header>
    <div className="lab-step-strip">
      <ol aria-label="Experiment steps">{steps.map((step, index) => <li key={step}
        aria-current={index === draft.step ? 'step' : undefined} data-completed={index < draft.step}>
        <span>{index < draft.step ? <Check size={13} aria-hidden="true" /> : index + 1}</span>{step}</li>)}</ol>
      <progress aria-label="Experiment progress" value={draft.step === 4 ? 5 : draft.step} max={5} />
    </div>
    <div className="guided-lab-layout">
      <div className="guided-lab-main">
        <section className="lab-card guided-step" aria-labelledby="experiment-step">
          <h2 id="experiment-step" tabIndex={-1}>{steps[draft.step]}</h2>
          {draft.step === 0 && <>
            <p>{lab.theory}</p>
            <label>{lab.prediction}<textarea value={draft.prediction} maxLength={1500}
              onChange={event => change({ prediction: event.target.value })} rows={3} /></label>
          </>}
          {draft.step === 1 && <>
            <p>{lab.task}</p><p>{lab.observation}</p>
            <div className="lab-actions">{lab.compare.map((value, index) => <button key={value} className="button secondary" type="button"
              onClick={() => change({ values: draft.values.map((prior, i) => i === lab.parameter ? value : prior) })}>
              {index === 0 ? 'Trial A' : 'Trial B'} · {label(value)}</button>)}</div>
          </>}
          {draft.step === 2 && <>
            <p>{lab.observation}</p>
            <label>What changed and why? Compare your results with your prediction.
              <textarea rows={4} value={draft.reflection} maxLength={1500} onChange={event => change({ reflection: event.target.value })} />
            </label>
          </>}
          {draft.step === 3 && <fieldset className="guided-questions">
            <legend>{lab.interpretation.prompt}</legend>
            {lab.interpretation.options.map((option, i) => <label key={option}>
              <input type="radio" name={lab.id + '-interpretation'} checked={assessment === i} onChange={() => chooseAssessment(i)} /> {option}
            </label>)}
          </fieldset>}
          {draft.step === 4 && <>
            <p><strong>{draft.interpretation === lab.interpretation.answer ? 'Correct interpretation' : 'Review your interpretation'}</strong></p>
            <p>{lab.interpretation.explanation}</p>
            <dl className="lab-reflection"><dt>Prediction</dt><dd>{draft.prediction}</dd><dt>Reflection</dt><dd>{draft.reflection}</dd></dl>
            <div className="lab-actions">
              <button className="button secondary" type="button" onClick={reset}>Repeat experiment</button>
              <Link className="button secondary" to={laboratoryPath(lab.id) + '/assessment'}>Component assessment <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </>}
          {draft.step < 4 && <div className="lab-actions">
            {draft.step > 0 && <button className="button secondary" type="button" onClick={() => move(draft.step - 1)}>Previous step</button>}
            {draft.step < 3
              ? <button className="button primary" type="button" disabled={!mayAdvance} onClick={() => move(draft.step + 1)}>Next step <ArrowRight size={16} aria-hidden="true" /></button>
              : <button className="button primary" type="button" disabled={assessment === undefined} onClick={complete}>Complete experiment</button>}
            <button className="button secondary" type="button" aria-expanded={hint} aria-controls="experiment-hint" onClick={() => showHint(!hint)}>{hint ? 'Hide hint' : 'Show hint'}</button>
          </div>}
          <p id="experiment-hint" hidden={!hint || draft.step === 4} className="lab-hint">{lab.hint}</p>
        </section>
        {draft.step === 1 && <ActivityWorkspace key={resetCount} activity={activity} values={draft.values}
          onValues={next => {
            setDraft(previous => ({ ...previous, values: typeof next === 'function' ? next(previous.values) : next }))
            setStatus('')
          }}
          sampling={<section className="lab-card lab-sampling" aria-label="Collect synthetic data">
            <div><p>{parameter.label} <strong>{label(draft.values[lab.parameter])}</strong></p>
              <p>{lab.metric} <strong>{reading(draft.values)}</strong></p></div>
            <button type="button" className="button secondary" disabled={draft.samples.length >= 6}
              onClick={() => persist({ ...draft, samples: [...draft.samples, draft.values.slice()] }, 'Sample recorded.')}>Record sample</button>
          </section>} />}
      </div>
      <aside className="lab-guidance" aria-label="Experiment guide">
        <section className="lab-card"><h2>Your observations</h2>
          {draft.samples.length ? <div className="lab-data-scroll"><table>
            <caption>Synthetic readings</caption><thead><tr><th scope="col">Trial</th><th scope="col">{parameter.label}</th><th scope="col">{lab.metric}</th></tr></thead>
            <tbody>{draft.samples.map((row, index) => <tr key={index}><th scope="row">{index + 1}</th>
              <td>{label(row[lab.parameter])}{activity.controls.map((control, i) =>
                i !== lab.parameter && (!control.visibleWhen || control.visibleWhen(row)) && <small key={control.label}>
                  {control.label} {control.choices?.[row[i]] ?? [format.format(row[i]), control.unit].filter(Boolean).join(' ')}
                </small>)}</td><td>{reading(row)}</td></tr>)}</tbody>
          </table></div> : <p>Recorded trials will appear here.</p>}
          {draft.step === 1 && draft.samples.length > 0 && <button type="button" className="button secondary"
            onClick={() => persist({ ...draft, samples: draft.samples.slice(0, -1) }, 'Last sample removed.')}>Remove last sample</button>}
        </section>
        <section className="lab-card"><h2>Study notes</h2><p>{lab.theory}</p>
          <Link className="text-link" to={detail.path}>Related lesson <ArrowRight size={15} aria-hidden="true" /></Link>
          <Link className="text-link" to={laboratoryPath(lab.id) + '/assessment'}>Component assessment <ArrowRight size={15} aria-hidden="true" /></Link>
          {lesson && <a className="text-link" href={lesson.reference.url}>{lesson.reference.title}</a>}
        </section>
        <section className="lab-card"><h2>Save your work</h2><p>Your experiment is saved in this browser.</p>
          <div className="lab-actions">
            <button className="button secondary" type="button" onClick={() => persist(draft, 'Progress saved in this browser.')}>
              <Save size={16} aria-hidden="true" /> Save progress
            </button>
            <button className="button secondary" type="button" onClick={() => setConfirmReset(!confirmReset)}>{confirmReset ? 'Keep current attempt' : 'Reset experiment'}</button>
            {confirmReset && <button className="button secondary" type="button" onClick={reset}>Discard current attempt</button>}
          </div>
          <p role="status">{status}</p>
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
