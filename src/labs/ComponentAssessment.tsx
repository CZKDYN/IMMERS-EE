import { lazy, Suspense, useState } from 'react'
import { ArrowLeft, ArrowRight, Target } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { MissingPage } from '../Home'
import type { EquipmentViewerAsset } from '../courses/BlenderTransformerViewer'
import { equipmentAssetPath } from '../courses/transformerAsset'
import { availableCurriculum } from '../courses/registry'
import type { LabProgress, LabRecord } from './labProgress'
import { laboratoryPath, laboratories } from './catalog'
import { additionalAssessments } from './additionalAssessments'
import type { ComponentStudy } from './types'
import './laboratory.css'

const Viewer = lazy(() => import('../courses/BlenderTransformerViewer'))
type Props = { records?: LabProgress; saveLab: (id: string, patch: Partial<LabRecord>) => void; standalone?: boolean }

function Assessment({ saveLab, records, study, title, back, recordId }: Props & {
  study: ComponentStudy; title: string; back: string; recordId: string
}) {
  const [asset] = useState<EquipmentViewerAsset>(() => ({
    base: equipmentAssetPath(study.slug), manifest: study.slug + '-components.json',
    equipmentName: title, viewerLabel: 'Equipment identification viewer',
    preview: study.slug === 'transformer' ? 'transformer-cutaway.webp' : 'assembled.webp',
    initialPose: study.pose, defaultParts: { assembled: '', exploded: '', cutaway: '' },
  }))
  const [answers, setAnswers] = useState<boolean[]>([])
  const [choice, setChoice] = useState<string>()
  const [submitted, submit] = useState(false)
  const question = study.questions[answers.length]
  const correct = choice !== undefined && question?.accepts.includes(choice)
  const latest = records?.[recordId]?.component

  function advance() {
    const next = [...answers, Boolean(correct)]
    setAnswers(next)
    setChoice(undefined)
    submit(false)
    if (next.length === study.questions.length) {
      saveLab(recordId, { component: { score: next.filter(Boolean).length, total: next.length, at: Date.now() } })
    }
    requestAnimationFrame(() => document.getElementById('component-question')?.focus())
  }

  return <div className="container laboratory-shell">
    <Link to={back} className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Back to study</Link>
    <header className="lab-heading">
      <span className="eyebrow"><Target size={16} aria-hidden="true" /> Component identification</span>
      <h1>{title}</h1><p>Choose a visible part directly in the model or use the component list. Examine the model with the camera controls before checking your answer.</p>
    </header>
    {question ? <div className="guided-lab-layout">
      <div className="guided-lab-main">
        <section className="lab-card guided-step">
          <p>Question {answers.length + 1} of {study.questions.length}</p>
          <h2 id="component-question" tabIndex={-1}>{question.prompt}</h2>
        </section>
        <Suspense fallback={<p role="status">Loading equipment model…</p>}>
          <Viewer asset={asset} requestedPose={question.pose ?? study.pose} assessment={{ locked: submitted, choice,
            reveal: submitted ? correct ? choice : question.accepts[0] : undefined, onChoose: setChoice }} />
        </Suspense>
        <section className="lab-card component-response" aria-label="Answer controls">
          <div role="status" className="component-feedback">
            {submitted && <><strong>{correct ? 'Correct component' : 'Different component expected'}</strong><p>{question.explanation}</p></>}
          </div>
          {submitted
            ? <button className="button primary" type="button" onClick={advance}>{answers.length + 1 === study.questions.length ? 'See results' : 'Next question'}</button>
            : <button className="button primary" type="button" disabled={!choice} onClick={() => submit(true)}>Check component</button>}
        </section>
      </div>
      <aside className="lab-guidance">
        <section className="lab-card"><h2>Assessment progress</h2>
          <progress aria-label="Component questions completed" value={answers.length} max={study.questions.length} />
          <p>Component names are available in the list. The model highlights the expected component after each answer.</p>
          {latest && <p>Previous result {latest.score}/{latest.total}</p>}
        </section>
      </aside>
    </div> : <section className="lab-card">
      <h2 id="component-question" tabIndex={-1}>Component assessment complete</h2>
      <p>Your score is <strong>{answers.filter(Boolean).length}/{study.questions.length}</strong>. The result is saved in this browser.</p>
      <div className="lab-actions">
        <button className="button secondary" type="button" onClick={() => setAnswers([])}>Retry assessment</button>
        <Link className="button primary" to={back}>Return to study <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>}
  </div>
}

export default function ComponentAssessment({ standalone, ...props }: Props) {
  const { id } = useParams()
  if (!id) return <MissingPage />
  const lab = standalone ? undefined : laboratories.find(item => item.id === id)
  const lesson = standalone ? availableCurriculum.find(item => item.id === id) : undefined
  const study = lab?.component ?? (lesson ? additionalAssessments[lesson.id] : undefined)
  const title = lab?.title ?? lesson?.title
  if (!study || !title) return <MissingPage />
  return <Assessment key={id} {...props} study={study} title={title}
    back={lesson?.path ?? laboratoryPath(id)} recordId={lesson ? 'components-' + id : id} />
}
