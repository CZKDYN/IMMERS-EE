import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity, ArrowLeft, ArrowRight, Bookmark, BookOpen, Check, ChevronRight, CircleHelp,
  Clock3, GraduationCap, History, Layers3, RotateCcw, Target, Trophy, X, Zap,
} from 'lucide-react'
import './learning.css'

const motorTitle = 'Three-Phase Induction Motor'
const motorPath = '/learn/induction-motor'

const upcomingModules = [
  { title: 'DC Circuits and Ohm’s Law', topic: 'Electrical Fundamentals', description: 'Follow current through series and parallel circuits.', icon: Zap },
  { title: 'Single-Phase Transformers', topic: 'Electrical Machines', description: 'Explore how magnetic flux couples two windings.', icon: Layers3 },
  { title: 'Solar Photovoltaic Systems', topic: 'Renewable Energy', description: 'Trace how solar cells convert light into electrical energy.', icon: Activity },
]

export function Modules() {
  return (
    <div className="learning-shell">
      <header className="learning-heading">
        <p className="learning-eyebrow"><BookOpen size={16} /> Guided learning</p>
        <h1>Learning Modules</h1>
        <p>Explore engineering concepts through interactive models and short assessments at your own pace.</p>
      </header>
      <article className="learning-feature">
        <div className="learning-feature-copy">
          <p className="learning-eyebrow"><Zap size={15} /> Electrical Machines</p>
          <h2>{motorTitle}</h2>
          <p>Look inside an induction motor, identify its components, and discover how a rotating magnetic field produces torque.</p>
          <div className="learning-meta">
            <span><Clock3 size={16} /> 15 min</span>
            <span><Layers3 size={16} /> Interactive 3D</span>
            <span><Target size={16} /> 5-question assessment</span>
          </div>
          <Link className="learning-button learning-primary" to={motorPath}>Open module <ArrowRight size={17} /></Link>
        </div>
        <img src="/images/motor-hero.webp" alt="Cutaway of an electric motor showing its copper windings" />
      </article>
      <section className="learning-section" aria-labelledby="practiceActivities">
        <h2 id="practiceActivities">Practice activities</h2>
        <div className="learning-activity-list">
          <Link className="learning-card learning-activity" to="/activities/circuit">
            <span className="learning-icon"><Activity size={21} /></span>
            <div><h3>Explore a DC circuit</h3><p>Adjust circuit settings and apply Ohm’s law.</p></div>
            <ArrowRight size={19} />
          </Link>
          <Link className="learning-card learning-activity" to="/quiz">
            <span className="learning-icon"><Target size={21} /></span>
            <div><h3>Induction motor assessment</h3><p>Identify components and explain how the motor works.</p></div>
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>
      <section className="learning-section" aria-labelledby="upcomingModules">
        <h2 id="upcomingModules">Upcoming modules</h2>
        <div className="learning-upcoming-grid">
          {upcomingModules.map(({ title, topic, description, icon: Icon }) => (
            <article className="learning-card learning-upcoming" key={title}>
              <span className="learning-coming">Coming Soon</span>
              <div className="learning-icon"><Icon size={20} /></div>
              <p className="learning-tag">{topic}</p>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

const matchingTerms = ['Stator', 'Rotor', 'Shaft']
const matchingOptions = [
  'Carries mechanical torque to the load',
  'Contains windings that create the rotating field',
  'Turns as induced currents interact with the field',
]

type ChoiceQuestion = {
  kind: 'choice'
  format: string
  prompt: string
  diagram?: 'components' | 'airGap'
  options: string[]
  answer: number
  explanation: string
}
type MatchingQuestion = {
  kind: 'matching'
  format: string
  prompt: string
  answers: number[]
  explanation: string
}
type Question = ChoiceQuestion | MatchingQuestion

const questions: Question[] = [
  {
    kind: 'choice',
    format: 'Component identification',
    diagram: 'components',
    prompt: 'Which marker points to the rotor?',
    options: ['A', 'B', 'C'],
    answer: 1,
    explanation: 'Marker B points to the rotor, which turns inside the stationary stator (A). The shaft (C) transmits torque to the load.',
  },
  {
    kind: 'choice',
    format: 'Diagram labeling',
    diagram: 'airGap',
    prompt: 'What belongs in the blank label?',
    options: ['Rotor bar', 'Air gap', 'Stator winding', 'Drive shaft'],
    answer: 1,
    explanation: 'The air gap is the narrow radial clearance between the stator and rotor. It lets the rotor turn freely while magnetic flux crosses between the two.',
  },
  {
    kind: 'matching',
    format: 'Concept matching',
    prompt: 'Match each component to its function.',
    answers: [1, 2, 0],
    explanation: 'Stator windings create the rotating field, induced currents in the rotor contribute to torque, and the shaft transfers mechanical torque to the load.',
  },
  {
    kind: 'choice',
    format: 'Operating principle',
    prompt: 'What induces current in the rotor during normal motor operation?',
    options: [
      'The cooling fan spinning with the shaft',
      'A direct electrical connection between the stator and the rotor bars',
      'Relative motion between the rotating magnetic field and the rotor',
      'The rotor and the rotating field moving at exactly the same speed',
    ],
    answer: 2,
    explanation: 'Relative motion causes the magnetic flux linked by the rotor conductors to change. This induces an electromotive force and current in the closed rotor circuits.',
  },
  {
    kind: 'choice',
    format: 'Apply a formula',
    prompt: 'A four-pole motor is supplied at 50 Hz. What is the synchronous speed of its rotating field?',
    options: ['750 rpm', '1,500 rpm', '3,000 rpm', '6,000 rpm'],
    answer: 1,
    explanation: 'Use nₛ = 120f ÷ P. Substituting f = 50 Hz and P = 4 poles gives nₛ = 120 × 50 ÷ 4 = 1,500 rpm. A loaded induction motor runs a little slower.',
  },
]

function MotorDiagram({ variant, selected, onSelect, checked }: {
  variant: 'components' | 'airGap'
  selected: number | null
  onSelect: (index: number) => void
  checked: boolean
}) {
  const componentMarkers = [
    { text: 'A', x: 18, y: 19, point: [210, 56] },
    { text: 'B', x: 81, y: 26, point: [296, 97] },
    { text: 'C', x: 81, y: 77, point: [248, 126] },
  ]

  return (
    <figure className="learning-diagram">
      <div className="learning-diagram-canvas">
        <svg viewBox="0 0 496 252" role="img" aria-label={variant === 'airGap' ? 'Motor end view with a callout pointing between the inner rotor and outer stator' : 'Motor end view with marker A on the outer ring, B on the inner disc, and C on the center cylinder'}>
          <circle cx="248" cy="126" r="108" fill="none" stroke="var(--line)" strokeDasharray="3 6" />
          <path d="M126 126h244M248 5v242" stroke="var(--line)" strokeDasharray="2 6" />
          <circle cx="248" cy="126" r="91" className="learning-schematic-shell" />
          <circle cx="248" cy="126" r="76" fill="var(--panel)" stroke="var(--accent)" strokeWidth="1" />
          {Array.from({ length: 12 }, (_, index) => (
            <g transform={`rotate(${index * 30} 248 126)`} key={index}>
              <rect x="244" y="41" width="8" height="8" rx="2" fill="#df8c5a" />
            </g>
          ))}
          <circle cx="248" cy="126" r="65" className="learning-schematic-rotor" />
          {Array.from({ length: 12 }, (_, index) => (
            <circle key={index} cx="248" cy="70" r="3" fill="#e8a977" transform={`rotate(${index * 30} 248 126)`} />
          ))}
          <circle cx="248" cy="126" r="29" fill="none" stroke="#6e95b4" strokeWidth="1" />
          <circle cx="248" cy="126" r="21" className="learning-schematic-shaft" />
          {variant === 'components' ? componentMarkers.map(({ text, x, y, point }, index) => (
            <g className={`learning-schematic-line${selected === index ? ' is-selected' : ''}`} key={text}>
              <path d={`M${x * 4.96},${y * 2.52} H${x < 50 ? point[0] - 30 : point[0] + 28} L${point[0]},${point[1]}`} />
              <circle cx={point[0]} cy={point[1]} r="3" />
            </g>
          )) : (
            <g className="learning-schematic-line is-selected">
              <path d="M278 190l34 16h75" />
              <circle cx="278" cy="190" r="4" />
            </g>
          )}
        </svg>
        {variant === 'components' ? componentMarkers.map(({ text, x, y }, index) => (
          <button key={text} type="button" className={`learning-marker${selected === index ? ' is-selected' : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }} aria-label={`Select marker ${text}`}
            aria-pressed={selected === index} disabled={checked} onClick={() => onSelect(index)}>
            {text}
          </button>
        )) : (
          <span className="learning-marker learning-blank" style={{ left: '80%', top: '82%' }}>?</span>
        )}
      </div>
      <figcaption>Simplified motor end view</figcaption>
    </figure>
  )
}

export function Quiz({ onComplete }: { onComplete: (score: number, total: number) => void }) {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [matches, setMatches] = useState<(number | null)[]>(() => matchingTerms.map(() => null))
  const [checked, setChecked] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const promptHeading = useRef<HTMLHeadingElement>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const changedStep = useRef(false)
  const question = questions[step]
  const total = questions.length
  const isMatching = question.kind === 'matching'
  const hasSelection = isMatching ? matches.every((match) => match !== null) : selected !== null

  useEffect(() => {
    if (finished) resultHeading.current?.focus()
    else if (changedStep.current) promptHeading.current?.focus()
  }, [step, finished])

  function checkAnswer() {
    if (!hasSelection || checked !== null) return
    const correct = question.kind === 'matching'
      ? question.answers.every((answer, index) => matches[index] === answer)
      : selected === question.answer
    setChecked(correct)
    if (correct) setScore((current) => current + 1)
  }

  function resetQuestion() {
    setSelected(null)
    setMatches(matchingTerms.map(() => null))
    setChecked(null)
  }

  function nextQuestion() {
    if (checked === null) return
    if (step + 1 === total) {
      setFinished(true)
      onComplete(score, total)
      return
    }
    changedStep.current = true
    setStep((current) => current + 1)
    resetQuestion()
  }

  function retry() {
    changedStep.current = true
    setStep(0)
    setScore(0)
    setFinished(false)
    resetQuestion()
  }

  return (
    <div className="learning-shell learning-quiz-shell">
      <Link className="learning-back" to={motorPath}><ArrowLeft size={16} /> Back to module</Link>
      <header className="learning-heading">
        <p className="learning-eyebrow"><Target size={16} /> Knowledge assessment</p>
        <h1>{motorTitle}</h1>
        <p>Review the motor’s main components and test your understanding of how it works.</p>
      </header>
      {finished ? (
        <section className="learning-card learning-results" aria-labelledby="assessmentResults">
          <div className="learning-icon"><Trophy size={27} /></div>
          <h2 id="assessmentResults" ref={resultHeading} tabIndex={-1}>Assessment complete</h2>
          <p className="learning-result-score">{score}<span> / {total}</span></p>
          <p>You answered {score} of {total} questions correctly.</p>
          <div className="learning-result-actions">
            <button type="button" className="learning-button" onClick={retry}><RotateCcw size={16} /> Try again</button>
            <Link className="learning-button learning-primary" to="/my-learning">View My Learning <ArrowRight size={16} /></Link>
          </div>
        </section>
      ) : (
        <section className="learning-card learning-question" aria-labelledby="questionHeading">
          <div className="learning-question-status">
            <span>Question {step + 1} of {total}</span>
            <span>{question.format}</span>
          </div>
          <div className="learning-progress" role="progressbar" aria-label="Questions answered" aria-valuenow={step + Number(checked !== null)} aria-valuemin={0} aria-valuemax={total}>
            {questions.map((entry, index) => <span key={entry.format} className={index <= step ? 'is-active' : ''} />)}
          </div>
          <h2 id="questionHeading" tabIndex={-1} ref={promptHeading}>{question.prompt}</h2>
          {question.kind === 'choice' && question.diagram && (
            <MotorDiagram variant={question.diagram} selected={selected} onSelect={setSelected} checked={checked !== null} />
          )}
          <form onSubmit={(event) => { event.preventDefault(); checkAnswer() }}>
            {question.kind === 'matching' ? (
              <fieldset className="learning-matches" aria-label="Component functions" disabled={checked !== null}>
                {matchingTerms.map((term, index) => (
                  <label className={`learning-match${checked !== null && matches[index] === question.answers[index] ? ' is-correct' : ''}`} key={term}>
                    <span>{term}</span>
                    <select value={matches[index] ?? ''} onChange={(event) => {
                      const value = event.target.value
                      setMatches((current) => current.map((match, position) => position === index ? (value === '' ? null : Number(value)) : match))
                    }}>
                      <option value="">Choose a function</option>
                      {matchingOptions.map((option, optionIndex) => <option value={optionIndex} key={option}>{option}</option>)}
                    </select>
                  </label>
                ))}
              </fieldset>
            ) : (
              <fieldset className={`learning-options${question.diagram === 'components' ? ' learning-marker-options' : ''}`} aria-label="Possible answers" disabled={checked !== null}>
                {question.options.map((option, index) => {
                  const isCorrect = checked !== null && index === question.answer
                  const isIncorrect = checked === false && selected === index
                  return (
                    <label className={`learning-option${selected === index ? ' is-selected' : ''}${isCorrect ? ' is-correct' : ''}${isIncorrect ? ' is-incorrect' : ''}`} key={option}>
                      <input type="radio" name="assessment-option" value={index} checked={selected === index} onChange={() => setSelected(index)} />
                      <span>{question.diagram === 'components' ? `Marker ${option}` : option}</span>
                      {isCorrect && <Check size={17} aria-label="Correct answer" />}
                      {isIncorrect && <X size={17} aria-label="Incorrect answer" />}
                    </label>
                  )
                })}
              </fieldset>
            )}
            {checked !== null && (
              <div className={`learning-feedback${checked ? ' is-correct' : ' is-incorrect'}`} role="status">
                {checked ? <Check size={20} /> : <CircleHelp size={20} />}
                <div>
                  <strong>{checked ? 'Correct' : 'Review this concept'}</strong>
                  <p>{question.explanation}</p>
                </div>
              </div>
            )}
            <div className="learning-question-actions">
              {checked === null ? (
                <button type="submit" className="learning-button learning-primary" disabled={!hasSelection}>Check answer <Check size={17} /></button>
              ) : (
                <button type="button" className="learning-button learning-primary" onClick={nextQuestion}>
                  {step + 1 === total ? 'See results' : 'Next question'} <ArrowRight size={17} />
                </button>
              )}
            </div>
          </form>
        </section>
      )}
    </div>
  )
}

export function Dashboard({ visited, bookmarked, result }: {
  visited: boolean
  bookmarked: boolean
  result: { score: number; total: number } | null
}) {
  const stats = [
    { name: 'Modules explored', value: visited ? '1' : '0', icon: BookOpen },
    { name: 'Completed modules', value: result ? '1 / 1' : '0 / 1', icon: Check },
    { name: 'Latest quiz score', value: result ? `${result.score} / ${result.total}` : '—', icon: Trophy },
  ]

  return (
    <div className="learning-shell">
      <header className="learning-heading">
        <p className="learning-eyebrow"><GraduationCap size={17} /> Student dashboard</p>
        <h1>My Learning</h1>
        <p>Welcome to your learning space. Pick up a module, review your quiz results, or revisit a saved topic.</p>
      </header>
      <div className="learning-stat-grid">
        {stats.map(({ name, value, icon: Icon }) => (
          <section className="learning-card learning-stat" key={name}>
            <span className="learning-icon"><Icon size={21} /></span>
            <div><strong>{value}</strong><p>{name}</p></div>
          </section>
        ))}
      </div>
      <div className="learning-dashboard-grid">
        <section className="learning-card learning-dashboard-main">
          <h2>{visited && !result ? 'Continue Learning' : 'Recommended Module'}</h2>
          <div className="learning-dashboard-motor">
            <img src="/images/motor-hero.webp" alt="" />
            <div>
              <p className="learning-tag">Electrical Machines</p>
              <h3>{motorTitle}</h3>
              <p>{result ? 'Revisit the motor and review its working principle.' : 'Explore how three-phase electricity creates rotation.'}</p>
              <Link to={motorPath} className="learning-inline-link">{result ? 'Review module' : visited ? 'Resume module' : 'Start module'} <ArrowRight size={16} /></Link>
            </div>
          </div>
          <div className="learning-dashboard-progress">
            <p><strong>Learning progress</strong><span>{result ? '1 of 1 module completed' : '0 of 1 module completed'}</span></p>
            <progress aria-label="Available modules completed" max={1} value={result ? 1 : 0} />
          </div>
        </section>
        <section className="learning-card learning-dashboard-side">
          <h2><Bookmark size={19} /> Bookmarked topics</h2>
          {bookmarked ? (
            <Link className="learning-dashboard-row" to={motorPath}><span>{motorTitle}</span><ChevronRight size={17} /></Link>
          ) : (
            <p>Bookmark a topic in the learning workspace to find it here.</p>
          )}
          <h2><History size={19} /> Recently viewed</h2>
          {visited ? (
            <Link className="learning-dashboard-row" to={motorPath}><span>{motorTitle}</span><ChevronRight size={17} /></Link>
          ) : (
            <p>Modules you open will appear here.</p>
          )}
          <h2><Check size={19} /> Completed modules</h2>
          {result ? (
            <Link className="learning-dashboard-row" to={motorPath}><span>{motorTitle}</span><ChevronRight size={17} /></Link>
          ) : (
            <p>Complete a module assessment to record it here.</p>
          )}
          <h2><Target size={19} /> Quiz results</h2>
          {result ? (
            <Link className="learning-dashboard-row" to="/quiz"><span>Induction motor assessment</span><strong>{result.score}/{result.total}</strong></Link>
          ) : (
            <p>Finish an assessment to see your score here.</p>
          )}
        </section>
      </div>
    </div>
  )
}

function CircuitDiagram({ closed }: { closed: boolean }) {
  return (
    <figure className={`learning-circuit-figure${closed ? ' is-closed' : ''}`}>
      <svg viewBox="0 0 480 278" role="img" aria-label={closed ? 'The closed switch completes a loop between the battery and resistor' : 'The open switch interrupts the path between the battery and resistor'}>
        <g className="learning-circuit-wire">
          <path d="M108 117V83h111m42 0h112v36m0 58v39H108v-75" />
          <path d="M84 117h48m-39 24h30" />
          <path d="M373 119l-12 6 24 8-24 8 24 8-24 8 24 8-12 12" />
          <path d={closed ? 'M219 83h42' : 'M219 83l38-23'} />
          <circle cx="219" cy="83" r="4" />
          <circle cx="261" cy="83" r="4" />
        </g>
        {closed && (
          <g className="learning-circuit-current" aria-hidden="true">
            <path d="M108 113V83h265v30" />
            <path d="M373 183v33H108v-71" />
          </g>
        )}
        <g className="learning-circuit-labels">
          <text x="108" y="255" textAnchor="middle">Battery</text>
          <text x="240" y="46" textAnchor="middle">{closed ? 'Closed switch' : 'Open switch'}</text>
          <text x="373" y="255" textAnchor="middle">Resistor</text>
          <text x="62" y="119" textAnchor="middle">+</text>
          <text x="62" y="146" textAnchor="middle">−</text>
        </g>
      </svg>
      <figcaption>{closed ? 'The markers show conventional current around the closed loop.' : 'No current flows across the break in the loop.'}</figcaption>
    </figure>
  )
}

const circuitUnits = new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 })

export function Circuit() {
  const [voltage, setVoltage] = useState(12)
  const [resistance, setResistance] = useState(6)
  const [closed, setClosed] = useState(true)
  const [prediction, setPrediction] = useState('')
  const [correct, setCorrect] = useState<boolean | null>(null)
  const current = closed ? voltage / resistance : 0
  const watts = current ** 2 * resistance
  const value = Number(prediction)

  return (
    <div className="learning-shell learning-circuit-shell">
      <Link className="learning-back" to="/modules"><ArrowLeft size={16} /> Back to modules</Link>
      <header className="learning-heading">
        <p className="learning-eyebrow"><Zap size={16} /> Electrical circuits</p>
        <h1>Explore a DC circuit</h1>
        <p>Change the voltage, resistance, and switch position to see how they affect current in an ideal circuit.</p>
      </header>
      <div className="learning-circuit-layout">
        <section className="learning-card learning-circuit-model" aria-labelledby="circuitModelTitle">
          <h2 id="circuitModelTitle">Series circuit</h2>
          <div className="learning-circuit-output" aria-label="Calculated circuit values">
            <div><span>Current</span><strong>{circuitUnits.format(current)} A</strong></div>
            <div><span>Resistor power</span><strong>{circuitUnits.format(watts)} W</strong></div>
          </div>
          <CircuitDiagram closed={closed} />
          <p className="learning-circuit-reason">
            {closed
              ? `The closed switch completes the circuit. I = V ÷ R = ${voltage} V ÷ ${resistance} Ω ${Number(current.toFixed(3)) === current ? '=' : '≈'} ${circuitUnits.format(current)} A. The resistor dissipates power according to P = I²R.`
              : 'The open switch breaks the circuit. Current is 0 A, so the resistor dissipates 0 W.'}
          </p>
        </section>
        <section className="learning-card learning-circuit-controls" aria-labelledby="circuitControlsTitle">
          <h2 id="circuitControlsTitle">Circuit settings</h2>
          <label className="learning-range-control">
            <span>Battery voltage <strong>{voltage} V</strong></span>
            <input type="range" min="1" max="24" aria-label="Battery voltage" aria-valuetext={`${voltage} volts`} value={voltage} onChange={(event) => setVoltage(event.target.valueAsNumber)} />
          </label>
          <label className="learning-range-control">
            <span>Resistance <strong>{resistance} Ω</strong></span>
            <input type="range" min="1" max="100" aria-label="Resistance" aria-valuetext={`${resistance} ohms`} value={resistance} onChange={(event) => setResistance(event.target.valueAsNumber)} />
          </label>
          <div className="learning-switch-control">
            <span>Switch</span>
            <button type="button" className="learning-button" role="switch" aria-checked={closed} aria-label="Circuit switch" onClick={() => setClosed(!closed)}>
              {closed ? 'Closed' : 'Open'}
            </button>
          </div>
          <section className="learning-formula-exercise" aria-labelledby="circuitExerciseTitle">
            <h2 id="circuitExerciseTitle">Apply Ohm’s law</h2>
            <p>A closed circuit has a 9 V battery and a 12 Ω resistor. What current flows through the resistor?</p>
            <form onSubmit={(event) => { event.preventDefault(); setCorrect(Math.abs(value - .75) < .001) }}>
              <label htmlFor="circuitPrediction">Your answer in amperes</label>
              <div className="learning-exercise-input">
                <input id="circuitPrediction" type="number" min="0" step="any" required value={prediction} onChange={(event) => {
                  setPrediction(event.target.value)
                  setCorrect(null)
                }} />
                <button type="submit" className="learning-button learning-primary" disabled={!prediction.trim() || !Number.isFinite(value)}>Check answer</button>
              </div>
            </form>
            {correct !== null && (
              <div className={`learning-feedback${correct ? ' is-correct' : ' is-incorrect'}`} role="status">
                {correct ? <Check size={18} /> : <CircleHelp size={18} />}
                <div><strong>{correct ? 'Correct' : 'Check your calculation'}</strong><p>I = V ÷ R = 9 V ÷ 12 Ω = 0.75 A.</p></div>
              </div>
            )}
          </section>
        </section>
      </div>
    </div>
  )
}
