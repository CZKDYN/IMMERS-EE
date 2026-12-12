import { lazy, Suspense, useRef, useState } from 'react'
import { Activity, ArrowRight, ArrowUpRight, BookOpen, Box, Calculator, CirclePlay, ChevronRight, ClipboardCheck, FlaskConical, Sparkles, Route, Library, Layers3, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { activeCategories, categoryUrl, upcomingCategories } from './catalog'
import { availableCurriculum } from './courses/registry'
import type { Progress } from './courses/types'
import { lessonPreview } from './courses/preview'
import { inductionAsset } from './courses/inductionAsset'
import './homeLanding.css'

const EquipmentViewer = lazy(() => import('./courses/BlenderTransformerViewer'))
const highlights = [
  ['three-phase-transformer', 'Trace the magnetic path through the core and copper windings.'],
  ['electrical-substations', 'Follow the path of power through a substation.'],
  ['circuit-breakers', 'Find the contacts and explore how they interrupt current.'],
  ['oscilloscope', 'Compare the height and period of synthetic waveforms.'],
  ['wind-energy-systems', 'Follow energy from the rotor through the drivetrain.'],
].flatMap(([id, detail]) => {
  const topic = availableCurriculum.find(item => item.id === id)
  if (!topic) return []
  const category = activeCategories.find(group => group.id === topic.category)
  const image = id === 'three-phase-transformer' ? '/models/transformer/transformer-cutaway.webp' : lessonPreview(id, topic.level)
  return [{ ...topic, group: category?.title, detail, image }]
})

function FeaturedLessons() {
  const [selected, select] = useState(0)
  const topic = highlights[selected]
  if (!topic) return null
  return <section className="container home-collection">
    <header><h2>Featured 3D lessons</h2><Link className="text-link" to="/modules">All modules <ArrowRight size={16} aria-hidden="true" /></Link></header>
    <div className="home-feature">
      <div className="feature-picker" role="group" aria-label="Preview a lesson">
        {highlights.map((item, index) => <button key={item.id} type="button" aria-pressed={selected === index}
          onClick={() => select(index)} aria-controls="featured-preview">
          <span><small>{item.group}</small>{item.title}</span><ChevronRight size={18} aria-hidden="true" />
        </button>)}
      </div>
      <div id="featured-preview" aria-live="polite" aria-atomic="true">
        <img key={topic.id} src={topic.image} loading="lazy" width="960" height="640" alt={topic.title + ' model preview'} />
        <div><p>{topic.detail}</p><Link className="button primary" to={topic.path}>Open lesson <ArrowRight size={16} aria-hidden="true" /></Link></div>
      </div>
    </div>
  </section>
}

export default function HomeLanding({ progress }: { progress: Progress }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const tour = useRef<HTMLDialogElement>(null)
  const [preview, showPreview] = useState(false)
  const equipmentCount = availableCurriculum.filter(lesson => lesson.level === '3D lesson').length

  const facts = [
    { value: activeCategories.length, label: 'Core categories', icon: Layers3 },
    { value: availableCurriculum.length, label: 'Interactive lessons', icon: BookOpen },
    { value: equipmentCount, label: '3D equipment lessons', icon: Box },
    { value: availableCurriculum.filter(lesson => lesson.level === 'VIS lesson').length, label: 'Scientific simulations', icon: Activity },
  ]
  return <div className="learning-home">
    <section className="home-opening">
      <div className="container home-opening-grid">
        <div className="home-opening-copy">
          <span className="eyebrow">Experience Electrical Engineering</span>
          <h1>Go beyond theory.<br />Experience <em>engineering.</em></h1>
          <p>Explore 3D equipment, test predictions in a virtual lab, and ask the AI Tutor how the theory fits what you see.</p>
          <div className="home-opening-actions">
            <Link className="button primary" to="/modules">Start Learning <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link className="button secondary" to="/laboratory"><FlaskConical size={18} aria-hidden="true" /> Explore Virtual Laboratory</Link>
          </div>
          <div className="home-intro-links">
            <Link className="home-jump" to="/ai-tutor"><Sparkles size={18} aria-hidden="true" />Try AI Tutor</Link>
            <button className="home-jump" type="button" onClick={() => tour.current?.showModal()}><CirclePlay size={19} aria-hidden="true" />Take a quick tour</button>
          </div>
        </div>
        <figure className="home-equipment">
          <div className="motor-plate">
            <picture>
              <source type="image/avif" srcSet="/images/motor-hero.avif" />
              <img src="/images/motor-hero.webp" alt="Induction motor cutaway showing copper stator windings, rotor and drive shaft" width="1380" height="920" fetchPriority="high" />
            </picture>
            <svg className="motor-guides" viewBox="0 0 800 533" aria-hidden="true">
              <path d="M362 149 454 58H530 M407 257 520 149H610 M542 317 479 441H373" />
              {[[362,149],[407,257],[542,317]].map(([cx,cy]) => <g key={cx}><circle cx={cx} cy={cy} r="11"/><circle cx={cx} cy={cy} r="5"/></g>)}
              <text x="542" y="65">Stator windings</text><text x="622" y="156">Rotor</text><text x="302" y="448">Shaft</text>
            </svg>
          </div>
          <figcaption>
            <strong>Three-Phase Induction Motor</strong>
            <button type="button" className="button secondary" onClick={() => { showPreview(true); dialog.current?.showModal() }}>
              <Box size={17} aria-hidden="true" /> Inspect in 3D
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
    <div className="container home-facts" aria-label="Curriculum at a glance">
      {facts.map(({ value, label, icon: Icon }) =>
        <div key={label}><Icon size={25} aria-hidden="true" /><strong>{value}</strong><span>{label}</span></div>)}
    </div>
    <section className="container home-collection" id="engineering-categories">
      <header><h2>Engineering categories</h2><Link className="text-link" to="/explore">Browse all categories <ArrowUpRight size={16} aria-hidden="true" /></Link></header>
      <div className="home-category-list">{activeCategories.map(category => {
        const topics = availableCurriculum.filter(topic => topic.category === category.id)
        const completed = topics.filter(topic => progress[topic.id]?.result).length
        const started = topics.some(topic => progress[topic.id]?.visited || progress[topic.id]?.result)
        return <Link key={category.id} to={categoryUrl(category.id)} className="home-category-link">
          <img src={'/images/' + category.id + '.webp'} width="504" height="336" loading="lazy" alt="" />
          <h3>{category.title}</h3><p>{category.description}</p>
          <span>{started ? completed + ' of ' + topics.length + ' completed' : topics.length + ' lessons'} <ArrowRight size={16} aria-hidden="true" /></span>
        </Link>
      })}</div>
    </section>
    <FeaturedLessons />
    <div className="container home-pair">
      <section className="home-lab">
        <span className="eyebrow"><FlaskConical size={17} aria-hidden="true" />Virtual laboratory</span>
        <h2>Test a prediction</h2>
        <p>What happens to the secondary voltage when you double the turns ratio? Compare synthetic readings and export your observations.</p>
        <div className="home-example">
          <strong>Ideal transformer · Example trials</strong>
          <span>Fixed primary peak of 1 pu</span>
          <div className="trial"><span>Ratio 1</span><i aria-hidden="true" /><b>1 pu</b></div>
          <div className="trial"><span>Ratio 2</span><i aria-hidden="true" /><b>2 pu</b></div>
          <small>Secondary peak voltage in per unit (pu)</small>
        </div>
        <Link className="text-link" to="/laboratory/transformer-voltage">Start the experiment <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
      <section className="home-tutor">
        <span className="eyebrow"><Sparkles size={17} aria-hidden="true" />AI Tutor</span>
        <h2>Ask about your lesson</h2>
        <p>Ask for a formula explanation, follow up about a component, or check a response against its educational references.</p>
        <div className="home-example">
          <strong>Example questions</strong>
          <p>Why does an induction motor need slip?</p>
          <p lang="fil">Paano nagbabago ang slip kapag tumaas ang load?</p>
          <small>Ask in English, Filipino or Taglish. Check important answers with your instructor.</small>
        </div>
        <Link className="text-link" to="/ai-tutor">Open AI Tutor <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </div>
    <section className="container home-collection">
      <header><h2>Study tools</h2></header>
      <div className="home-tools">
        <Link to="/calculators"><Calculator aria-hidden="true" /><span><strong>EE Calculators</strong>Work through formulas with units and steps.</span><ArrowUpRight aria-hidden="true" /></Link>
        <Link to="/pathways"><Route aria-hidden="true" /><span><strong>Learning pathways</strong>Find the next lesson in your category.</span><ArrowUpRight aria-hidden="true" /></Link>
        <Link to="/glossary"><Library aria-hidden="true" /><span><strong>Glossary</strong>Connect engineering terms to lessons.</span><ArrowUpRight aria-hidden="true" /></Link>
      </div>
    </section>
    <section className="container home-collection">
      <header><h2>How ImmersEE works</h2></header>
      <ol className="home-method">
        <li><BookOpen aria-hidden="true" /><h3>Learn the concept</h3><p>Start with a lesson and a worked example.</p></li>
        <li><Box aria-hidden="true" /><h3>Explore the model</h3><p>Inspect a part or change a parameter and compare the results.</p></li>
        <li><ClipboardCheck aria-hidden="true" /><h3>Check your understanding</h3><p>Review feedback and pick up where you left off in this browser.</p></li>
      </ol>
    </section>
    <section className="container home-collection home-scope">
      <div><h2>Upcoming categories</h2><p>{upcomingCategories.map(category => category.title).join(' · ')}</p><Link className="text-link" to="/explore">View the category library <ArrowRight size={16} aria-hidden="true" /></Link></div>
      <div><h2>Educational scope</h2><p>Core lessons and tools are free without an account. Models and measurements are conceptual and idealized. Independent instructor review is pending.</p></div>
    </section>
    <dialog ref={dialog} className="home-model-dialog" aria-labelledby="home-model-title" onClose={() => showPreview(false)}>
      <header><h2 id="home-model-title">Three-Phase Induction Motor</h2><button className="icon-button" type="button" aria-label="Close equipment preview" onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button></header>
      {preview && <Suspense fallback={<p role="status">Loading equipment preview…</p>}><EquipmentViewer asset={inductionAsset} /></Suspense>}
    </dialog>
    <dialog ref={tour} className="home-model-dialog home-tour" aria-labelledby="home-tour-title">
      <header><h2 id="home-tour-title">Find your way around ImmersEE</h2><button className="icon-button" type="button" aria-label="Close tour" onClick={() => tour.current?.close()}><X aria-hidden="true" /></button></header>
      <ol>
        <li><Link to="/pathways" onClick={() => tour.current?.close()}>Choose a pathway</Link> for a suggested lesson order.</li>
        <li><Link to="/laboratory" onClick={() => tour.current?.close()}>Try a virtual experiment</Link> to compare predictions with synthetic readings.</li>
        <li><Link to="/my-learning" onClick={() => tour.current?.close()}>Open My Learning</Link> to resume a study or export your progress.</li>
      </ol>
    </dialog>
  </div>
}
