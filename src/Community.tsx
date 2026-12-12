import { downloadJson } from './download'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, Box, Building2, CircleCheck, ClipboardList, Download, GraduationCap, HandHeart, Handshake, Landmark, MessageSquare, ShieldCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { categories, lessonUrl } from './catalog'
import './community.css'

const supportOptions = [
  { icon: Building2, title: 'Corporate sponsorship', description: 'Fund the development of models, diagrams, and lessons that students can access for free.' },
  { icon: GraduationCap, title: 'University partnerships', description: 'Help shape lessons around curriculum needs and contribute educator review.' },
  { icon: Landmark, title: 'Educational grants', description: 'Support open learning resources, accessibility improvements, and student evaluations.' },
  { icon: HandHeart, title: 'Voluntary donations', description: 'Individual contributions could help cover hosting and development costs. Donation collection is planned.' },
  { icon: Handshake, title: 'Institutional collaboration', description: 'Work with engineering societies, teaching labs, and other educational organizations.' },
  { icon: Box, title: 'Commissioned 3D models', description: 'Support development of original interactive models for classroom topics.' },
]

export function About() {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (hash !== '#educational-scope') return
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById('educational-scope')
      section?.focus({ preventScroll: true })
      section?.scrollIntoView()
    })
    return () => cancelAnimationFrame(frame)
  }, [hash, key])
  return (
    <section className="container content-page">
      <div className="community-intro">
        <div className="page-heading community-heading">
          <span className="eyebrow"><BookOpen size={16} /> About ImmersEE</span>
          <h1>Experience Electrical Engineering.</h1>
          <p>See how electrical equipment works, build intuition with conceptual exercises, and practice at your own pace. ImmersEE is free to use without an account.</p>
          <Link className="button primary" to="/explore">Explore the library <ArrowRight size={17} /></Link>
        </div>
        <img src="/images/renewables.webp" width="660" height="440" alt="Illustration of solar panels and wind turbines" />
      </div>
      <div className="community-grid">
        <article className="community-card">
          <Box size={24} aria-hidden="true" />
          <h2>Learn with 3D models</h2>
          <p>Rotate an induction motor, select its components, and follow how they work together to produce torque.</p>
          <Link className="text-link" to={lessonUrl}>Try the first lesson <ArrowRight size={15} /></Link>
        </article>
        <article className="community-card">
          <ClipboardList size={24} aria-hidden="true" />
          <h2>Practice at your own pace</h2>
          <p>Explore a conceptual circuit, work through calculator examples, and check your understanding with explanations.</p>
          <Link className="text-link" to="/quiz">Open the assessment <ArrowRight size={15} /></Link>
        </article>
        <article className="community-card">
          <ShieldCheck size={24} aria-hidden="true" />
          <h2>Keep progress on this device</h2>
          <p>Your bookmarks and quiz results are saved in this browser. The learning dashboard works without registration.</p>
          <Link className="text-link" to="/my-learning">Go to My Learning <ArrowRight size={15} /></Link>
        </article>
      </div>
      <section id="educational-scope" tabIndex={-1} className="community-scope">
        <h2>Educational scope</h2>
        <p>ImmersEE offers supplementary practice. The models simplify real equipment and the labs use synthetic readings. Use them to explore concepts. Leave real installation, operation and design decisions to qualified professionals.</p>
        <p>Independent educational review is pending. Check Tutor citations against your course materials and discuss discrepancies with your instructor.</p>
      </section>
    </section>
  )
}

export function Support() {
  return (
    <section className="container content-page">
      <div className="page-heading community-heading">
        <span className="eyebrow"><HandHeart size={16} /> Support ImmersEE</span>
        <h1>Help keep engineering education open.</h1>
        <p>Free access is central to ImmersEE. These are proposals for future support. ImmersEE currently accepts feedback and does not collect payments.</p>
      </div>
      <div className="community-grid">
        {supportOptions.map(({ icon: Icon, title, description }) => (
          <article className="community-card" key={title}>
            <Icon size={24} aria-hidden="true" />
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <div className="community-callout">
        <div>
          <h2>Help shape the next lessons</h2>
          <p>Tell us what you found useful and which topics you’d like to see.</p>
        </div>
        <Link className="button secondary" to="/feedback">Give feedback <ArrowRight size={17} /></Link>
      </div>
    </section>
  )
}

const ratingQuestions = [
  { name: 'usefulness', label: 'How useful was ImmersEE for your learning?', choices: ['Very useful', 'Somewhat useful', 'Neutral', 'Somewhat unhelpful', 'Very unhelpful'] },
  { name: 'navigation', label: 'How easy was it to find your way around?', choices: ['Very easy', 'Somewhat easy', 'Neutral', 'Somewhat difficult', 'Very difficult'] },
  { name: 'visualization', label: 'How would you rate the 3D visualization?', choices: ['Excellent', 'Good', 'Fair', 'Poor', 'Very poor', 'I did not use it'] },
  { name: 'clarity', label: 'How clear were the explanations?', choices: ['Very clear', 'Somewhat clear', 'Neutral', 'Somewhat unclear', 'Very unclear'] },
  { name: 'satisfaction', label: 'How satisfied were you overall?', choices: ['Very satisfied', 'Somewhat satisfied', 'Neutral', 'Somewhat dissatisfied', 'Very dissatisfied'] },
  { name: 'returnIntent', label: 'How likely are you to use ImmersEE again?', choices: ['Very likely', 'Somewhat likely', 'Unsure', 'Somewhat unlikely', 'Very unlikely'] },
]

const feedbackKey = 'immersee.survey.v1'

type FeedbackResponse = Record<string, string>

function readFeedback(): FeedbackResponse | null {
  try {
    const raw = localStorage.getItem(feedbackKey)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    return Object.fromEntries(Object.entries(value).filter(([, answer]) => typeof answer === 'string'))
  } catch {
    return null
  }
}

export function Feedback() {
  const [saved, setSaved] = useState(readFeedback)
  const [formVersion, setFormVersion] = useState(0)
  const [status, setStatus] = useState<{ message: string; tone: 'success' | 'notice' } | null>(null)

  function clearFeedback() {
    try {
      localStorage.removeItem(feedbackKey)
    } catch {
      setStatus({ message: 'Browser storage is unavailable. Use your browser settings to clear saved site data.', tone: 'notice' })
      return
    }
    setSaved(null)
    setFormVersion(version => version + 1)
    setStatus({ message: 'Saved feedback cleared.', tone: 'success' })
  }

  function saveFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const entries = Array.from(new FormData(event.currentTarget).entries(), ([name, value]) => [name, String(value).trim()] as const)
    const response = Object.fromEntries(entries.filter(([, value]) => value !== ''))
    if (!Object.keys(response).length) {
      setStatus({ message: 'Add at least one response before saving.', tone: 'notice' })
      return
    }
    setSaved(response)
    try {
      localStorage.setItem(feedbackKey, JSON.stringify(response))
      setStatus({ message: 'Feedback saved in this browser. Download a copy if you’d like to share it.', tone: 'success' })
    } catch {
      setStatus({ message: 'Browser storage is unavailable. You can download your feedback while this page is open.', tone: 'notice' })
    }
  }

  return (
    <section className="container content-page">
      <div className="page-heading community-heading">
        <span className="eyebrow"><MessageSquare size={16} /> Student feedback</span>
        <h1>What was your experience?</h1>
        <p>Share what helped you learn and what could improve. Every question is optional. Leave out your name, email address, and other personal information.</p>
      </div>
      <form key={formVersion} className="community-feedback" onSubmit={saveFeedback} onChange={() => setStatus(null)} aria-describedby="feedback-storage">
        <p className="feedback-storage" id="feedback-storage"><ShieldCheck size={19} aria-hidden="true" /> Your latest response stays in this browser. Download a copy if you choose to share it with the project team.</p>
        <fieldset>
          <legend>Your experience</legend>
          <div className="community-form-grid">
            {ratingQuestions.map(({ name, label, choices }) => (
              <label className="community-field" key={name}>
                {label}
                <select name={name} defaultValue={saved?.[name] ?? ''}>
                  <option value="">Select an answer</option>
                  {choices.map((choice) => <option key={choice}>{choice}</option>)}
                </select>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Help us improve</legend>
          <div className="community-form-grid">
            <label className="community-field">
              Did you encounter any technical difficulties?
              <textarea placeholder="Which page or control was difficult to use?" name="technicalDifficulties" rows={4} maxLength={1000} defaultValue={saved?.technicalDifficulties ?? ''} />
            </label>
            <label className="community-field">
              What would you improve?
              <textarea placeholder="What would make a concept easier to understand?" name="improvements" rows={4} maxLength={1000} defaultValue={saved?.improvements ?? ''} />
            </label>
            <label className="community-field">
              Which topic would you like to learn next?
              <select name="preferredTopic" defaultValue={saved?.preferredTopic ?? ''}>
                <option value="">Select a topic</option>
                {categories.map(({ id, title }) => <option key={id}>{title}</option>)}
              </select>
            </label>
          </div>
        </fieldset>
        <div className="community-form-actions">
          <button className="button primary" type="submit">Save feedback</button>
          {saved && <button className="button secondary" type="button" onClick={() => downloadJson('immersee-feedback.json', saved)}><Download size={16} /> Download saved feedback</button>}
          {saved && <button className="button secondary" type="button" onClick={clearFeedback}>Clear saved feedback</button>}
        </div>
        <div className="community-form-status" role="status">
          {status && (status.tone === 'success' ? <CircleCheck size={18} aria-hidden="true" /> : null)}
          {status?.message}
        </div>
      </form>
    </section>
  )
}
