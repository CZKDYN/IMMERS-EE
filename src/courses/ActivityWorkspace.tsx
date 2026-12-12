import { Fragment, Suspense, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { Box, Activity as Wave, Pause, Play, RotateCcw } from 'lucide-react'
import type { Activity } from './types'
import AskTutorLink from '../tutor/AskTutorLink'
import { useTutorContext } from '../tutor/lessonContext'
import NumericSetting from '../simulationBench/NumericSetting'
import { benches, BenchContext } from '../simulationBench/benchContext'
import './courses.css'
import './lessonPresentation.css'
import '../simulationBench/simulationBench.css'

type WorkspaceProps = { activity: Activity; values: number[]; onValues: Dispatch<SetStateAction<number[]>>; sampling?: ReactNode }

export default function Lab({ activity }: { activity: Activity }) {
  const [values, setValues] = useState(() => activity.controls.map(control => control.initial))
  return <ActivityWorkspace activity={activity} values={values} onValues={setValues} />
}

export function ActivityWorkspace({ activity, values, onValues, sampling }: WorkspaceProps) {
  const [benchHost, setBenchHost] = useState<HTMLDivElement | null>(null)
  const spec = benches.get(activity.id)
  const surface = useRef<HTMLElement>(null)
  const [time, setTime] = useState(0)
  const cursorTime = activity.timed ? time : undefined
  const [playing, play] = useState(false)
  const canAnimate = activity.timed && (activity.animateWhen?.(values) ?? true)
  const tutorActivity = useMemo(() => ({
    kind: 'activity' as const, mode: activity.mode, values, cursorTime,
    togglePlayback: canAnimate ? () => play(previous => !previous) : undefined,
    playback: canAnimate ? (playing ? 'playing' as const : 'paused' as const) : 'idle' as const,
    adjust: { controls: activity.controls, change: (index: number, value: number) =>
      onValues(previous => previous.map((prior, i) => i === index ? value : prior)) },
    controls: activity.controls.flatMap((control, i) => control.visibleWhen && !control.visibleWhen(values) ? [] : [
      control.label + ' = ' + (control.choices?.[values[i]] ?? [values[i], control.unit].filter(value => value !== '').join(' ')),
    ]),
  }), [activity, values, cursorTime, canAnimate, playing, onValues])
  useTutorContext(tutorActivity)
  const [revision, resetView] = useState(0)
  const [rate, setRate] = useState(1)
  useEffect(() => {
    const element = surface.current
    if (!element || !playing || !canAnimate) return
    let visible = false
    let timer: number | undefined
    function synchronize() {
      if (timer !== undefined) window.clearInterval(timer)
      timer = undefined
      if (!visible || document.hidden) return
      let last = performance.now()
      timer = window.setInterval(() => {
        const now = performance.now()
        const dt = Math.min((now-last)/1000, .15)
        last = now
        setTime(t => t + dt*rate)
      }, 80)
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; synchronize() })
    observer.observe(element)
    document.addEventListener('visibilitychange', synchronize)
    return () => {
      if (timer !== undefined) window.clearInterval(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', synchronize)
    }
  }, [canAnimate, playing, rate])
  function reset() {
    play(false)
    setTime(0)
    onValues(activity.controls.map(control => control.initial))
    setRate(1)
    resetView(v => v+1)
  }
  function change(index: number, value: number) {
    onValues(previous => previous.map((prior, i) => i === index ? value : prior))
  }
  const View = activity.View
  const scientificView = <Suspense fallback={<p className="simulation-loading" role="status">Loading visualization…</p>}>
    <BenchContext.Provider value={spec && benchHost ? {spec, host: benchHost, values, time, revision} : null}>
      <View key={spec?.id ?? revision} values={values} time={time} changeValue={change}/>
    </BenchContext.Provider>
  </Suspense>
  return <section ref={surface} className="learning-card lab" aria-label="Interactive laboratory" data-activity={activity.id}
    data-activity-mode={activity.mode}>
    <h2 className="activity-heading">
      {activity.mode === '3D' ? <Box size={19} aria-hidden="true" /> : <Wave size={19} aria-hidden="true" />}
      Interactive {activity.mode === '3D' ? 'model' : 'simulation'}
    </h2>
    <div className={spec ? "bench-workspace" : undefined}>
    {spec && <div className="bench-host" ref={setBenchHost} />}
    <div className={spec ? "bench-control-panel" : undefined}>
    <div className="lab-controls">{activity.controls.map((c,i) => (!c.visibleWhen || c.visibleWhen(values)) && <Fragment key={c.label}><label htmlFor={activity.id+'-control-'+i}>{c.label}
      {c.choices ? <select id={activity.id+'-control-'+i} value={values[i]} onChange={e => change(i, +e.target.value)}>{c.choices.map((name,j) => <option key={name} value={j}>{name}</option>)}</select>
      : <><input type="range" id={activity.id+'-control-'+i} aria-label={c.label} aria-valuetext={`${values[i]} ${c.unit}`.trim()} min={c.min} max={c.max}
        step={c.step} value={values[i]} onChange={e=>change(i,+e.target.value)}/><output aria-hidden="true">{values[i]} {c.unit}</output></>}
    </label>{spec && !c.choices && <label className="bench-numeric">{c.label} ({c.unit || 'value'})<NumericSetting key={revision} control={c} value={values[i]} change={value=>change(i,value)} /></label>}</Fragment>)}</div>
    {sampling}
    {activity.mode === 'VIS' && <AskTutorLink topic="simulation" />}
    <div className="simulation-toolbar" role="group" aria-label="Simulation playback">
      {canAnimate && <>
        <button type="button" className="button secondary" onClick={()=>play(!playing)}>
          {playing ? <><Pause size={15} aria-hidden="true" /> Pause</> : <><Play size={15} aria-hidden="true" /> Play</>}
        </button>
        <label>Playback rate <select value={rate} onChange={event=>setRate(Number(event.target.value))}>
          <option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option>
        </select></label>
      </>}
      <button type="button" className="button secondary" onClick={reset}>
        <RotateCcw size={15} aria-hidden="true" /> Reset activity
      </button>
    </div>
    </div></div>
    {spec ? <details className="bench-diagram" open><summary>Scientific diagram and measurements</summary>{scientificView}</details> : scientificView}
  </section>
}
