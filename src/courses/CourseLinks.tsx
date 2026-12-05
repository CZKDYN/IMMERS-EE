import './courses.css'
import { Link } from 'react-router-dom'
import { library } from './registry'
export function CourseLinks({topics}: {topics: typeof library}) {
  return <div className="course-list">{topics.map(topic=><Link key={topic.id} to={topic.path}>{topic.title}<small>{topic.level}</small></Link>)}</div>
}
