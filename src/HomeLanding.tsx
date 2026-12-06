import { lazy, Suspense, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Box, Calculator, ClipboardCheck, FlaskConical, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { activeCategories, categoryUrl, lessonUrl, upcomingCategories } from './catalog'
import { availableCurriculum } from './courses/registry'
import { inductionAsset } from './courses/inductionAsset'
import './homeLanding.css'

const EquipmentViewer = lazy(() => import('./courses/BlenderTransformerViewer'))
const featured = [
  { title: 'Three-phase transformer', path: '/learn/three-phase-transformer', image: '/models/transformer/transformer-cutaway.webp', detail: 'Trace the magnetic path through the core and windings.' },
  { title: 'Oscilloscope', path: '/learn/oscilloscope', image: '/models/oscilloscope/assembled.webp', detail: 'Compare synthetic waveforms on a virtual instrument.' },
  { title: 'Wind turbine', path: '/learn/wind-energy-systems', image: '/models/wind-energy-systems/assembled.webp', detail: 'Follow energy from the rotor through the drivetrain.' },
]

export default function HomeLanding() {
  const dialog = useRef<HTMLDialogElement>(null)
  const tour = useRef<HTMLDialogElement>(null)
  const [preview, showPreview] = useState(false)
  const equipmentCount = availableCurriculum.filter(lesson => lesson.level === '3D lesson').length

  return <div className="learning-home">
    <section className="home-opening">
      <div className="container home-opening-grid">
        <div className="home-opening-copy">
          <span className="eyebrow">ImmersEE · Experience Electrical Engineering</span>
          <h1>See how electrical<br className="home-wide-break" /> systems <em>work.</em></h1>
          <p>Look inside equipment, test an engineering prediction, and connect what you observe to the theory.</p>
          <div className="home-opening-actions">
            <Link className="button primary" to="/modules">Start Learning <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link className="button secondary" to="/laboratory"><FlaskConical size={18} aria-hidden="true" /> Explore Virtual Laboratory</Link>
          </div>
          <div className="home-intro-links">
            <a className="home-jump" href="#engineering-categories"><ArrowDown size={15} aria-hidden="true" /> Browse engineering categories</a>
            <button className="home-jump" type="button" onClick={() => tour.current?.showModal()}>Take a quick tour</button>
          </div>
        </div>
        <figure className="home-equipment">
          <img src="/models/three-phase-induction-motor/cutaway.webp" alt="Induction motor cutaway showing the rotor, windings, shaft and housing" width="960" height="640" fetchPriority="high" />
          <figcaption>
            <div><span>Featured equipment</span><strong>Three-Phase Induction Motor</strong></div>
            <button type="button" className="button secondary" onClick={() => { showPreview(true); dialog.current?.showModal() }}>
              <Box size={17} aria-hidden="true" /> Inspect in 3D
            </button>
          </figcaption>
        </figure>
      </div>
    </section>
    <div className="container home-facts" aria-label="Curriculum at a glance">
      {[[availableCurriculum.length, 'Lessons'], [equipmentCount, '3D lessons'], [availableCurriculum.length - equipmentCount, 'Scientific simulations'], [24, 'Calculators']].map(([value, label]) =>
        <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
    </div>
    <section className="container home-collection" id="engineering-categories">
      <header><h2>Explore engineering categories</h2><Link className="text-link" to="/explore">Category library <ArrowUpRight size={16} aria-hidden="true" /></Link></header>
      <div className="home-category-list">{activeCategories.map(category => <Link key={category.id} to={categoryUrl(category.id)} className="home-category-link">
        <img src={'/images/' + category.id + '.webp'} width="504" height="336" loading="lazy" alt="" />
        <div><h3>{category.title}</h3><p>{category.description}</p><span>{availableCurriculum.filter(lesson => lesson.category === category.id).length} lessons <ArrowRight size={15} aria-hidden="true" /></span></div>
      </Link>)}</div>
    </section>
    <section className="container home-collection">
      <header><h2>Featured 3D lessons</h2><Link className="text-link" to={lessonUrl}>Explore the motor <ArrowUpRight size={16} aria-hidden="true" /></Link></header>
      <div className="home-feature-grid">{featured.map(item => <Link className="home-feature" to={item.path} key={item.path}>
        <img src={item.image} alt="" loading="lazy" width="960" height="640" />
        <div><h3>{item.title} <ArrowUpRight size={16} aria-hidden="true" /></h3><p>{item.detail}</p></div>
      </Link>)}</div>
    </section>
    <section className="container home-collection">
      <header><h2>Put the theory to work</h2></header>
      <div className="home-tools">
        <Link to="/laboratory"><FlaskConical aria-hidden="true" /><span><strong>Virtual laboratory</strong> Make a prediction, collect synthetic data, and explain your results.</span><ArrowRight aria-hidden="true" /></Link>
        <Link to="/calculators"><Calculator aria-hidden="true" /><span><strong>Academic calculators</strong> Work through equations with units and intermediate steps.</span><ArrowRight aria-hidden="true" /></Link>
      </div>
    </section>
    <section className="container home-collection">
      <header><h2>How ImmersEE works</h2></header>
      <div className="home-feature-grid home-method">
        <article><BookOpen aria-hidden="true" /><h3>Build the concept</h3><p>Start with an explanation and a worked example, then revisit it at your own pace.</p></article>
        <article><Box aria-hidden="true" /><h3>Explore the model</h3><p>Inspect a component, vary a parameter, and compare the results.</p></article>
        <article><ClipboardCheck aria-hidden="true" /><h3>Check your understanding</h3><p>Read the assessment feedback and resume later with progress stored in this browser.</p></article>
      </div>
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
