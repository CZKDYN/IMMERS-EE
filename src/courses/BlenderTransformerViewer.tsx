import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Blend, Eye, EyeOff, Maximize, Minimize, Moon, PanelTop, Pause, Play, RotateCcw, Sun } from 'lucide-react'
import {
  componentInPose, defaultTransformerPart, loadTransformerManifest, resolveTransformerSelection, transformerAssetPath,
  type TransformerManifest, type TransformerPart, type TransformerPose,
} from './transformerAsset'
import {
  createTransformerScene, transformerCameraActions, TransformerWebGLError,
  type Playback, type TransformerScene, type ViewerLighting,
} from './transformerScene'
import './transformer.css'

const poses = [{ id: 'assembled', label: 'Assembled', Icon: PanelTop }, { id: 'exploded', label: 'Exploded', Icon: Blend },
  { id: 'cutaway', label: 'Cutaway', Icon: PanelTop }] as const
type LoadState = 'waiting' | 'ready' | 'fallback' | 'error'

export default function BlenderTransformerViewer({ diagram }: { diagram: (selected: string) => ReactNode }) {
  const inspector = useRef<HTMLElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const renderer = useRef<TransformerScene | null>(null)
  const animatePose = useRef(false)
  const [near, setNear] = useState(false)
  const [manifest, setManifest] = useState<TransformerManifest>()
  const [loadState, setLoadState] = useState<LoadState>('waiting')
  const [progress, setProgress] = useState(0)
  const [pose, setPose] = useState<TransformerPose>('assembled')
  const [selected, select] = useState('main_tank')
  const [theme, setTheme] = useState<ViewerLighting>('studio')
  const [labelsShown, setLabelsShown] = useState(true)
  const [playback, setPlayback] = useState<Playback>('idle')
  const [nativeFullscreen, setNativeFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const open = nativeFullscreen || expanded
  const ready = loadState === 'ready'

  useEffect(() => {
    const target = inspector.current
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect() }
    }, { rootMargin: '520px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!near) return
    const abort = new AbortController()
    loadTransformerManifest(abort.signal).then(setManifest).catch(() => {
      if (!abort.signal.aborted) setLoadState('error')
    })
    return () => abort.abort()
  }, [near])

  useEffect(() => {
    if (!manifest || !host.current || !labels.current) return
    const abort = new AbortController()
    createTransformerScene({ host: host.current, labels: labels.current, manifest, signal: abort.signal,
      progress: setProgress, select, playback: setPlayback, contextLost: () => setLoadState('fallback') })
      .then(scene => {
        if (abort.signal.aborted) { scene.dispose(); return }
        renderer.current = scene
        setLoadState('ready')
      }).catch(error => {
        if (!abort.signal.aborted) setLoadState(error instanceof TransformerWebGLError ? 'fallback' : 'error')
      })
    return () => {
      abort.abort()
      renderer.current?.dispose()
      renderer.current = null
    }
  }, [manifest])

  useEffect(() => { if (ready) renderer.current?.setPose(pose, animatePose.current) }, [pose, ready])
  useEffect(() => { if (ready) renderer.current?.setSelected(selected) }, [selected, ready])
  useEffect(() => { if (ready) renderer.current?.setLabels(labelsShown) }, [labelsShown, ready])
  useEffect(() => { if (ready) renderer.current?.setLighting(theme) }, [theme, ready])

  useEffect(() => {
    function syncFullscreen() { setNativeFullscreen(document.fullscreenElement === inspector.current) }
    function escape(event: KeyboardEvent) { if (event.key === 'Escape') setExpanded(false) }
    document.addEventListener('fullscreenchange', syncFullscreen)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen)
      document.removeEventListener('keydown', escape)
    }
  }, [])

  async function toggleFullscreen() {
    if (expanded) { setExpanded(false); return }
    if (nativeFullscreen) { await document.exitFullscreen(); return }
    try {
      if (!inspector.current?.requestFullscreen) { setExpanded(true); return }
      await inspector.current.requestFullscreen()
    } catch {
      setExpanded(true)
    }
  }

  function choosePose(next: TransformerPose, explicitPlayback = false) {
    animatePose.current = explicitPlayback || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPose(next)
    select(manifest && componentInPose(manifest, selected, next) || defaultTransformerPart(next))
  }

  function choosePart(id: string) {
    if (!manifest) return
    const next = resolveTransformerSelection(manifest, id, pose)
    animatePose.current = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPose(next.pose)
    select(next.component)
  }

  function togglePlayback() {
    if (playback === 'playing') renderer.current?.pause()
    else if (playback === 'paused') renderer.current?.resume()
    else if (pose === 'exploded') renderer.current?.replay()
    else choosePose('exploded', true)
  }

  const part = manifest?.components.find(component => component.componentId === selected)
  const visibleParts = new Set(manifest?.states[pose].visibleComponentIds)
  const replaced = new Set(manifest?.components.filter(component => visibleParts.has(component.componentId))
    .map(component => component.variantOf))
  const groups = new Map<string, TransformerPart[]>()
  for (const component of manifest?.components ?? []) {
    if (component.variantOf ? !visibleParts.has(component.componentId) : replaced.has(component.componentId)) continue
    const group = groups.get(component.groupLabel) ?? []
    group.push(component)
    groups.set(component.groupLabel, group)
  }
  const showPreview = loadState === 'fallback' || loadState === 'error'

  return <>
    <section ref={inspector} className={`transformer-inspector${expanded ? ' transformer-expanded' : ''}`}
      data-lighting={theme} data-pose={pose} aria-label="Transformer viewer">
      <div className="transformer-toolbar">
        <div className="transformer-pose-controls" role="group" aria-label="Visualization state">
          {poses.map(({ id, label, Icon }) => <button type="button" key={id} aria-pressed={pose === id}
            disabled={!manifest && id !== 'assembled'} onClick={() => choosePose(id)}><Icon size={15} aria-hidden="true" />{label}</button>)}
        </div>
        <div className="transformer-view-controls" role="group" aria-label="Viewer display">
          {!showPreview && <button type="button" aria-label={theme === 'studio' ? 'Use dark viewer' : 'Use studio viewer'}
            title={theme === 'studio' ? 'Use dark viewer' : 'Use studio viewer'} onClick={() => setTheme(theme === 'studio' ? 'dark' : 'studio')}>
            {theme === 'studio' ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}</button>}
          {ready && <button type="button" aria-label="Labels" aria-pressed={labelsShown} title={labelsShown ? 'Hide labels' : 'Show labels'}
            onClick={() => setLabelsShown(!labelsShown)}>{labelsShown ? <Eye size={17} aria-hidden="true" /> : <EyeOff size={17} aria-hidden="true" />}</button>}
          <button type="button" aria-label={open ? 'Exit fullscreen' : 'Fullscreen'} title={open ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => void toggleFullscreen()}>{open ? <Minimize size={17} aria-hidden="true" /> : <Maximize size={17} aria-hidden="true" />}</button>
        </div>
      </div>
      <div className="machine-stage transformer-stage">
        <div ref={host} className="transformer-canvas" />
        <div ref={labels} className="transformer-callouts" role="group" aria-label="Component callouts" />
        {loadState === 'waiting' && <div className="transformer-loading" role="status">
          <span>{near ? 'Loading transformer model' : 'Transformer model'}</span>
          {near && <><progress aria-label="Model loading progress" max="100" value={progress} /><span>{progress}%</span></>}
        </div>}
        {showPreview && <div className="transformer-preview">
          <img src={transformerAssetPath + (manifest?.states[pose].preview ?? 'transformer-assembled.webp')}
            alt={`${pose[0].toUpperCase() + pose.slice(1)} view of the transformer`} />
          <span role="status">{loadState === 'fallback' ? '3D unavailable. Showing a studio preview.' : 'The 3D model could not load. Showing a studio preview.'}</span>
        </div>}
      </div>
      {ready && <div className="transformer-camera-tools machine-tools" role="group" aria-label="Camera and animation">
        {transformerCameraActions.map(command => <button className="button secondary" key={command} type="button"
          onClick={() => renderer.current?.moveCamera(command)}>{command === 'Reset camera' && <RotateCcw size={13} aria-hidden="true" />}{command}</button>)}
        {pose !== 'cutaway' && <button className="button secondary transformer-play" type="button" onClick={togglePlayback}>
          {playback === 'playing' ? <><Pause size={14} aria-hidden="true" />Pause assembly animation</> :
            <><Play size={14} aria-hidden="true" />Play assembly animation</>}</button>}
      </div>}
      {manifest && <div className="transformer-info">
        <label className="machine-part">Component <select aria-label="Component" value={selected} onChange={event => choosePart(event.target.value)}>
          {[...groups].map(([group, components]) => <optgroup key={group} label={group}>
            {components.map(component => <option key={component.componentId} value={component.componentId}>{component.educationalLabel}</option>)}
          </optgroup>)}
        </select></label>
        {part && <div className="transformer-description" aria-live="polite">
          <strong>{part.educationalLabel}</strong>
          <p>{part.description}</p>
        </div>}
      </div>}
    </section>
    {diagram(part?.educationalLabel ?? 'Main oil tank')}
  </>
}
