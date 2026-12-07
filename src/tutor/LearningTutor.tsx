import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Maximize2, Minimize2, MessageCircleQuestion, X } from 'lucide-react'
import { useStoredState } from '../storage'
import { createTutorContextStore, TutorLessonContext, type TutorPrompt } from './lessonContext'
import './embedded.css'

const EmbeddedConversation = lazy(() => import('./EmbeddedConversation'))
const wideScreen = '(min-width: 1200px)'
const minWidth = 360
const maxWidth = 500

export type TutorModule = { lesson: string; title: string; category?: string; lab?: string }

export default function LearningTutor({ module, children }: { module: TutorModule; children: ReactNode }) {
  const [store] = useState(createTutorContextStore)
  const [wide, setWide] = useState(() => matchMedia(wideScreen).matches)
  const [expanded, setExpanded] = useStoredState('immersee.tutor.desktop-visible', true)
  const [drawer, setDrawer] = useState(false)
  const [loaded, load] = useState(wide && expanded)
  const [width, setWidth] = useState<number>()
  const [readingMode, setReadingMode] = useState(false)
  const [prompt, setPrompt] = useState<TutorPrompt>()
  const [focusRequest, requestFocus] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const drag = useRef<{ x: number; width: number }>(null)
  const fallbackFocus = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)
  const visible = wide ? expanded : drawer
  const resize = (value: number) => setWidth(Math.min(maxWidth, Math.max(minWidth, Math.round(value))))
  const open = useCallback((draft?: TutorPrompt) => {
    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (draft?.question) setPrompt({ ...draft })
    if (wide) setExpanded(true)
    else setDrawer(true)
    load(true)
    requestFocus(value => value + 1)
  }, [wide, setExpanded])
  const closeDrawer = useCallback(() => setDrawer(false), [])
  const close = useCallback(() => {
    if (wide) setExpanded(false)
    else setDrawer(false)
    requestAnimationFrame(() => {
      const target = restoreFocus.current
      if (target?.isConnected && target.getClientRects().length) target.focus({ preventScroll: true })
      else fallbackFocus.current?.focus({ preventScroll: true })
    })
  }, [wide, setExpanded])

  useEffect(() => {
    const query = matchMedia(wideScreen)
    const change = () => { setWide(query.matches); setDrawer(false); if (query.matches && expanded) load(true) }
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [expanded])
  useEffect(() => {
    const panel = dialog.current
    if (!panel) return
    if (panel.matches(':modal')) panel.close()
    else panel.removeAttribute('open')
    if (!visible) return
    if (wide) panel.setAttribute('open', '')
    else panel.showModal()
  }, [visible, wide])
  useEffect(() => {
    const viewport = window.visualViewport
    const panel = dialog.current
    if (!drawer || wide || !viewport || !panel) return
    const update = () => {
      panel.style.setProperty('--tutor-viewport', viewport.height + 'px')
      panel.style.setProperty('--tutor-keyboard-offset', Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px')
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      panel.style.removeProperty('--tutor-viewport')
      panel.style.removeProperty('--tutor-keyboard-offset')
    }
  }, [drawer, wide])

  return <TutorLessonContext.Provider value={{ store, open }}>
    <div className="embedded-workspace" data-tutor-module={module.lab ?? module.lesson}
      data-dock={wide && expanded ? 'open' : undefined}
      data-reading={readingMode ? 'true' : undefined}
      style={width === undefined ? undefined : { '--tutor-width': width + 'px' } as CSSProperties}>
      <div className="embedded-learning">{children}</div>
      {wide && expanded && !readingMode && <div className="embedded-divider" role="separator" aria-orientation="vertical"
        aria-label="Resize Tutor workspace" aria-controls="embedded-tutor" tabIndex={0}
        aria-valuemin={minWidth} aria-valuemax={maxWidth} aria-valuenow={width ?? 400}
        onFocus={() => { if (width === undefined && dialog.current) resize(dialog.current.offsetWidth) }}
        onPointerDown={event => {
          if (event.button !== 0 || !dialog.current) return
          drag.current = { x: event.clientX, width: dialog.current.offsetWidth }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          if (drag.current) resize(drag.current.width + drag.current.x - event.clientX)
        }}
        onLostPointerCapture={() => { drag.current = null }}
        onKeyDown={event => {
          const current = dialog.current?.offsetWidth ?? minWidth
          const values = { ArrowLeft: current + 16, ArrowRight: current - 16, Home: minWidth, End: maxWidth }
          if (!Object.hasOwn(values, event.key)) return
          event.preventDefault()
          resize(values[event.key as keyof typeof values])
        }} />}
      {!visible && <button ref={fallbackFocus} type="button" className="button primary embedded-trigger"
        aria-expanded="false" aria-haspopup="dialog" aria-controls="embedded-tutor" onClick={() => open()}>
        <MessageCircleQuestion size={19} aria-hidden="true" /> Ask ImmersEE</button>}
      <dialog ref={dialog} id="embedded-tutor" className="embedded-tutor" aria-labelledby="embedded-tutor-title"
        onCancel={event => {
          if (event.target !== event.currentTarget) return
          event.preventDefault()
          close()
        }}
        onKeyDown={event => {
          // The docked panel is non-modal, so Escape is handled here as it is by the dialog element.
          if (event.key !== 'Escape' || !wide || event.defaultPrevented) return
        if (event.currentTarget.querySelector('dialog:modal')) return
          event.preventDefault()
          close()
        }}>
        <div className="embedded-panel">
          <header className="embedded-header">
            <div>
              <h2 id="embedded-tutor-title"><MessageCircleQuestion size={20} aria-hidden="true" /> Ask ImmersEE</h2>
              <p>{module.title}</p>
            </div>
            <div className="embedded-actions">
              {wide && <button type="button" className="tutor-quiet"
                aria-label={readingMode ? 'Narrow Ask ImmersEE' : 'Widen Ask ImmersEE'}
                title={readingMode ? 'Exit reading mode' : 'Expanded reading mode'}
                aria-pressed={readingMode}
                onClick={() => setReadingMode(value => !value)}>
                {readingMode ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
              </button>}
              <button type="button" className="tutor-quiet" aria-label={wide ? 'Minimize Ask ImmersEE' : 'Close Ask ImmersEE'}
                onClick={close}><X size={20} aria-hidden="true" /></button>
            </div>
          </header>
          {(visible || loaded) && <Suspense fallback={<p role="status" className="embedded-loading">Loading Ask ImmersEE…</p>}>
            <EmbeddedConversation key={module.lab ?? module.lesson} module={module} store={store} prompt={prompt}
              active={visible} focusRequest={focusRequest} closeOnNavigate={wide ? undefined : closeDrawer} />
          </Suspense>}
        </div>
      </dialog>
    </div>
  </TutorLessonContext.Provider>
}
