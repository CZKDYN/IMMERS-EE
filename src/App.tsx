import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { BookOpen, ChevronDown, ChevronRight, Compass, Library, Menu, Moon, Route as RouteIcon, Search, Sparkles, Sun, X, Calculator } from 'lucide-react'
import type { Progress } from './courses/types'
import Home from './HomeLanding'
import { categoryUrl, circuitUrl, lessonUrl, orderedCategories } from './catalog'
import { isCategoryAvailable } from './categoryAvailability'
import { useStoredState } from './storage'
import { courses, pathFor } from './courses/registry'
import { useProgress } from './progress'
import { Logo, SiteFooter } from './SiteChrome'
const Explore = lazy(() => import('./Home').then(module => ({ default: module.Explore })))
const MissingPage = lazy(() => import('./Home').then(module => ({ default: module.MissingPage })))
const CoursePage = lazy(() => import('./courses/CoursePage'))
const Laboratory = lazy(() => import('./labs/Laboratory'))
const LabReport = lazy(() => import('./labs/LabReport'))
const ComponentAssessment = lazy(() => import('./labs/ComponentAssessment'))
const Pathways = lazy(() => import('./labs/Pathways'))
const Glossary = lazy(() => import('./education/Glossary'))
const Tutor = lazy(() => import('./tutor/Tutor'))
import RouteError from './RouteError'

const Lesson = lazy(() => import('./Lesson'))
const Calculators = lazy(() => import('./Calculators'))
const Modules = lazy(() => import('./Learning').then((module) => ({ default: module.Modules })))
const Quiz = lazy(() => import('./Learning').then((module) => ({ default: module.Quiz })))
const Dashboard = lazy(() => import('./Dashboard'))
const Circuit = lazy(() => import('./Learning').then((module) => ({ default: module.Circuit })))
const About = lazy(() => import('./Community').then((module) => ({ default: module.About })))
const Support = lazy(() => import('./Community').then((module) => ({ default: module.Support })))
const Feedback = lazy(() => import('./Community').then((module) => ({ default: module.Feedback })))

const navigation = [
  ['Home', '/'],
  ['Explore', '/explore'],
  ['Learning Modules', '/modules'],
  ['Virtual Laboratory', '/laboratory'],
  ['Pathways', '/pathways'],
  ['EE Calculators', '/calculators'],
  ['AI Tutor', '/ai-tutor'],
  ['Glossary', '/glossary'],
  ['About', '/about'],
]

const learnLinks = [
  { name: 'All categories', path: '/explore', icon: Compass },
  { name: 'Learning modules', path: '/modules', icon: BookOpen },
  { name: 'Learning pathways', path: '/pathways', icon: RouteIcon },
]
const toolLinks = [
  { name: 'EE Calculators', path: '/calculators', icon: Calculator },
  { name: 'Glossary', path: '/glossary', icon: Library },
]
const searchable = [
  { title: 'My Learning', description: 'Progress and bookmarks', keywords: 'dashboard saved results', url: '/my-learning' },
  ...navigation.slice(1,3).map(([title, url]) => ({ title, url, description: 'Learning library', keywords: 'categories lessons' })),
  ...(isCategoryAvailable('machines') ? [
    { title: 'Three-Phase Induction Motor', description: 'Interactive 3D lesson', keywords: 'stator rotor slip motor machine', url: lessonUrl },
    { title: 'Induction Motor Knowledge Check', description: 'Assessment', keywords: 'quiz identify components', url: '/quiz' },
  ] : []),
  ...(isCategoryAvailable('circuits') ? [
    { title: 'DC Circuit Activity', description: 'Interactive activity', keywords: 'electric circuit resistor current voltage simulation', url: circuitUrl },
  ] : []),
  { title: 'Electrical Engineering Calculators', description: 'Academic tools', keywords: 'ohm power energy resistance capacitance inductance transformer wavelength conversion', url: '/calculators' },
  { title: 'Virtual Laboratory', description: 'Guided experiments', keywords: 'prediction synthetic observations experiment', url: '/laboratory' },
  { title: 'Learning Pathways', description: 'Suggested lesson sequences', keywords: 'study category order', url: '/pathways' },
  { title: 'Electrical Engineering Glossary', description: 'Definitions and related lessons', keywords: 'terms dictionary reference', url: '/glossary' },
  { title: 'ImmersEE AI Tutor', description: 'Reference-grounded learning assistance', keywords: 'AI tutor reference search concepts practice', url: '/ai-tutor' },
  ...courses.filter(c => isCategoryAvailable(c.category)).map(c => ({
    title: c.title, description: c.activity.mode + ' lesson', keywords: c.category + ' ' + c.objectives.join(' '), url: pathFor(c.id),
  })),
  ...orderedCategories.map((category) => ({
    title: category.title,
    description: isCategoryAvailable(category.id) ? 'Category · Available now' : 'Category · Coming soon',
    keywords: category.topics,
    url: categoryUrl(category.id),
  })),
]

function useDisclosure() {
  const [open, setOpen] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent | FocusEvent) {
      const node = event.target as Node
      if (!area.current?.contains(node) && !toggle.current?.contains(node)) setOpen(false)
    }
    function resize() {
      if (!toggle.current?.getClientRects().length) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      window.removeEventListener('resize', resize)
    }
  }, [open])
  return { open, setOpen, area, toggle }
}

function NavGroup({ label, links }: { label: string; links: typeof learnLinks }) {
  const { open, setOpen, area, toggle } = useDisclosure()
  const { pathname } = useLocation()
  const current = links.some(link => pathname.startsWith(link.path)) || (label === 'Learn' && pathname.startsWith('/learn/'))

  return <div ref={area} className="nav-browse" onKeyDown={event => {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault()
    setOpen(false)
    toggle.current?.focus()
  }}>
    <button type="button" ref={toggle} aria-expanded={open} aria-controls={open ? 'nav-' + label : undefined}
      className={current ? 'active' : undefined} onClick={() => setOpen(!open)}>
      {label}<ChevronDown size={15} aria-hidden="true" />
    </button>
    {open && <div id={'nav-' + label} className="nav-directory">{links.map(({ name, path, icon: Icon }) =>
      <NavLink key={path} to={path} onClick={() => setOpen(false)}><Icon size={18} aria-hidden="true" />{name}</NavLink>)}</div>}
  </div>
}

function Header({ theme, toggleTheme }: { theme: string; toggleTheme: () => void }) {
  const { open: menuOpen, setOpen: setMenuOpen, area: menuArea, toggle: menuButton } = useDisclosure()
  const dialog = useRef<HTMLDialogElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const location = useLocation()
  const results = searchable.filter((item) => (item.title + ' ' + item.keywords).toLowerCase().includes(query.trim().toLowerCase()))

  function showSearch() {
    setQuery('')
    dialog.current?.showModal()
    searchInput.current?.focus()
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey || document.querySelector('dialog:modal') ||
          (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]'))) return
      event.preventDefault()
      showSearch()
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  return (
    <header className="site-header" onKeyDown={event => {
      if (event.key !== 'Escape' || event.defaultPrevented || !menuOpen || dialog.current?.open) return
      event.preventDefault()
      setMenuOpen(false)
      menuButton.current?.focus({ preventScroll: true })
    }}>
      <div className="container nav-shell">
        <Logo />
        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavGroup label="Learn" links={learnLinks} />
          <NavLink to="/laboratory">Virtual Laboratory</NavLink>
          <NavGroup label="Tools" links={toolLinks} />
          <NavLink to="/ai-tutor"><Sparkles size={16} aria-hidden="true" />AI Tutor</NavLink>
        </nav>
        <div className="nav-actions">
          <button className="icon-button" type="button" aria-label="Search" onClick={showSearch} title="Search (/)"><Search size={19} aria-hidden="true" /><kbd aria-hidden="true">/</kbd></button>
          <button className="icon-button" type="button" title={theme === 'dark' ? 'Light mode' : 'Dark mode'} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <NavLink className="my-learning" to="/my-learning"><BookOpen size={16} /><span>My Learning</span></NavLink>
          <button ref={menuButton} className="icon-button menu-button" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls={menuOpen ? 'mobile-nav' : undefined} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
            <div ref={menuArea}>
              {[...navigation, ['My Learning', '/my-learning']].map(([name, path]) => (
                <NavLink key={path} to={path} end={path === '/'} onClick={() => setMenuOpen(false)}>{name}</NavLink>
              ))}
            </div>
          </nav>
        )}
      </div>
      <dialog className="search-dialog" ref={dialog} aria-labelledby="search-title" onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.currentTarget.close()
        }
      }}>
        <div className="search-heading">
          <h2 id="search-title">Search ImmersEE</h2>
          <button className="icon-button" type="button" aria-label="Close search" onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        <label className="search-field">
          <Search size={20} />
          <input ref={searchInput} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search topics, lessons, or tools…" aria-label="Search topics, lessons, or tools" />
        </label>
        <div className="search-results">
          {results.length ? results.map((result) => (
            <Link to={result.url} key={result.url} onClick={() => {
              dialog.current?.close()
              setMenuOpen(false)
              if (location.pathname === result.url) document.getElementById('main-content')?.focus()
            }}>
              <span><strong>{result.title}</strong><small>{result.description}</small></span><ChevronRight size={17} />
            </Link>
          )) : <p role="status">No results. Try a topic like motors or circuits.</p>}
        </div>
      </dialog>
    </header>
  )
}

function CategoryPage({ progress }: { progress: Progress }) {
  const { category } = useParams()
  return <Explore progress={progress} category={category} />
}

function App() {
  const [theme, setTheme] = useStoredState<'dark' | 'light'>('immersee.theme', 'dark')
  const { snapshot, setSnapshot, update, saveMotorSections, saveLab, markLabReport } = useProgress()
  const progress = snapshot.lessons
  const motor = progress['induction-motor']
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f5f8fc' : '#0a1220')
  }, [theme])

  useEffect(() => {
    const pageName = [...navigation, ['My Learning', '/my-learning'], ['Induction Motor', lessonUrl], ['Knowledge Check', '/quiz'], ['DC Circuit Activity', '/activities/circuit'], ['Support', '/support'], ['Feedback', '/feedback']]
      .find(([, path]) => path === pathname)?.[0]
    document.title = pathname === '/' ? 'ImmersEE | Experience Electrical Engineering' : (pageName || 'Explore') + ' | ImmersEE'
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      window.scrollTo(0, 0)
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header key={pathname} theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      <main id="main-content" tabIndex={-1}>
        <RouteError key={pathname}>
          <Suspense fallback={<div className="container route-loading" role="status">Loading page…</div>}>
            <Routes>
              <Route path="/" element={<Home progress={progress} />} />
              <Route path="/explore" element={<Explore progress={progress} />} />
              <Route path="/explore/:category" element={<CategoryPage progress={progress} />} />
              <Route path="/modules" element={<Modules progress={progress} />} />
              <Route path="/laboratory" element={<Laboratory records={snapshot.labs} saveLab={saveLab} />} />
              <Route path="/laboratory/:id" element={<Laboratory records={snapshot.labs} saveLab={saveLab} />} />
              <Route path="/laboratory/:id/report" element={<LabReport records={snapshot.labs} markReport={markLabReport} />} />
              <Route path="/laboratory/:id/assessment" element={<ComponentAssessment records={snapshot.labs} saveLab={saveLab} />} />
              <Route path="/components/:id" element={<ComponentAssessment standalone records={snapshot.labs} saveLab={saveLab} />} />
              <Route path="/pathways" element={<Pathways progress={progress} labProgress={snapshot.labs} />} />
              <Route path="/pathways/:category" element={<Pathways progress={progress} labProgress={snapshot.labs} />} />
              <Route path="/glossary" element={<Glossary />} />
              <Route path="/ai-tutor" element={<Tutor />} />
              <Route path={lessonUrl} element={isCategoryAvailable('machines') ? <Lesson progress={snapshot.motorSections} saveProgress={saveMotorSections}
                onVisit={() => update('induction-motor', { visited: true })} result={motor?.result}
                bookmarked={!!motor?.bookmarked} onBookmark={() => update('induction-motor', { bookmarked: !motor?.bookmarked })} />
                : <Navigate to={categoryUrl('machines')} replace />} />
              <Route path="/learn/:id" element={<CoursePage progress={progress} update={update}/>} />
              <Route path="/learn/:id/quiz" element={<CoursePage progress={progress} update={update} quiz/>} />
              <Route path="/calculators" element={<Calculators />} />
              <Route path="/quiz" element={isCategoryAvailable('machines')
                ? <Quiz onComplete={(score, total) => update('induction-motor', { visited: true, result: { score, total } })} />
                : <Navigate to={categoryUrl('machines')} replace />} />
              <Route path={circuitUrl} element={isCategoryAvailable('circuits') ? <Circuit /> : <Navigate to={categoryUrl('circuits')} replace />} />
              <Route path="/my-learning" element={<Dashboard snapshot={snapshot} saveProgress={setSnapshot} update={update} />} />
              <Route path="/about" element={<About />} />
              <Route path="/support" element={<Support />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="*" element={<MissingPage />} />
            </Routes>
          </Suspense>
        </RouteError>
      </main>
      <SiteFooter />
    </>
  )
}

export default App
