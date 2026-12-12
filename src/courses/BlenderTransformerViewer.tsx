import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Blend, Crosshair, Eye, EyeOff, Maximize, Minimize, Moon, PanelTop, Pause, Play, RotateCcw, Sun } from 'lucide-react'
import {
  componentInPose, xrayParts, type Inspection, defaultTransformerPart, loadTransformerManifest, operationInPose, resolveTransformerSelection, transformerAssetPath,
  type TransformerManifest, type TransformerPart, type TransformerPose,
} from './transformerAsset'
import {
  createTransformerScene, transformerCameraActions, TransformerWebGLError,
  type Playback, type TransformerScene, type ViewerLighting,
} from './transformerScene'
import './transformer.css'
import type { InstrumentScreenMount, InstrumentScreenReading } from './instrumentScreen'
import AskTutorLink from '../tutor/AskTutorLink'
import { useTutorContext } from '../tutor/lessonContext'
import { useStoredState } from '../storage'
import ViewerQualityControl from '../ViewerQualityControl'
import type { ViewerQuality } from '../viewerQuality'

const poses = [{ id: 'assembled', label: 'Assembled', Icon: PanelTop }, { id: 'exploded', label: 'Exploded', Icon: Blend },
  { id: 'cutaway', label: 'Cutaway', Icon: PanelTop }] as const
type LoadState = 'waiting' | 'ready' | 'fallback' | 'error'

export type EquipmentViewerAsset = {
  base: string
  manifest: string
  equipmentName: string
  viewerLabel: string
  preview: string
  defaultParts: Record<TransformerPose, string>
  defaultLabel?: string
  initialPose?: TransformerPose
  screenMount?: InstrumentScreenMount
}
type AssetViewerProps = {
  diagram?: (selected: string, pose: TransformerPose) => ReactNode
  asset?: EquipmentViewerAsset
  initialPart?: string
  selectionRequest?: { id: string } | null
  onPart?: (id: string) => void
  requestedPose?: TransformerPose
  onPoseChange?: (pose: TransformerPose) => void
  operationSample?: { seconds: number; visible: readonly string[]; rotationsX?: Readonly<Record<string, number>> }
  screenReading?: InstrumentScreenReading
  assessment?: { locked: boolean; choice?: string; reveal?: string; onChoose: (id: string) => void }
}

export default function BlenderTransformerViewer({ diagram, asset, initialPart, selectionRequest, onPart,
  requestedPose, onPoseChange, operationSample, screenReading, assessment }: AssetViewerProps) {
  const inspector = useRef<HTMLElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const renderer = useRef<TransformerScene | null>(null)
  const assessmentState = useRef(assessment)
  const animatePose = useRef(false)
  const processedRequest = useRef<AssetViewerProps['selectionRequest']>(null)
  const processedPose = useRef(requestedPose)
  const [near, setNear] = useState(false)
  const [manifest, setManifest] = useState<TransformerManifest>()
  const [loadState, setLoadState] = useState<LoadState>('waiting')
  const [progress, setProgress] = useState(0)
  const [graphics, setGraphics] = useStoredState<ViewerQuality>('immersee.graphics-quality', 'auto')
  const [pageScroll, setPageScroll] = useState(false)
  const [previewOnly, setPreviewOnly] = useState(false)
  const [attempt, retry] = useState(0)
  const [manifestAttempt, retryManifest] = useState(0)
  const [inspection, setInspection] = useState<Inspection>('normal')
  const [pose, setPose] = useState<TransformerPose>(requestedPose ?? asset?.initialPose ?? 'assembled')
  const [selected, select] = useState(assessment ? '' : initialPart ?? asset?.defaultParts[pose] ?? 'main_tank')
  const [theme, setTheme] = useState<ViewerLighting>('studio')
  const [labelsShown, setLabelsShown] = useState(true)
  const [selectedLabelOnly, setSelectedLabelOnly] = useState(false)
  const [playback, setPlayback] = useState<Playback>('idle')
  const [operating, setOperating] = useState<'off' | 'playing' | 'paused'>('off')
  const [nativeFullscreen, setNativeFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const open = nativeFullscreen || expanded
  const ready = loadState === 'ready'
  const base = asset?.base ?? transformerAssetPath
  const manifestName = asset?.manifest ?? 'transformer-components.json'
  const equipmentName = asset?.equipmentName ?? 'transformer'
  const selectedPart = manifest?.components.find(component => component.componentId === selected)
  const canXray = !!manifest && pose === 'assembled' && xrayParts(manifest).length > 0
  const activeInspection = !ready || assessment || (inspection === 'xray' && !canXray) ? 'normal' : inspection
  const operation = manifest?.operation
  const canOperate = operationInPose(operation, pose)
  const shownSelection = selectedPart?.visibleWhenOperating && operationSample &&
    (!canOperate || !operationSample.visible.includes(selected))
    ? (asset?.defaultParts[pose] ?? defaultTransformerPart(pose)) : selected

  useEffect(() => { assessmentState.current = assessment }, [assessment])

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
    loadTransformerManifest(abort.signal, base, manifestName).then(setManifest).catch(() => {
      if (!abort.signal.aborted) setLoadState('error')
    })
    return () => abort.abort()
  }, [near, base, manifestName, manifestAttempt])

  useEffect(() => {
    if (!manifest || !host.current || !labels.current || previewOnly) return
    const abort = new AbortController()
    createTransformerScene({ host: host.current, labels: labels.current, manifest, signal: abort.signal,
      progress: setProgress, select: id => {
        if (assessmentState.current?.locked) return
        select(id)
        assessmentState.current?.onChoose(id)
      }, playback: setPlayback, contextLost: () => setLoadState('fallback'), base,
      canvasLabel: asset ? `Interactive ${equipmentName}` : undefined, screenMount: asset?.screenMount })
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
  }, [asset, base, equipmentName, manifest, previewOnly, attempt])

  useEffect(() => { if (ready) renderer.current?.setPose(pose, animatePose.current) }, [pose, ready])
  useEffect(() => { if (ready) renderer.current?.setQuality(graphics) }, [graphics, ready])
  useEffect(() => { if (ready) renderer.current?.setPageScroll(pageScroll) }, [pageScroll, ready])
  const highlight = assessment ? assessment.reveal ?? assessment.choice ?? '' : shownSelection
  useEffect(() => { if (ready) renderer.current?.setSelected(highlight) }, [highlight, ready])
  useEffect(() => { renderer.current?.setInspection(activeInspection) }, [activeInspection, ready])
  const labelsVisible = labelsShown && !assessment
  useEffect(() => {
    if (ready) renderer.current?.setLabels(labelsVisible ? selectedLabelOnly ? 'selected' : 'all' : 'off')
  }, [labelsVisible, ready, selectedLabelOnly])
  useEffect(() => { if (ready) renderer.current?.setLighting(theme) }, [theme, ready])
  useEffect(() => { if (ready) renderer.current?.setOperating(operating) }, [operating, ready])
  useEffect(() => {
    if (ready && screenReading) renderer.current?.setScreen(screenReading)
  }, [ready, screenReading])
  useEffect(() => {
    if (ready && operationSample) {
      renderer.current?.sampleOperation(operationSample.seconds, operationSample.visible, operationSample.rotationsX)
    }
  }, [operationSample, pose, ready])
  useEffect(() => { if (manifest) onPart?.(shownSelection) }, [manifest, onPart, shownSelection])

  useEffect(() => {
    if (!requestedPose || processedPose.current === requestedPose) return
    const frame = requestAnimationFrame(() => {
      processedPose.current = requestedPose
      animatePose.current = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setPose(requestedPose)
      select(current => (manifest && componentInPose(manifest, current, requestedPose)) ??
        asset?.defaultParts[requestedPose] ?? defaultTransformerPart(requestedPose))
    })
    return () => cancelAnimationFrame(frame)
  }, [asset, manifest, requestedPose])

  useEffect(() => {
    if (!selectionRequest || !manifest || processedRequest.current === selectionRequest) return
    const frame = requestAnimationFrame(() => {
      processedRequest.current = selectionRequest
      const next = resolveTransformerSelection(manifest, selectionRequest.id, pose)
      animatePose.current = false
      if (next.pose !== pose) setOperating('off')
      setPose(next.pose)
      select(next.component)
    })
    return () => cancelAnimationFrame(frame)
  }, [manifest, pose, selectionRequest])

  useEffect(() => {
    function syncFullscreen() { setNativeFullscreen(document.fullscreenElement === inspector.current) }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog:modal')) setExpanded(false)
    }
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
    setInspection('normal')
    onPoseChange?.(next)
    if (!operationInPose(operation, next)) setOperating('off')
    select(manifest && componentInPose(manifest, shownSelection, next) || asset?.defaultParts[next] || defaultTransformerPart(next))
  }

  function choosePart(id: string) {
    if (!manifest) return
    if (assessment) {
      if (assessment.locked) return
      select(id)
      assessment.onChoose(id)
      return
    }
    if (operationInPose(operation, pose) && (operationSample?.visible ??
      (operating === 'off' ? [] : operation.visibility)).includes(id)) {
      select(id)
      return
    }
    if (activeInspection === 'xray' && manifest.states.assembled.visibleComponentIds.includes(id)) {
      select(id)
      return
    }
    const next = resolveTransformerSelection(manifest, id, pose)
    animatePose.current = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPose(next.pose)
    onPoseChange?.(next.pose)
    if (!operationInPose(operation, next.pose)) setOperating('off')
    select(next.component)
  }

  function toggleOperation() {
    if (!manifest?.operation) return
    if (operating === 'playing') { setOperating('paused'); return }
    if (!canOperate) choosePose(manifest.operation.state)
    setOperating('playing')
  }

  function resetEquipment() {
    choosePose(asset?.initialPose ?? 'assembled')
    setOperating('off')
    setLabelsShown(true)
    setSelectedLabelOnly(false)
    setTheme('studio')
    renderer.current?.moveCamera('Reset camera')
  }

  function togglePlayback() {
    if (playback === 'playing') renderer.current?.pause()
    else if (playback === 'paused') renderer.current?.resume()
    else if (pose === 'exploded') renderer.current?.replay()
    else choosePose('exploded', true)
  }

  const part = shownSelection === selected ? selectedPart : manifest?.components.find(component => component.componentId === shownSelection)
  const screenText = screenReading && [screenReading.caption, screenReading.value].filter(Boolean).join(' · ')
  const assetId = base.split('/').filter(Boolean).at(-1) ?? 'transformer'
  const tutorPart = useMemo(() => part && !assessment ? {
    kind: 'equipment' as const, asset: assetId, id: part.componentId, label: part.educationalLabel,
    description: part.description, pose, reading: screenText, inspection: activeInspection === 'normal' ? undefined : activeInspection,
  } : undefined, [part, assessment, pose, screenText, assetId, activeInspection])
  useTutorContext(tutorPart)
  const visibleParts = new Set(manifest?.states[pose].visibleComponentIds)
  const replaced = new Set(manifest?.components.filter(component => visibleParts.has(component.componentId))
    .map(component => component.variantOf))
  const groups = new Map<string, TransformerPart[]>()
  for (const component of manifest?.components ?? []) {
    if (assessment && !visibleParts.has(component.componentId)) continue
    if (component.visibleWhenOperating && (!canOperate || (operationSample ?
      !operationSample.visible.includes(component.componentId) : operating === 'off'))) continue
    if (component.variantOf ? !visibleParts.has(component.componentId) : replaced.has(component.componentId)) continue
    const group = groups.get(component.groupLabel) ?? []
    group.push(component)
    groups.set(component.groupLabel, group)
  }
  const [focus, requestFocus] = useState<{ id: string }>()
  useEffect(() => {
    if (focus && ready && focus.id === shownSelection) renderer.current?.focusPart(focus.id)
  }, [focus, ready, shownSelection])
  useTutorContext(!assessment && manifest && part ? { kind: 'viewer', port: {
    asset: assetId,
    parts: [...groups.values()].flat().filter(p => !p.visibleWhenOperating).map(p => ({ id: p.componentId, label: p.educationalLabel })),
    views: poses.map(p => p.id),
    camera: ready, isolate: ready,
    operation: ready && !operationSample ? operation?.description : undefined,
    playback: operating === 'off' ? playback : operating,
    run(command) {
      if (command.action === 'reset') renderer.current?.moveCamera('Reset camera')
      else if (command.action === 'operation') toggleOperation()
      else if (command.action === 'view') choosePose(command.target as TransformerPose)
      else {
        const next = resolveTransformerSelection(manifest, command.target, pose)
        animatePose.current = false
        if (next.pose !== pose) { setOperating('off'); onPoseChange?.(next.pose) }
        setPose(next.pose)
        select(next.component)
        setInspection(command.action === 'isolate' ? 'isolated' : 'normal')
        setLabelsShown(true)
        requestFocus(command.action === 'focus' ? { id: next.component } : undefined)
      }
      inspector.current?.scrollIntoView({ block: 'nearest' })
    },
  }} : undefined)
  const showPreview = previewOnly || loadState === 'fallback' || loadState === 'error'
  function changeRenderMode() {
    if (showPreview) {
      setPreviewOnly(false)
      setLoadState('waiting')
      setProgress(0)
      if (manifest) retry(value => value + 1)
      else retryManifest(value => value + 1)
    } else {
      setPreviewOnly(true)
      setLoadState('waiting')
    }
  }

  return <>
    <section ref={inspector} className={`transformer-inspector${expanded ? ' transformer-expanded' : ''}`}
      data-lighting={theme} data-pose={pose} data-assessment={assessment ? 'true' : undefined}
      aria-label={asset?.viewerLabel ?? 'Transformer viewer'}>
      <div className="transformer-toolbar">
        <div className="transformer-pose-controls" role="group" aria-label="Visualization state">
          {!assessment && poses.map(({ id, label, Icon }) => <button type="button" key={id} aria-pressed={pose === id}
            disabled={!manifest && id !== 'assembled'} onClick={() => choosePose(id)}><Icon size={15} aria-hidden="true" />{label}</button>)}
        </div>
        <div className="transformer-view-controls" role="group" aria-label="Viewer display">
          {!showPreview && <button type="button" aria-label={theme === 'studio' ? 'Use dark viewer' : 'Use studio viewer'}
            title={theme === 'studio' ? 'Use dark viewer' : 'Use studio viewer'} onClick={() => setTheme(theme === 'studio' ? 'dark' : 'studio')}>
            {theme === 'studio' ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}</button>}
          {!assessment && !showPreview && <button type="button" disabled={!ready} aria-label="Labels" aria-pressed={labelsShown} title={labelsShown ? 'Hide labels' : 'Show labels'}
            onClick={() => setLabelsShown(!labelsShown)}>{labelsShown ? <Eye size={17} aria-hidden="true" /> : <EyeOff size={17} aria-hidden="true" />}</button>}
          {!assessment && !showPreview && <button type="button" disabled={!ready} aria-label="Selected label only" aria-pressed={selectedLabelOnly && labelsShown}
            title={selectedLabelOnly && labelsShown ? 'Show all available callouts' : 'Show the selected component label'}
            onClick={() => { setSelectedLabelOnly(!selectedLabelOnly || !labelsShown); setLabelsShown(true) }}>
            <Crosshair size={17} aria-hidden="true" />
          </button>}
          <button type="button" aria-label={open ? 'Exit fullscreen' : 'Fullscreen'} title={open ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => void toggleFullscreen()}>{open ? <Minimize size={17} aria-hidden="true" /> : <Maximize size={17} aria-hidden="true" />}</button>
        </div>
      </div>
      <div className="machine-stage transformer-stage">
        <div ref={host} className="transformer-canvas" />
        <div ref={labels} className="transformer-callouts" role="group" aria-label="Component callouts" />
        {loadState === 'waiting' && !showPreview && <div className="transformer-loading" role="status">
          <span>{near ? `Loading ${equipmentName} model` : `${equipmentName} model`}</span>
          {near && <><progress aria-label="Model loading progress" max="100" value={progress} /><span>{progress}%</span></>}
        </div>}
        {showPreview && <div className="transformer-preview">
          <img src={base + (manifest?.states[pose].preview ?? asset?.preview ?? 'transformer-assembled.webp')}
            alt={`${pose[0].toUpperCase() + pose.slice(1)} view of the ${equipmentName}`} />
          <span role="status">{previewOnly ? 'Showing a studio preview.' : loadState === 'fallback' ? '3D unavailable. Showing a studio preview.' : 'The 3D model could not load. Showing a studio preview.'}</span>
        </div>}
      </div>
      {!showPreview && <div className="transformer-camera-tools machine-tools" role="group" aria-label="Camera and animation">
        {transformerCameraActions.map(command => <button className="button secondary" key={command} type="button" disabled={!ready}
          title={command} onClick={() => renderer.current?.moveCamera(command)}>
          {command === 'Reset camera' && <RotateCcw size={13} aria-hidden="true" />}{command}
        </button>)}
        {!assessment && pose !== 'cutaway' && <button className="button secondary transformer-play" type="button" disabled={!ready} onClick={togglePlayback}>
          {playback === 'playing' ? <><Pause size={14} aria-hidden="true" />Pause assembly animation</> :
            <><Play size={14} aria-hidden="true" />Play assembly animation</>}</button>}
        {!assessment && manifest?.operation && !operationSample && <button className="button secondary transformer-play" type="button" disabled={!ready} onClick={toggleOperation}>
          {operating === 'playing' ? <><Pause size={14} aria-hidden="true" />Pause operating animation</> :
            <><Play size={14} aria-hidden="true" />Play operating animation</>}</button>}
        {!assessment && asset && <button className="button secondary" type="button" disabled={!ready} onClick={resetEquipment} aria-label="Reset model controls and camera">
          <RotateCcw size={14} aria-hidden="true" />Reset viewer</button>}
      </div>}
      {!assessment && <div className="viewer-preferences">
        {!showPreview && <ViewerQualityControl value={graphics} change={setGraphics} />}
        {!showPreview && <button type="button" className="button secondary viewer-touch-scroll" disabled={!ready}
          aria-pressed={pageScroll} onClick={() => setPageScroll(value => !value)}>Scroll over model</button>}
        <button type="button" className="button secondary" onClick={changeRenderMode}
          disabled={!showPreview && !near}>{showPreview ? 'Load interactive 3D' : 'Use studio preview'}</button>
      </div>}
      {!showPreview && !assessment && <div className="transformer-inspection-modes" role="group" aria-label="Component inspection">
        <button type="button" className="button secondary" disabled={!ready || !part} aria-pressed={activeInspection === 'isolated'}
          onClick={() => setInspection(activeInspection === 'isolated' ? 'normal' : 'isolated')}>Isolate component</button>
        {canXray && <button type="button" className="button secondary" disabled={!ready} aria-pressed={activeInspection === 'xray'}
          onClick={() => setInspection(activeInspection === 'xray' ? 'normal' : 'xray')}>X-ray enclosure</button>}
      </div>}
      {manifest && <div className="transformer-info">
        <label className="machine-part">Component <select aria-label="Component" value={assessment ? assessment.choice ?? '' : shownSelection} disabled={assessment?.locked} onChange={event => choosePart(event.target.value)}>
          {assessment && <option value="" disabled>Choose a visible component</option>}
          {[...groups].map(([group, components]) => <optgroup key={group} label={group}>
            {components.map(component => <option key={component.componentId} value={component.componentId}>{component.educationalLabel}</option>)}
          </optgroup>)}
        </select></label>
        {!assessment && part && <div className="transformer-description" aria-live="polite">
          <strong>{part.educationalLabel}</strong>
          <p>{part.description}</p>
          <AskTutorLink component={part.componentId} />
        </div>}
        {assessment?.reveal && <p className="transformer-description">
          <strong>Expected component</strong>
          {manifest.components.find(component => component.componentId === assessment.reveal)?.educationalLabel}
        </p>}
      </div>}
    </section>
    {manifest?.operation && (operating !== 'off' || operationSample) && <p className="equipment-operation-note">{manifest.operation.description}</p>}
    {diagram?.(part?.educationalLabel ?? asset?.defaultLabel ?? 'Main oil tank', pose)}
  </>
}
