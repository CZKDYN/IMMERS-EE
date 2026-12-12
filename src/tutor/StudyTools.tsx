import { useState } from 'react'
import { FlaskConical, Scan } from 'lucide-react'
import { studyModes, type StudyMode, type StudyResult, type TutorContext } from './contracts'
import type { WorkspaceContext } from './lessonContext'
import { permitted, suggestion, type ViewerAction, type ViewerPort } from './viewerActions'
import { within } from './studySchema'
import './study.css'

type Live = { lesson: string; read: () => WorkspaceContext; close?: () => void }
const controlNames = { highlight:'Highlight', focus:'Focus', isolate:'Isolate', reset:'Reset camera', view:'Show', operation:'Toggle operation' }
const label = (a: ViewerAction, port: ViewerPort) =>
  [controlNames[a.action],port.parts.find(p=>p.id===a.target)?.label ?? a.target].join(' ').trim()

function ViewerTools({ port, lesson, read, close, selected, question }: Live & { port: ViewerPort; selected?: string; question?: string }) {
  const [picked, pick] = useState('')
  const target = port.parts.find(p=>p.id===picked || (!picked && p.id===selected))?.id ?? port.parts[0]?.id ?? ''
  function run(action: ViewerAction) {
    const live = read()
    if (live.lab?.step === 6 || live.viewer?.port !== port || !permitted(action,lesson,port)) return
    port.run(action)
    close?.()
  }
  function button(action: ViewerAction['action'], id = '') {
    const value = { lesson, asset:port.asset, action, target:id }
    return permitted(value,lesson,port) && <button type="button" key={action+id} onClick={()=>run(value)}>{action==='view'?'Show '+id:controlNames[action]}</button>
  }
  if (question) {
    const action = suggestion(question,lesson,selected,port)
    return action ? <div className="study-actions"><button type="button" onClick={()=>run(action)}>{label(action,port)}</button></div> : null
  }
  return <details className="study-viewer">
    <summary><Scan size={15} aria-hidden="true"/> Viewer actions</summary>
    <label>{port.views.length?'Model part':'Station'}
      <select value={target} onChange={e=>pick(e.target.value)}>
        {port.parts.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
      </select>
    </label>
    <div className="study-actions">{button('highlight',target)}{button('focus',target)}{button('isolate',target)}
      {port.views.map(p=>button('view',p))}{button('reset')}{button('operation')}</div>
    {port.operation && <p>{port.operation}</p>}
  </details>
}

export function SuggestedAction({ snapshot, current, question, ...live }: Live & { snapshot?: TutorContext; current: WorkspaceContext; question:string }) {
  const port=current.viewer?.port
  if (!port || snapshot?.lesson!==live.lesson || snapshot.asset!==port.asset || snapshot.component!==current.equipment?.id ||
      snapshot.pose!==current.equipment?.pose || snapshot.laboratory?.step!==current.lab?.step || current.lab?.step===6) return null
  return <ViewerTools {...live} port={port} question={question} selected={snapshot.component}/>
}

export function ResultVisual({ data }: { data: StudyResult }) {
  if (!Array.isArray(data.rows) || !data.rows.length || data.rows.length>32 ||
    !data.rows.every(r=>r && typeof r.label==='string' && typeof r.value==='string' && (r.before===undefined || typeof r.before==='string'))) return null
  const paired=data.rows.some(r=>r.before!==undefined)
  const trace=Array.isArray(data.trace) && data.trace.length===97 && data.trace.every(n=>Number.isFinite(n)&&Math.abs(n)<=2) && typeof data.axis==='string' ? data.trace : undefined
  return <div className="study-results">
    <table><caption>{paired?'Before and after':'Model snapshot'}</caption>
      <thead><tr><th>Quantity</th>{paired&&<th>Before</th>}<th>{paired?'After':'Value'}</th></tr></thead>
      <tbody>{data.rows.map((r,i)=><tr key={i}><th scope="row">{r.label}</th>{paired&&<td>{r.before ?? '—'}</td>}<td>{r.value}</td></tr>)}</tbody>
    </table>
    {trace && <figure><svg role="img" aria-label={data.axis} viewBox="0 0 288 108">
      <path d="M0 54H288 M72 0V108 M144 0V108 M216 0V108" stroke="currentColor" opacity=".25"/>
      <polyline points={trace.map((v,i)=>i*3+','+(54-v*38)).join(' ')} stroke="currentColor" strokeWidth="2" fill="none"/>
    </svg><figcaption>{data.axis}</figcaption></figure>}
  </div>
}

const prompts: Record<StudyMode,string> = {
  Explain:'Explain the operating principle for this lesson.',
  'Guide Me':'Guide me through the current learning objective.',
  Experiment:'Explain the experimental readings and assumptions.',
  Solve:'Explain the current calculation and units.',
  'Quiz Me':'Quiz me on the operating principle for this lesson.',
  Compare:'Compare the two settings.',
}
type Props = Live & {
  current: WorkspaceContext; mode: StudyMode; setMode: (value:StudyMode)=>void
  save: () => void; saved?: TutorContext; ask: (question:string)=>void; pending:boolean; hasExplorer:boolean
}

export function StudyTools({ current, mode, setMode, save, saved, ask, pending, hasExplorer, ...live }: Props) {
  const {lab,activity,formula,viewer,equipment}=current
  const explorer=!!formula && (!activity || mode==='Solve')
  const source=explorer?formula:activity
  const values=explorer?formula?.calculation.values:activity?.values
  const controls=source?.adjust.controls ?? []
  const [chosen,choose]=useState<number>()
  const [undo,remember]=useState<{index:number;from:number;to:number;explorer:boolean}>()
  const [step,advance]=useState(0)
  const visible=controls.map((c,i)=>({c,i})).filter(({c})=>!c.visibleWhen || (values && c.visibleWhen(values)))
  const index=visible.find(v=>v.i===chosen)?.i ?? visible.find(v=>v.i===(lab?.parameter ?? 0))?.i ?? visible[0]?.i
  const control=controls[index]
  if (lab?.step===6) return <p className="tutor-note">Assessment in progress. Use your own observations until feedback is released.</p>
  const baseline=explorer?saved?.explorer?.values:saved?.state
  const display=(n:number)=>control.choices?.[n] ?? [n,control.unit].filter(Boolean).join(' ')
  function apply(n:number) {
    const mounted=live.read()
    const active=explorer?mounted.formula:mounted.activity
    if (!active || active!==source || !values || !control || !within(control,n) || !visible.some(v=>v.i===index) || mounted.lab?.step===6) return
    if (!baseline) save()
    remember({index,from:values[index],to:n,explorer})
    active.adjust.change(index,n)
  }
  const trials=lab && !explorer && index===lab.parameter?lab.compare:[control?.min,control?.max]
  const guidance=[
    lab?.objective ?? 'Choose one input and identify the output you expect it to affect.',
    'Predict the direction of change. What should remain fixed?',
    lab?.task ?? 'Save a baseline, then change one setting below. Pause playback for a fixed comparison.',
    'Observe the new reading. Check that the units and other inputs match.',
    'Request the experiment results. Compare both columns and check the applicable equation.',
    'Use the cited relationship to explain why the output changed or stayed constant.',
    'Write your own conclusion using both observations and their units.',
    'Which assumption limits your conclusion? Try a second pair of settings.',
  ]
  return <div className="study-tools">
    <details>
      <summary><FlaskConical size={15} aria-hidden="true"/> Learning mode · {mode}</summary>
      <label>Learning mode<select value={mode} onChange={e=>{setMode(e.target.value as StudyMode);advance(0)}}>
        {studyModes.map(m=><option key={m}>{m}</option>)}
      </select></label>
      {lab && <p>{lab.label} · {lab.step===0?lab.objective:lab.step===1?'Predict the outcome before testing.':lab.hint}</p>}
      {activity?.togglePlayback && <div className="study-actions">
        <button type="button" onClick={() => {
          const mounted = live.read()
          if (mounted.activity === activity && mounted.lab?.step !== 6) activity.togglePlayback?.()
        }}>{activity.playback === 'playing' ? 'Pause simulation' : 'Play simulation'}</button>
      </div>}
      {mode==='Experiment' && <>
        <p><strong>{step+1} / 8 · {['Objective','Prediction','Settings','Observation','Calculation','Explanation','Conclusion','Reflection'][step]}</strong></p>
        <p>{guidance[step]}</p>
        <div className="study-actions"><button type="button" disabled={!step} onClick={()=>advance(step-1)}>Back</button>
          <button type="button" onClick={()=>advance((step+1)%8)}>{step===7?'Restart':'Continue'}</button></div>
      </>}
      {['Solve','Experiment','Compare'].includes(mode) && <>
        {hasExplorer && !formula && <p>Open “Explore the formula” in the lesson to use its input values.</p>}
        {control && values && <>
          <label>{explorer?'Explorer input':'Activity input'}<select value={index} onChange={e=>choose(Number(e.target.value))}>
            {visible.map(({c,i})=><option key={i} value={i}>{c.label}</option>)}
          </select></label>
          <p>Now · {display(values[index])}{baseline?.[index]!==undefined && ' · Baseline '+display(baseline[index])}</p>
          <div className="study-actions">
            <button type="button" onClick={save}>Save baseline</button>
            {trials.map(n=><button key={n} type="button" disabled={values[index]===n} onClick={()=>apply(n)}>Set {display(n)}</button>)}
            {undo && undo.explorer===explorer && undo.index===index && values[index]===undo.to &&
              <button type="button" onClick={()=>{apply(undo.from);remember(undefined)}}>Undo setting</button>}
          </div>
        </>}
        {lab && !activity && <p>{lab.samples.length} samples recorded. Use Explore or Collect to adjust settings.</p>}
      </>}
      <div className="study-actions"><button type="button" className="study-request" disabled={pending} onClick={()=>ask(prompts[mode])}>
        {mode==='Compare'?'Compare readings':mode==='Experiment'?'Explain experiment':mode==='Solve'?'Show calculation':mode==='Quiz Me'?'Start practice':mode==='Guide Me'?'Get guidance':'Explain lesson'}
      </button></div>
    </details>
    {viewer && <ViewerTools key={viewer.port.asset} port={viewer.port} selected={equipment?.id} {...live}/>}
  </div>
}
