import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, Box, Check, ChevronRight, CircleHelp,
  ClipboardCheck, Compass, Gauge, ListChecks, RotateCw, Target, Zap,
} from 'lucide-react'
import type { EquipmentViewerAsset } from './courses/BlenderTransformerViewer'
import { equipmentAssetPath } from './courses/transformerAsset'
import type { MotorPartId } from './motorModel'
import type { MotorSections } from './progress'

type LessonProps = {
  progress: MotorSections
  saveProgress: (value: MotorSections) => void
  onQuiz: () => void
  onVisit: () => void
  bookmarked: boolean
  onBookmark: () => void
}

const MotorAssetViewer = lazy(() => import('./courses/BlenderTransformerViewer'))
const inductionAsset: EquipmentViewerAsset = {
  base: equipmentAssetPath('three-phase-induction-motor'),
  manifest: 'three-phase-induction-motor-components.json',
  equipmentName: 'three-phase induction motor', viewerLabel: 'Induction motor viewer',
  preview: 'assembled.webp', initialPose: 'cutaway',
  defaultParts: { assembled: 'housing', exploded: 'stator', cutaway: 'section_stator' },
}

function motorLessonPart(id: string): MotorPartId {
  if (id.includes('stator') || id.includes('winding') || id === 'magnetic_field' || id === 'terminal_block') return 'stator'
  if (id === 'rotor' || id === 'cage') return 'rotor'
  if (id === 'shaft' || id.endsWith('_bearing')) return 'shaft'
  if (id === 'fan' || id === 'fan_guard') return 'fan'
  return 'housing'
}

const stages = [
  {
    title: 'Motor overview',
    selected: 'housing',
    explanation: 'An induction motor converts alternating-current electrical energy into mechanical rotation. Explore the complete assembly and see how the housing supports its moving and stationary parts.',
  },
  {
    title: 'Parts and construction',
    selected: 'stator',
    explanation: 'The stationary stator surrounds a rotating rotor, with a small air gap between them. Select any component in the model or directory to see how it contributes to the assembly.',
  },
  {
    title: 'Operating principle',
    selected: 'rotor',
    explanation: 'Three-phase current in the stator produces a rotating magnetic field. The moving field induces current in the rotor. The interaction between the field and rotor current generates torque.',
  },
] as const

type ComponentInfo = {
  name: string
  label: string
  definition: string
  principle: string
  applications: string
  fact?: { title: string; equation: string; detail: string }
}

const components: Record<MotorPartId, ComponentInfo> = {
  housing: {
    name: 'Motor housing',
    label: 'STRUCTURAL COMPONENT',
    definition: 'The housing is the outer frame that protects the motor and holds its stationary parts in alignment.',
    principle: 'The frame holds the stator core while the end shields locate the bearings. External fins increase the surface area available for heat transfer.',
    applications: 'Finned housings are common in motors that drive pumps, fans, and machine tools.',
  },
  stator: {
    name: 'Stator',
    label: 'STATIONARY COMPONENT',
    definition: 'The stator is the fixed part of the motor. It contains insulated windings fitted into slots in a laminated steel core.',
    principle: 'Three phase currents, separated by 120 electrical degrees in time, combine with the spatial arrangement of the windings to produce a rotating magnetic field.',
    applications: 'The rotating stator field is used in induction motors that drive pumps, fans, compressors, and conveyors.',
    fact: {
      title: 'Synchronous speed',
      equation: 'nₛ = 120f / P',
      detail: 'nₛ is the field speed in rpm, f is supply frequency in Hz, and P is the number of poles. At 60 Hz, a 4-pole field rotates at 1,800 rpm.',
    },
  },
  rotor: {
    name: 'Squirrel-cage rotor',
    label: 'ROTATING COMPONENT',
    definition: 'The rotor is the rotating assembly inside the stator. Conductive bars in its steel core are joined by end rings to form a closed cage.',
    principle: 'The rotating stator field sweeps past the rotor bars and induces current. Its interaction with the field produces torque and turns the rotor.',
    applications: 'Cage rotors are widely used in industrial motors because they are robust and have no brushes or slip rings.',
    fact: {
      title: 'Slip during motoring',
      equation: 's = (nₛ − nᵣ) / nₛ',
      detail: 'nₛ is synchronous speed and nᵣ is rotor speed, both in rpm. Multiply the resulting ratio by 100 to express slip as a percentage.',
    },
  },
  shaft: {
    name: 'Output shaft',
    label: 'MECHANICAL OUTPUT',
    definition: 'The shaft is the rigid member that rotates with the rotor and carries torque to the load.',
    principle: 'Bearings let the shaft rotate while keeping the rotor centered in the stator. A coupling or pulley can connect the shaft to a driven machine.',
    applications: 'Shafts transmit rotation to loads such as pump impellers, conveyor drives, and fan assemblies.',
    fact: {
      title: 'Mechanical output power',
      equation: 'Pₒᵤₜ = Tω',
      detail: 'Torque T in N·m multiplied by angular speed ω in rad/s gives output power in watts.',
    },
  },
  fan: {
    name: 'Cooling fan',
    label: 'THERMAL COMPONENT',
    definition: 'Many enclosed motors use a shaft-mounted external fan to move cooling air across the outside of the frame.',
    principle: 'As the shaft turns, the fan draws air through its cover and over the housing fins. Moving air carries heat away from the motor.',
    applications: 'External shaft fans are common in totally enclosed fan-cooled motors used in industrial environments.',
  },
}

const objectiveList = [
  'Identify the main parts of an induction motor.',
  'Explain how the stator field produces rotor torque.',
  'Relate synchronous speed, rotor speed, and slip.',
]

function QuickCheck() {
  const [answer, setAnswer] = useState<number | null>(null)
  const options = ['The stator windings', 'The cooling fan']
  return (
    <section className="lesson-quick-check" aria-labelledby="lesson-quick-heading">
      <h3 id="lesson-quick-heading"><CircleHelp size={16} /> Quick check</h3>
      <p>Which component creates the rotating magnetic field?</p>
      <div className="lesson-quick-options">
        {options.map((option, index) => (
          <button
            type="button"
            key={option}
            className={answer === index ? (index === 0 ? 'is-correct' : 'is-incorrect') : ''}
            aria-pressed={answer === index}
            onClick={() => setAnswer(index)}
          >
            {option}
            {answer === index && index === 0 && <Check size={15} />}
          </button>
        ))}
      </div>
      {answer !== null && (
        <p className={answer === 0 ? 'lesson-correct' : 'lesson-retry'} role="status">
          {answer === 0
            ? 'Correct. Three-phase currents in the stator windings create the rotating field.'
            : 'The fan moves air over the motor housing. Think about where alternating current enters the motor.'}
        </p>
      )}
    </section>
  )
}

export default function Lesson({ onQuiz, onVisit, bookmarked, onBookmark, progress, saveProgress }: LessonProps) {
  const step = stages[progress.step] ? progress.step : 0
  const [selected, setSelected] = useState<MotorPartId>(() => step === 0 ? 'stator' : stages[step].selected)
  const [selectionRequest, requestPart] = useState<{ id: MotorPartId } | null>(null)
  const modelSelection = useCallback((id: string) => setSelected(motorLessonPart(id)), [])
  function selectFromLesson(id: MotorPartId) {
    setSelected(id)
    requestPart({ id })
  }
  const onVisitRef = useRef(onVisit)
  const info = components[selected]
  const stage = stages[step]

  useEffect(() => {
    onVisitRef.current()
  }, [])

  function changeStep(nextStep: number) {
    saveProgress({ step: nextStep, viewed: [...new Set([...progress.viewed, nextStep])] })
    selectFromLesson(stages[nextStep].selected)
  }

  return (
    <div className="lesson-page">
      <div className="lesson-breadcrumb" aria-label="Breadcrumb">
        <Link to="/explore">Explore</Link>
        <ChevronRight size={14} />
        <Link to="/explore/machines">Electrical Machines</Link>
      </div>
      <header className="lesson-heading">
        <div>
          <p className="lesson-eyebrow"><Zap size={15} /> ELECTRICAL MACHINES</p>
          <h1>Three-Phase Induction Motor</h1>
          <p>Explore the construction and operating principle of a squirrel-cage induction motor. Pending expert review.</p>
        </div>
        <button
          type="button"
          className="lesson-bookmark"
          aria-pressed={bookmarked}
          onClick={onBookmark}
        >
          <Bookmark fill={bookmarked ? 'currentColor' : 'none'} size={17} /> {bookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </header>

      <div className="lesson-grid">
        <aside className="lesson-side lesson-navigation" aria-label="Learning navigation">
          <div className="lesson-side-section">
            <h2><BookOpen size={17} /> Lesson navigation</h2>
            <div className="lesson-steps">
              {stages.map(({ title }, index) => (
                <button
                  type="button"
                  key={title}
                  onClick={() => changeStep(index)}
                  aria-current={index === step ? 'step' : undefined}
                  className={index === step ? 'is-active' : ''}
                >
                  <span className="lesson-step-number">{index + 1}</span>
                  {title}
                </button>
              ))}
            </div>
            <div className="lesson-progress-copy">
              <span>Sections viewed</span><strong>{progress.viewed.length} / {stages.length}</strong>
            </div>
            <progress className="lesson-progress" value={progress.viewed.length} max={stages.length} aria-label="Sections viewed" />
          </div>
          <div className="lesson-side-section lesson-directory">
            <h2><Box size={16} /> Components</h2>
            {(Object.entries(components) as [MotorPartId, ComponentInfo][]).map(([id, component]) => (
              <button
                type="button"
                key={id}
                className={id === selected ? 'is-active' : ''}
                aria-pressed={id === selected}
                onClick={() => selectFromLesson(id)}
              >
                <span className="lesson-part-dot" />
                {component.name}
                <ChevronRight size={14} />
              </button>
            ))}
          </div>
          <div className="lesson-side-section lesson-objectives">
            <h2><Target size={16} /> Learning objectives</h2>
            <ul>
              {objectiveList.map((objective) => <li key={objective}>{objective}</li>)}
            </ul>
          </div>
        </aside>

        <section className="lesson-center" aria-label="Motor visualization">
          <Suspense fallback={<p role="status">Loading induction motor viewer</p>}>
            <MotorAssetViewer asset={inductionAsset} initialPart={selected === 'stator' || selected === 'housing' ? `section_${selected}` : selected}
              selectionRequest={selectionRequest} onPart={modelSelection} />
          </Suspense>
          <article className="lesson-detail-card">
            <div className="lesson-stage-icon">{step === 2 ? <RotateCw size={21} /> : <Compass size={21} />}</div>
            <div>
              <h2>{stage.title}</h2>
              <p>{stage.explanation}</p>
              {step === 2 && (
                <ol className="lesson-flow" aria-label="Energy conversion in the induction motor">
                  <li><Zap size={16} /> Three-phase current</li>
                  <li><RotateCw size={16} /> Rotating field</li>
                  <li><Gauge size={16} /> Rotor torque</li>
                </ol>
              )}
            </div>
          </article>
        </section>

        <aside className="lesson-side lesson-information" aria-label="Component information">
          <div className="lesson-side-section" aria-live="polite">
            <p className="lesson-eyebrow">{info.label}</p>
            <h2 className="lesson-component-title">{info.name}</h2>
            <p>{info.definition}</p>
            <h3>How it works</h3>
            <p>{info.principle}</p>
            <h3>Engineering applications</h3>
            <p>{info.applications}</p>
            {info.fact && (
              <figure className="lesson-formula">
                <figcaption>{info.fact.title}</figcaption>
                <strong>{info.fact.equation}</strong>
                <p>{info.fact.detail}</p>
              </figure>
            )}
          </div>
          <QuickCheck />
        </aside>
      </div>

      <nav className="lesson-bottom" aria-label="Lesson actions">
        <button type="button" disabled={step === 0} onClick={() => changeStep(step - 1)}>
          <ArrowLeft size={17} /> Previous Lesson
        </button>
        <button type="button" className="lesson-quiz-button" onClick={onQuiz}>
          <ClipboardCheck size={17} /> Take Quiz
        </button>
        <button type="button" disabled={step === stages.length - 1} onClick={() => changeStep(step + 1)}>
          Next Lesson <ArrowRight size={17} />
        </button>
      </nav>
      <section className="lesson-detail-card"><div><h2>Predict, interact, observe and explain</h2><p>Predict whether the rotor keeps up with the rotating stator field. Animate the cutaway and compare the teal field arrow with the cage. Pause to inspect each part. Explain how relative motion induces rotor current. With a 1,500 rpm field and 8% slip, rotor speed is 1,500 × (1 − 0.08) = 1,380 rpm. Playback slows both rotations for inspection.</p></div></section>
      <p className="lesson-model-note"><ListChecks size={15} /> The cutaway and animation are schematic aids. Rotation speed and geometry are illustrative.</p>
      <p className="lesson-references">Further reading <a href="https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/pages/course-notes/">MIT OpenCourseWare · Electric Machines course notes</a></p>
    </div>
  )
}
