import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Maximize2, Minimize2, MessageCircleQuestion, X } from 'lucide-react'
import { SiteFooter } from '../SiteChrome'
import { useStoredState } from '../storage'
import { createTutorContextStore, TutorLessonContext, type TutorPrompt } from './lessonContext'
import './embedded.css'

const EmbeddedConversation = lazy(() => import('./EmbeddedConversation'))
const wideScreen = '(min-width: 1200px)'
const minWidth = 360
const maxWidth = 500
const constrainWidth = (width: number) => Math.min(maxWidth, Math.max(minWidth, Math.round(width)))

export type TutorModule = { lesson: string; title: string; category?: string; lab?: string }

export default function LearningTutor({ module, children }: { module: TutorModule; children: ReactNode }) {
  const [store] = useState(createTutorContextStore)
  const [wide, setWide] = useState(() => matchMedia(wideScreen).matches)
  const [expanded, setExpanded] = useStoredState('immersee.tutor.desktop-visible', true)
  const [drawer, setDrawer] = useState(false)
  const [loaded, load] = useState(wide && expanded)
  const [preferredWidth, saveWidth] = useStoredState<number | null>('immersee.tutor.desktop-width', null)
  const [readingMode, setReadingMode] = useState(false)
  const [prompt, setPrompt] = useState<TutorPrompt>()
  const [focusRequest, requestFocus] = useState(0)
  const workspace = useRef<HTMLDivElement>(null)
  const lesson = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const divider = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; origin: number; width: number; frame?: number }>(null)
  const savedScroll = useRef<number | null>(null)
  const fallbackFocus = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)
  const docked = wide && expanded
  const visible = wide ? expanded : drawer
  const width = typeof preferredWidth === 'number' && Number.isFinite(preferredWidth) ? constrainWidth(preferredWidth) : null
  const rememberScroll = useCallback(() => {
    savedScroll.current = workspace.current?.dataset.dock === 'open' ? lesson.current?.scrollTop ?? 0 : window.scrollY
  }, [])
  const finishResize = (commit: boolean) => {
    const active = drag.current
    if (!active) return
    drag.current = null
    if (active.frame !== undefined) cancelAnimationFrame(active.frame)
    workspace.current?.style.removeProperty('--tutor-drag-width')
    if (commit && active.width !== active.origin) saveWidth(active.width)
  }
  const open = useCallback((draft?: TutorPrompt) => {
    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (draft?.question) setPrompt({ ...draft })
    if (wide) {
      if (!expanded) rememberScroll()
      setExpanded(true)
    } else setDrawer(true)
    load(true)
    requestFocus(value => value + 1)
  }, [wide, expanded, rememberScroll, setExpanded])
  const closeDrawer = useCallback(() => setDrawer(false), [])
  const close = useCallback(() => {
    if (wide) {
      rememberScroll()
      setExpanded(false)
    } else setDrawer(false)
    requestAnimationFrame(() => {
      const target = restoreFocus.current
      if (target?.isConnected && target.getClientRects().length) target.focus({ preventScroll: true })
      else fallbackFocus.current?.focus({ preventScroll: true })
    })
  }, [wide, rememberScroll, setExpanded])

  useEffect(() => {
    const query = matchMedia(wideScreen)
    const change = () => {
      if (expanded) rememberScroll()
      setWide(query.matches)
      setDrawer(false)
      if (query.matches && expanded) load(true)
    }
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [expanded, rememberScroll])
  useLayoutEffect(() => {
    const offset = savedScroll.current
    if (offset === null) return
    savedScroll.current = null
    if (docked && lesson.current) lesson.current.scrollTop = offset
    else window.scrollTo(0, offset)
  }, [docked, readingMode])
  useEffect(() => {
    const panel = dialog.current
    const handle = divider.current
    if (!panel || !handle) return
    let frame = 0
    const update = () => {
      const width = panel.offsetWidth
      if (width && handle.getAttribute('aria-valuenow') !== String(width)) {
        handle.setAttribute('aria-valuenow', String(width))
      }
    }
    const observer = new ResizeObserver(() => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        update()
      })
    })
    update()
    observer.observe(panel)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [docked, readingMode])
  useEffect(() => () => {
    if (drag.current?.frame !== undefined) cancelAnimationFrame(drag.current.frame)
  }, [])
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
      panel.style.setProperty('--tutor-viewport-width', viewport.width + 'px')
      panel.style.setProperty('--tutor-right-offset', Math.max(0, window.innerWidth - viewport.width - viewport.offsetLeft) + 'px')
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      panel.style.removeProperty('--tutor-viewport')
      panel.style.removeProperty('--tutor-keyboard-offset')
      panel.style.removeProperty('--tutor-viewport-width')
      panel.style.removeProperty('--tutor-right-offset')
    }
  }, [drawer, wide])

  const trigger = !visible && <button ref={fallbackFocus} type="button" className="button primary embedded-trigger"
    aria-expanded="false" aria-haspopup="dialog" aria-controls="embedded-tutor" onClick={() => open()}>
    <MessageCircleQuestion size={19} aria-hidden="true" /> Ask ImmersEE</button>

  return <TutorLessonContext.Provider value={{ store, open }}>
    <div className="embedded-workspace" ref={workspace} data-tutor-module={module.lab ?? module.lesson}
      data-dock={docked ? 'open' : undefined}
      data-reading={readingMode ? 'true' : undefined}
      style={width === null ? undefined : { '--tutor-width': width + 'px' } as CSSProperties}>
      <div className="embedded-learning" ref={lesson} tabIndex={docked ? 0 : undefined}
        role={docked ? 'region' : undefined} aria-label={docked ? 'Learning content' : undefined}>
        {!wide && <div className="embedded-mobile-actions">{trigger}</div>}
        {children}
        {docked && <SiteFooter />}
      </div>
      {docked && !readingMode && <div className="embedded-divider" ref={divider} role="separator" aria-orientation="vertical"
        aria-label="Resize Tutor workspace" aria-controls="embedded-tutor" tabIndex={0}
        aria-valuemin={minWidth} aria-valuemax={maxWidth} aria-valuenow={width ?? 400}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || !dialog.current) return
          const origin = dialog.current.offsetWidth
          drag.current = { x: event.clientX, origin, width: origin }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          const active = drag.current
          if (!event.isPrimary || !active) return
          active.width = constrainWidth(active.origin + active.x - event.clientX)
          if (active.frame !== undefined) return
          active.frame = requestAnimationFrame(() => {
            active.frame = undefined
            workspace.current?.style.setProperty('--tutor-drag-width', active.width + 'px')
          })
        }}
        onPointerCancel={() => finishResize(false)}
        onLostPointerCapture={() => finishResize(true)}
        onKeyDown={event => {
          const current = dialog.current?.offsetWidth ?? minWidth
          const values = { ArrowLeft: current + 16, ArrowRight: current - 16, Home: minWidth, End: maxWidth }
          if (!Object.hasOwn(values, event.key)) return
          event.preventDefault()
          saveWidth(constrainWidth(values[event.key as keyof typeof values]))
        }} />}
      {wide && trigger}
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
                onClick={() => {
                  rememberScroll()
                  setReadingMode(value => !value)
                }}>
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
