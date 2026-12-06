import {categoryTopics} from './courses/registry'
import {CourseLinks} from './courses/CourseLinks'
import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Box, Calculator, ChevronRight, Clock3, Compass, Grid2X2, Play, Search } from 'lucide-react'
import { activeCategories, categories, categoryUrl, circuitUrl, lessonUrl, orderedCategories } from './catalog'
import { isCategoryAvailable } from './categoryAvailability'
import type { MotorPartId } from './motorModel'

const MotorViewer = lazy(() => import('./MotorViewer'))

const highlights = [
  { icon: Box, title: 'Interactive 3D Visualization', description: 'Rotate, zoom, and look inside real engineering equipment.' },
  { icon: Compass, title: 'Explore Engineering Concepts', description: 'Connect theory to the components and systems that use it.' },
  { icon: Clock3, title: 'Learn at Your Own Pace', description: 'Revisit lessons and check your understanding anytime.' },
  { icon: BookOpen, title: 'Free Core Learning', description: 'Open access to every core lesson, activity, and tool.' },
]

const annotations = [
  { id: 'stator', title: 'Stator windings', text: 'The stationary coils produce a rotating magnetic field.' },
  { id: 'rotor', title: 'Rotor assembly', text: 'Induced currents create torque that turns the rotor.' },
]

function Hero() {
  const [annotation, setAnnotation] = useState<string | null>(null)
  const activeAnnotation = annotations.find((item) => item.id === annotation)

  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-eyebrow"><span /> Free interactive learning platform</div>
          <h1>Electrical Engineering,<br className="hero-break" /> <em>Beyond the Textbook.</em></h1>
          <p>Explore electrical concepts, equipment, and systems through interactive 3D visualization. Learn at your own pace, anytime and anywhere, completely free.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/explore">Start Exploring <ArrowRight size={18} /></Link>
            <Link className="button secondary" to="/modules"><BookOpen size={17} /> Browse Learning Modules</Link>
          </div>
        </div>
        <div className="hero-visual">
          <img className="hero-image" alt="Industrial induction motor cutaway showing a blue cast housing, copper windings, and a steel rotor" src="/images/motor-hero.webp" fetchPriority="high" width="1536" height="1024" />
          <div className="hero-annotations">
            {annotations.map((item) => (
              <button className={'annotation ' + item.id} type="button" key={item.id} aria-expanded={annotation === item.id} aria-controls="hero-annotation-detail" onClick={() => setAnnotation(annotation === item.id ? null : item.id)}>
                {item.title}<span className="annotation-light" /><span className="annotation-leader" aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="hero-model-caption">
            <div>
              <div className="model-tag"><Box size={13} /> Featured 3D model</div>
              <div className="model-name">Three-Phase Induction Motor</div>
            </div>
            <Link to={lessonUrl} className="hero-play" aria-label="Open the induction motor model"><Play size={17} fill="currentColor" /></Link>
          </div>
          <div id="hero-annotation-detail" className="annotation-detail" aria-live="polite" hidden={!activeAnnotation}>
            {activeAnnotation?.text}
          </div>
        </div>
      </div>
    </section>
  )
}

function CategoryGrid({ items }: { items: readonly (typeof categories)[number][] }) {
  return (
    <div className="category-grid">
      {items.map((category) => {
        const available = isCategoryAvailable(category.id)
        return (
          <article className={available ? 'category-card' : 'category-card category-upcoming'} key={category.id}>
            <div className="category-image">
              <img src={'/images/' + category.id + '.webp'} alt="" width="504" height="336" loading="lazy" />
              <span className={available ? 'category-status available' : 'category-status'}>
                {available ? 'Available now' : 'Coming Soon'}
              </span>
            </div>
            <div className="category-card-content">
              <h3><Link to={categoryUrl(category.id)}>{category.title}</Link></h3>
              <p>{category.description}</p>
              {available && <div className="category-card-module">{categoryTopics(category.id).length} available</div>}
              <Link className="text-link" to={categoryUrl(category.id)} aria-label={(available ? 'Explore ' : 'About ') + category.title}>
                {available ? 'Explore' : 'About this category'} <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}

export function Home() {
  return (
    <>
      <Hero />
      <section className="highlights container" aria-label="Platform highlights">
        {highlights.map(({ icon: Icon, title, description }) => (
          <article className="highlight" key={title}>
            <span className="feature-icon"><Icon size={21} /></span>
            <div><h2>{title}</h2><p>{description}</p></div>
          </article>
        ))}
      </section>
      <section className="home-categories container">
        <div className="section-header">
          <div>
            <h2>Explore Electrical Engineering</h2>
            <p>Choose a field below and start building your understanding.</p>
          </div>
          <Link className="button secondary category-all" to="/explore">View all categories <ArrowRight size={17} /></Link>
        </div>
        <CategoryGrid items={activeCategories} />
      </section>
      <HomeLearning />
    </>
  )
}

function HomeLearning() {
  const [preview, setPreview] = useState(false)
  const [part, setPart] = useState<MotorPartId>('stator')
  const circuitAvailable = isCategoryAvailable('circuits')

  return (
    <>
      <section className="container home-start">
        <div>
          <span className="eyebrow">Featured learning module</span>
          <h2>See an induction motor from the inside.</h2>
          <p>Explore the motor in 3D, then check how its components work together.</p>
        </div>
        <Link to={lessonUrl} className="button primary">Open the 3D lesson <ArrowUpRight size={17} /></Link>
      </section>
      <section className="container home-section">
        <h2>How ImmersEE works</h2>
        <div className="steps-grid">
          <article><Compass size={21} /><h3>Choose a topic</h3><p>Browse the library and find a subject that fits what you’re studying.</p></article>
          <article><Box size={21} /><h3>Explore the model</h3><p>Rotate the induction motor, select a part, and learn what it does.</p></article>
          <article><BookOpen size={21} /><h3>Check your understanding</h3><p>Apply the lesson with a short assessment and review each explanation.</p></article>
        </div>
      </section>
      <section className="container home-section">
        <div className="section-header">
          <div><h2>Interactive learning preview</h2><p>{circuitAvailable
            ? 'Try the motor viewer or experiment with an ideal DC circuit.'
            : 'Try the motor viewer and inspect its labeled components.'}</p></div>
          <button className="button secondary" type="button" aria-expanded={preview} aria-controls="home-viewer" onClick={() => setPreview(!preview)}>
            <Box size={17} /> {preview ? 'Close 3D preview' : 'Launch 3D preview'}
          </button>
        </div>
        <div id="home-viewer">{preview && <Suspense fallback={<p role="status">Loading model…</p>}>
          <MotorViewer selected={part} onSelect={setPart} />
        </Suspense>}</div>
        {circuitAvailable && <Link className="text-link" to={circuitUrl}>Try the DC circuit activity <ArrowRight size={16} /></Link>}
      </section>
      <section className="container home-section">
        <div className="section-header">
          <div><h2>Electrical Engineering Calculators</h2><p>Work through common equations with inputs, units, and step-by-step results.</p></div>
          <Link className="button secondary" to="/calculators"><Calculator size={17} /> View calculators</Link>
        </div>
      </section>
      <section className="container home-section">
        <h2>Frequently asked questions</h2>
        <div className="faq-list">
          <details><summary>Is ImmersEE free?</summary><p>Yes. All core lessons, activities, and calculators are free to use without an account.</p></details>
          <details><summary>Where is my learning progress saved?</summary><p>Bookmarks and quiz results stay in this browser. They won’t follow you to another device.</p></details>
          <details><summary>What if 3D rendering is unavailable?</summary><p>The induction motor lesson includes a labeled diagram and component explanations.</p></details>
        </div>
        <div className="community-links">
          <article><h3>About ImmersEE</h3><p>See how the platform uses interactive models to teach electrical engineering.</p><Link to="/about" className="text-link">About the project <ArrowRight size={15} /></Link></article>
          <article><h3>Support ImmersEE</h3><p>Explore potential partnerships and share your feedback on the MVP.</p><Link to="/support" className="text-link">Ways to support <ArrowRight size={15} /></Link></article>
        </div>
      </section>
    </>
  )
}

export function Explore({ category }: { category?: string }) {
  const [filter, setFilter] = useState<'all' | 'available' | 'upcoming'>('all')
  const [query, setQuery] = useState('')
  const active = categories.find((item) => item.id === category)
  if (category && !active) return <MissingPage />

  if (active) {
    const available = isCategoryAvailable(active.id)
    return (
      <section className="container content-page">
        <Link to="/explore" className="text-link"><ArrowLeft size={16} /> All categories</Link>
        <div className={available ? 'category-detail' : 'category-detail category-upcoming'}>
          <div>
            <div className="eyebrow">{available ? 'Available now' : 'Coming Soon'}</div>
            <h1>{active.title}</h1>
            <p>{active.description}</p>
            <p className="topic-line">{active.topics}</p>
            {available ? <CourseLinks topics={categoryTopics(active.id)}/> :
              <Link className="button secondary" to="/modules">Browse available lessons <ArrowRight size={17} /></Link>}
          </div>
          <img src={'/images/' + active.id + '.webp'} width="504" height="336" alt={'Illustration for ' + active.title} />
        </div>
      </section>
    )
  }

  const items = orderedCategories.filter((item) => {
    const available = isCategoryAvailable(item.id)
    const matchesStatus = filter === 'all' || (filter === 'available' ? available : !available)
    return matchesStatus && (item.title + ' ' + item.topics).toLowerCase().includes(query.trim().toLowerCase())
  })
  return (
    <section className="container content-page">
      <div className="page-heading">
        <span className="eyebrow"><Grid2X2 size={15} /> Category library</span>
        <h1>Explore Electrical Engineering</h1>
        <p>Find a topic, see what’s available, and choose where to start.</p>
      </div>
      <div className="library-controls">
        <div className="filter-row" aria-label="Filter categories">
          {([['all', 'All categories'], ['available', 'Available now'], ['upcoming', 'Coming soon']] as const).map(([value, label]) => (
            <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
          ))}
        </div>
        <label className="library-search">
          <Search size={16} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search categories" aria-label="Search categories" />
        </label>
      </div>
      {items.length ? <CategoryGrid items={items} /> : <p className="library-empty" role="status">No categories match your search and filter.</p>}
    </section>
  )
}

export function MissingPage() {
  return (
    <section className="container content-page">
      <div className="page-heading">
        <h1>Page not found</h1>
        <p>Choose a topic from the engineering library to continue learning.</p>
        <Link to="/explore" className="button primary">Browse categories <ChevronRight size={17} /></Link>
      </div>
    </section>
  )
}
