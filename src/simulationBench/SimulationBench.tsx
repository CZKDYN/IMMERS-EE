import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Maximize2, Minimize2, RotateCcw, Scan } from 'lucide-react'
import { useTutorContext } from '../tutor/lessonContext'
import AskTutorLink from '../tutor/AskTutorLink'
import { stationState, type Layout, type LabSpec, type Metric } from './labState'
import type { createBench } from './benchRenderer'
import ViewerQualityControl from '../ViewerQualityControl'
import { useStoredState } from '../storage'
import type { ViewerQuality } from '../viewerQuality'

type Props={spec: LabSpec; values: number[]; revision: number; time: number; metrics: readonly Metric[]}
export default function SimulationBench({spec,values,time,metrics,revision: resetNumber}: Props) {
  const view=useRef<HTMLDivElement>(null)
  const engine=useRef<ReturnType<typeof createBench> | undefined>(undefined)
  const [selected,select]=useState(-1)
  const [expanded,expand]=useState(false)
  const [lightweight,setLightweight]=useState(false)
  const [status,setStatus]=useState<'loading'|'ready'|'fallback'>('loading')
  const [legend,setLegend]=useState('')
  const [revision,retry]=useState(0)
  const [graphics,setGraphics]=useStoredState<ViewerQuality>('immersee.graphics-quality','auto')
  const [pageScroll,setPageScroll]=useState(false)
  const current=useRef({values,time,metrics,selected})
  useEffect(()=>{
    current.current={values,time,metrics,selected}
    engine.current?.update(values,metrics,selected,time)
  },[values,time,metrics,selected])
  useEffect(()=>{
    const host=view.current
    if (!host || lightweight) return
    const abort=new AbortController()
    let instance: ReturnType<typeof createBench> | undefined
    const fallback=()=>{
      if(abort.signal.aborted) return
      abort.abort()
      instance?.dispose();instance=undefined;engine.current=undefined;setStatus('fallback')
    }
    const load=async()=>{
      try {
        const [response,{createBench}]=await Promise.all([
          fetch('/simulation-labs/'+spec.id+'.json',{signal:abort.signal}),
          import('./benchRenderer'),
        ])
        if(!response.ok) throw Error('Laboratory layout unavailable')
        const layout:Layout=await response.json()
        if(layout.id!==spec.id || layout.slots.length!==spec.slots.length || layout.paths?.length!==layout.links.length) throw Error('Incorrect laboratory layout')
        if(abort.signal.aborted)return
        setLegend(layout.pathLegend + (['protection','coordination'].includes(layout.kind)
          ? ' Raised contacts indicate an interrupted branch in the selected scenario.'
          : ['power','stages','thermal','branches','conversion'].includes(layout.kind)
            ? ' Arrows indicate transfer direction. Their speed is illustrative.' : ''))
        instance=createBench(host,layout,Array.from(host.querySelectorAll<HTMLElement>('.bench-callout')),select,fallback)
        engine.current=instance
        const state=current.current
        instance.update(state.values,state.metrics,state.selected,state.time)
        await instance.load(abort.signal)
        if (!abort.signal.aborted && instance) setStatus('ready')
      } catch {fallback()}
    }
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();void load()}
    },{rootMargin:'180px'})
    observer.observe(host)
    return ()=>{observer.disconnect();abort.abort();instance?.dispose();engine.current=undefined}
  },[spec,lightweight,revision])
  useEffect(()=>{
    if(!expanded)return
    const onExit=()=>{if(!document.fullscreenElement) expand(false)}
    const key=(e:KeyboardEvent)=>{
      if(e.key!=='Escape' || document.querySelector('[aria-modal="true"]')) return
      if(document.fullscreenElement) void document.exitFullscreen().catch(()=>{})
      expand(false)
    }
    document.addEventListener('fullscreenchange',onExit)
    window.addEventListener('keydown',key)
    return ()=>{window.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',onExit)}
  },[expanded])
  useEffect(()=>{engine.current?.preset(false)},[resetNumber])
  useEffect(()=>{engine.current?.setQuality(graphics)},[graphics,status])
  useEffect(()=>{engine.current?.setPageScroll(pageScroll)},[pageScroll,status])
  const station=spec.slots[selected]
  const read=station && stationState(spec,selected,values,metrics)
  const reading=read?.reading
  const tutor=useMemo(()=>station ? {kind:'equipment' as const,asset:'bench-'+spec.id,id:station.id,
    label:station.title,description:station.description,pose:'assembled' as const,reading}:undefined,[spec.id,station,reading])
  useTutorContext(tutor)
  useTutorContext({kind:'viewer',port:{
    asset:'bench-'+spec.id,parts:spec.slots.map(slot=>({id:slot.id,label:slot.title})),
    camera:status==='ready',views:[],isolate:false,
    run(action){
      if(action.action==='reset') engine.current?.preset(false)
      else if(action.action==='highlight') select(spec.slots.findIndex(slot=>slot.id===action.target))
      view.current?.scrollIntoView({block:'nearest'})
    },
  }})
  function toggleExpanded(){
    if(expanded && document.fullscreenElement) void document.exitFullscreen().catch(()=>{})
    else if(!expanded && document.fullscreenEnabled) {
      const workspace=view.current?.closest<HTMLElement>('.bench-workspace')
      void workspace?.requestFullscreen().catch(()=>{})
    }
    expand(!expanded)
  }
  function toggleMode(){
    if(lightweight || status==='fallback') {setLightweight(false);setStatus('loading');retry(n=>n+1)}
    else {setLightweight(true);setStatus('fallback')}
  }
  return <section id="equipment-bench" className={'simulation-bench'+(expanded?' bench-expanded':'')} aria-label={spec.title+' equipment bench'}>
    <div className="bench-bar"><strong><Box aria-hidden="true" size={16}/> Equipment bench</strong><div>
      <button type="button" disabled={status!=='ready'} onClick={()=>engine.current?.preset(false)} aria-label="Reset bench camera" title="Isometric view"><RotateCcw aria-hidden="true" size={16}/></button>
      <button type="button" disabled={status!=='ready'} onClick={()=>engine.current?.preset(true)} aria-label="Top view" title="Top view"><Scan aria-hidden="true" size={16}/></button>
      <button type="button" onClick={toggleExpanded} aria-pressed={expanded} aria-label={expanded?'Reduce bench':'Expand bench'}>{expanded?<Minimize2 aria-hidden="true" size={16}/>:<Maximize2 aria-hidden="true" size={16}/>}</button>
    </div></div>
    <div className="bench-view" ref={view} data-status={status}>
      {status==='fallback' && <img src={'/simulation-labs/'+spec.id+'.webp'} alt={'Default equipment arrangement for '+spec.title} />}
      {status==='loading' && <span className="bench-status" role="status">Loading equipment…<progress aria-label="Equipment loading" /></span>}
      <svg aria-hidden="true" className="bench-leader"><line /></svg>
      {spec.slots.map((slot,i)=><span key={slot.id} className="bench-callout" hidden={status!=='ready'||selected!==i}>{slot.title}</span>)}
    </div>
    <div className="bench-details">
      <label>Inspect station <select value={selected} onChange={e=>select(Number(e.target.value))}>
        <option value={-1}>Overview</option>{spec.slots.map((s,i)=><option key={s.id} value={i}>{s.title}</option>)}
      </select></label>
      <button type="button" className="text-link" onClick={toggleMode}>{status==='fallback'?'Load interactive 3D':'Use lightweight view'}</button>
      {status!=='fallback' && <div className="viewer-preferences">
        <ViewerQualityControl value={graphics} change={setGraphics} />
        <button type="button" className="button secondary viewer-touch-scroll" disabled={status!=='ready'}
          aria-pressed={pageScroll} onClick={()=>setPageScroll(value=>!value)}>Scroll over model</button>
        <details>
          <summary>Camera controls</summary>
          <div className="viewer-camera-alternatives">
            {([['orbit','Rotate'],['pan','Pan across'],['zoom-in','Zoom in'],['zoom-out','Zoom out']] as const).map(([action,label])=>
              <button key={action} type="button" className="button secondary" disabled={status!=='ready'}
                onClick={()=>engine.current?.moveCamera(action)}>{label}</button>)}
          </div>
        </details>
      </div>}
      <p>{station ? <><strong>{station.title}</strong> · {station.description} {reading && <output>{reading}</output>}</> :
        status==='fallback'?'Default studio view. Use the controls and scientific diagram below to follow the current experiment.':legend+(spec.slots.some(s=>s.assets.includes('wind-energy-systems')) ? ' Rotor motion is illustrative.' : '')}</p>
      {station && <AskTutorLink component={station.title}/>}
    </div>
  </section>
}
