import { block35 } from './block35Content'
import { block34 } from './block34Content'
import { block33 } from './block33Content'
import { block32 } from './block32Content'
import { block31 } from './block31Content'
import { block30 } from './block30Content'
import { block29 } from './block29Content'
import { block28 } from './block28Content'
import { block27 } from './block27Content'
import { block26 } from './block26Content'
import { block25 } from './block25Content'
import { block24 } from './block24Content'
import { block23 } from './block23Content'
import { block22 } from './block22Content'
import { block21 } from './block21Content'
import { block20 } from './block20Content'
import { block19 } from './block19Content'
import { block18 } from './block18Content'
import { block17 } from './block17Content'
import { block16 } from './block16Content'
import { block15 } from './block15Content'
import { block14 } from './block14Content'
import { block13 } from './block13Content'
import { block12 } from './block12Content'
import { block11 } from './block11Content'
import { block10 } from './block10Content'
import { block09 } from './block09Content'
import { block08 } from './block08Content'
import { block07 } from './block07Content'
import { block06 } from './block06Content'
import { block05 } from './block05Content'
import { block04 } from './block04Content'
import { block03 } from './block03Content'
import { block02 } from './block02Content'
import { block01 } from './block01Content'
import type { Course } from './types'
import { isCategoryAvailable } from '../categoryAvailability'
export const courses: Course[] = [...block01, ...block02, ...block03, ...block04, ...block05, ...block06, ...block07, ...block08, ...block09, ...block10, ...block11, ...block12, ...block13, ...block14, ...block15, ...block16, ...block17, ...block18, ...block19, ...block20, ...block21, ...block22, ...block23, ...block24, ...block25, ...block26, ...block27, ...block28, ...block29, ...block30, ...block31, ...block32, ...block33, ...block34, ...block35]
export const pathFor = (id: string) => '/learn/' + id
export const library: { id: string; category: Course['category']; title: string; path: string; level: string }[] = [
  {id: 'induction-motor', category: 'machines', title: 'Three-Phase Induction Motor', path: pathFor('induction-motor'), level: '3D lesson'},
  {id: 'dc-circuit', category: 'circuits', title: 'Interactive DC Circuit', path: '/activities/circuit', level: 'Practice activity'},
  ...courses.map(({id, category, title, activity}) => ({id, category, title, path: pathFor(id), level: activity.mode + ' lesson'})),
]
export const curriculum = library.filter(item => item.id !== 'dc-circuit')
export const availableLibrary = library.filter(item => isCategoryAvailable(item.category))
export const availableCurriculum = availableLibrary.filter(item => item.id !== 'dc-circuit')
export const categoryTopics = (category: Course['category']) => availableLibrary.filter(topic => topic.category === category)
