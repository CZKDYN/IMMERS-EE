import { useState } from 'react'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { MissingPage } from '../Home'
import { courses } from '../courses/registry'
import type { Activity } from '../courses/types'
import { downloadFile } from '../download'
import { laboratories, laboratoryPath } from './catalog'
import { labReportPath, type LabProgress } from './labProgress'
import { ObservationGraph, ObservationTable, restoreLabDraft } from './LabObservations'
import type { LabDefinition } from './types'
import './laboratory.css'
import './labReport.css'

const completionDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeStyle: 'short' })
const decimal = new Intl.NumberFormat('en-US', { useGrouping: false, maximumSignificantDigits: 12 })
const limitations: Record<string, string> = {
  'transformer-voltage': 'Shared ideal flux and a fixed primary peak. Winding loss, saturation and load effects are omitted.',
  'induction-motor-speed': 'Four poles and prescribed steady motoring slip. The rotor display is slowed and does not model a load transient.',
  'substation-equipment': 'Stage numbers give the order in one schematic example. They do not measure voltage or specify equipment operation.',
  'transmission-loss': 'A normalized resistive model with constant sending power and resistance. Reactive effects and line dynamics are omitted.',
  'breaker-observation': 'Continuity is a binary indicator for the depicted contact geometry. No arcing or interruption capability is modeled.',
  'protective-device-comparison': 'A fictional case compares signal recognition with contact interruption. It does not model equipment settings or coordination.',
  'oscilloscope-waveforms': 'Time and amplitude use normalized scales. The input is an ideal sine with no noise or sampling error.',
  'synthetic-measurement': 'The deviation sequence is repeatable and the reference is fixed. These results cannot establish instrument calibration or uncertainty.',
  'solar-conversion': 'Array area and efficiency are fixed. Temperature, shading, and converter losses are omitted.',
  'wind-conversion': 'Density, swept area, and efficiency are fixed. The model excludes turbine control, cut-in, and rated-power limits.',
}

function exportReadings(lab: LabDefinition, activity: Activity, samples: number[][]) {
  const header = (label: string, unit: string) => unit ? label + ' (' + unit + ')' : label
  const columns = ['Virtual trial', ...activity.controls.map(control => header(control.label, control.unit)),
    header(lab.metric, lab.unit), 'Observation source']
  const data = samples.map((row, index) => [index + 1,
    ...activity.controls.map((control, i) => control.choices?.[row[i]] ?? decimal.format(row[i])),
    decimal.format(lab.sample(row)), 'Synthetic simulation'])
  const csv = [columns, ...data].map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n')
  downloadFile('immersee-' + lab.id + '-observations.csv', '\uFEFF' + csv + '\r\n', 'text/csv;charset=utf-8')
}

export default function LabReport({ records, markReport }: {
  records?: LabProgress; markReport: (id: string, index: number, completedAt: number) => void
}) {
  const { id } = useParams()
  const [query] = useSearchParams()
  const [student, setStudent] = useState('')
  const [status, setStatus] = useState('')
  const lab = laboratories.find(item => item.id === id)
  const lesson = courses.find(item => item.id === lab?.lesson)
  const activity = lab?.activity ?? lesson?.activity
  if (!lab || !activity) return <MissingPage />
  const attempts = records?.[lab.id]?.attempts ?? []
  const requested = query.get('attempt')
  const index = requested === null ? attempts.length - 1 : attempts.findIndex(item => String(item.result.at) === requested)
  const attempt = attempts[index]
  if (!attempt) return <section className="container laboratory-shell">
    <h1>Laboratory report unavailable</h1>
    <p>Complete this experiment in the current browser, or import the progress file that contains the attempt.</p>
    <Link className="button secondary" to={laboratoryPath(lab.id)}>Open experiment</Link>
    {attempts.length > 0 && <Link className="button secondary" to={labReportPath(lab.id)}>Open latest report</Link>}
  </section>

  const { analysis, interpretation, prediction, reflection, samples } = restoreLabDraft(attempt.draft, activity)
  const result = attempt.result
  return <div className="container laboratory-shell lab-report-page">
    <div className="lab-report-tools" role="group" aria-label="Report exports">
      <Link className="text-link" to={laboratoryPath(lab.id)}><ArrowLeft size={16} aria-hidden="true" /> Back to experiment</Link>
      <label>Student name (optional)
        <input type="text" maxLength={100} autoComplete="off" value={student} onChange={event => setStudent(event.target.value)} />
        <small>The name appears only on this report. It is excluded from saved progress and CSV.</small>
      </label>
      <div className="lab-actions">
        <button className="button primary" type="button" onClick={() => {
          markReport(lab.id, index, result.at)
          window.print()
        }}><Printer size={17} aria-hidden="true" /> Print or save PDF</button>
        <button className="button secondary" type="button" disabled={!samples.length} onClick={() => {
          exportReadings(lab, activity, samples)
          markReport(lab.id, index, result.at)
          setStatus('CSV downloaded.')
        }}><Download size={17} aria-hidden="true" /> Download observation CSV</button>
      </div>
      <p role="status">{status}</p>
    </div>
    <article className="lab-card lab-report">
      <header className="lab-report-header">
        <span className="lab-report-brand">ImmersEE</span>
        <p>Virtual laboratory report</p>
        <p className="report-measurements">Synthetic measurements · {samples.length} recorded {samples.length === 1 ? 'trial' : 'trials'}</p>
        <h1>{lab.title}</h1>
        <p>Completed <time dateTime={new Date(result.at).toISOString()}>{completionDate.format(result.at)}</time></p>
        {student.trim() && <p>Student · {student.trim()}</p>}
      </header>
      <section><h2>Objective and theory</h2><p><strong>{lab.objective}</strong></p><p>{lab.theory}</p></section>
      <section><h2>Prediction</h2><p className="lab-written">{prediction || 'No prediction was saved.'}</p></section>
      <section><h2>Trial settings and observations</h2>
        <p>Readings are synthetic outputs from a virtual experiment.</p>
        {samples.length ? <>
          <ObservationTable lab={lab} activity={activity} samples={samples} />
          <ObservationGraph lab={lab} samples={samples} />
        </> : <p>No trial readings were saved.</p>}
      </section>
      <section><h2>Results interpretation</h2><p className="lab-written">{analysis || 'No separate analysis was saved in this attempt.'}</p></section>
      <section><h2>Reflection</h2><p className="lab-written">{reflection || 'No reflection was saved.'}</p></section>
      <section><h2>Assessment</h2>
        <p><strong>{result.score} of {result.total} correct</strong> · {lab.interpretation.prompt}</p>
        {interpretation !== undefined && <p>Selected answer · {lab.interpretation.options[interpretation]}</p>}
        <p>{lab.interpretation.explanation}</p>
      </section>
      <section><h2>Educational limitations</h2><p>{limitations[lab.id]}</p>
        <p>These results describe the model and its assumptions. They are unsuitable for evaluating physical equipment.</p>
      </section>
      <footer>ImmersEE · Experience Electrical Engineering</footer>
    </article>
  </div>
}
