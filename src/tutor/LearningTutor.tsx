import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, MessageCircleQuestion, X } from 'lucide-react'
import { useStoredState } from '../storage'
import { createTutorContextStore, TutorLessonContext, type TutorPrompt } from './lessonContext'
import './embedded.css'

const EmbeddedConversation = lazy(() => import('./EmbeddedConversation'))
const wideScreen = '(min-width: 1200px)'

export type TutorModule = { lesson: string; title: string; category?: string; lab?: string }

export default function LearningTutor({ module, children }: { module: TutorModule; children: ReactNode }) {
  const [store] = useState(createTutorContextStore)
  const [wide, setWide] = useState(() => matchMedia(wideScreen).matches)
  const [expanded, setExpanded] = useStoredState('immersee.tutor.desktop-visible', true)
  const [drawer, setDrawer] = useState(false)
  const [loaded, load] = useState(wide && expanded)
  const [width, setWidth] = useState(380)
  const [prompt, setPrompt] = useState<TutorPrompt>()
  const dialog = useRef<HTMLDialogElement>(null)
  const fallbackFocus = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)
  const visible = wide ? expanded : drawer
  const open = useCallback((draft?: TutorPrompt) => {
    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (draft?.question) setPrompt({ ...draft })
    if (wide) setExpanded(true)
    else setDrawer(true)
    load(true)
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

  return <TutorLessonContext.Provider value={{ store, open }}>
    <div className="embedded-workspace" data-tutor-module={module.lab ?? module.lesson}
      data-dock={wide && expanded ? 'open' : undefined}
      style={{ gridTemplateColumns: wide && expanded ? 'minmax(0, 1fr) ' + width + 'px' : undefined }}>
      <div className="embedded-learning">{children}</div>
      {!visible && <button ref={fallbackFocus} type="button" className="button primary embedded-trigger"
        aria-expanded="false" aria-controls="embedded-tutor" onClick={() => open()}><MessageCircleQuestion size={19} /> AI Tutor</button>}
      <dialog ref={dialog} id="embedded-tutor" className="embedded-tutor" aria-labelledby="embedded-tutor-title"
        onCancel={event => { event.preventDefault(); close() }}>
        <div className="embedded-panel">
          <header className="embedded-header">
            <div><h2 id="embedded-tutor-title"><MessageCircleQuestion size={20} aria-hidden="true" /> AI Tutor</h2><p>{module.title}</p></div>
            <div className="embedded-actions">
              {wide && <button type="button" className="tutor-quiet" aria-label={width === 420 ? 'Narrow Tutor' : 'Widen Tutor'}
                onClick={() => setWidth(width === 420 ? 340 : 420)}>
                {width === 420 ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
              </button>}
              <button type="button" className="tutor-quiet" aria-label={wide ? 'Collapse Tutor' : 'Close Tutor'} onClick={close}><X size={20} /></button>
            </div>
          </header>
          {(visible || loaded) && <Suspense fallback={<p role="status" className="embedded-loading">Loading Tutor…</p>}>
            <EmbeddedConversation module={module} store={store} prompt={prompt} closeOnNavigate={wide ? undefined : closeDrawer} />
          </Suspense>}
        </div>
      </dialog>
    </div>
  </TutorLessonContext.Provider>
}
