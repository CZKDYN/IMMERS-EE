import type { Progress } from './courses/types'
import {categoryTopics} from './courses/registry'
import {CourseLinks} from './courses/CourseLinks'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChevronRight, Grid2X2, Search } from 'lucide-react'
import { categories, categoryUrl, orderedCategories } from './catalog'
import { isCategoryAvailable } from './categoryAvailability'

function CategoryGrid({ items, progress }: { progress: Progress; items: readonly (typeof categories)[number][] }) {
  return (
    <div className="category-grid">
      {items.map((category) => {
        const available = isCategoryAvailable(category.id)
        const topics = categoryTopics(category.id)
        const completed = topics.filter(item => progress[item.id]?.result).length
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
              {available && <div className="category-card-module">
                {topics.length} lessons · {completed} completed
                <progress aria-label={category.title + ' lessons completed'} value={completed} max={topics.length} />
              </div>}
              <Link className="text-link" to={categoryUrl(category.id)} aria-label={(available ? 'Explore ' : 'About this category · ') + category.title}>
                {available ? 'Explore' : 'About this category'} <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}

export function Explore({ category, progress }: { category?: string; progress: Progress }) {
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
            {!available && <div className="category-preview">
              <p>This category is planned. You can study the active topics now or suggest a lesson.</p>
              <Link className="button secondary" to="/modules">Browse available lessons <ArrowRight size={17} /></Link>
              <Link className="text-link" to="/feedback">Suggest a topic</Link>
            </div>}
          </div>
          <img src={'/images/' + active.id + '.webp'} width="504" height="336" alt={'Illustration for ' + active.title} />
        </div>
        {available && <CourseLinks key={active.id} topics={categoryTopics(active.id)} progress={progress} />}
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
      {[true, false].map(available => {
        const group = items.filter(item => isCategoryAvailable(item.id) === available)
        return group.length > 0 && <section className="category-group" key={String(available)}>
          <h2>{available ? 'Active categories' : 'Upcoming categories'} <span>{group.length}</span></h2>
          <CategoryGrid items={group} progress={progress} />
        </section>
      })}
      {!items.length && <p className="library-empty" role="status">No categories match your search and filter.</p>}
    </section>
  )
}

export function MissingPage() {
  return (
    <section className="container content-page">
      <div className="page-heading recovery-panel">
        <span className="eyebrow">Unknown address</span>
        <h1>Page not found</h1>
        <p>Choose a topic from the engineering library to continue learning.</p>
        <Link to="/explore" className="button primary">Browse categories <ChevronRight size={17} /></Link>
        <Link className="text-link" to="/my-learning">Return to My Learning</Link>
      </div>
    </section>
  )
}
