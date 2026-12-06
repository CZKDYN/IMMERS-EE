import type { Course } from './courses/types'

export const categoryAvailability = {
  machines: 'active',
  power: 'active',
  protection: 'active',
  instrumentation: 'active',
  renewables: 'active',
  fundamentals: 'coming-soon',
  circuits: 'coming-soon',
  electronics: 'coming-soon',
  automation: 'coming-soon',
  magnetism: 'coming-soon',
  design: 'coming-soon',
  control: 'coming-soon',
} as const satisfies Record<Course['category'], 'active' | 'coming-soon'>

export function isCategoryAvailable(category: Course['category']) {
  return categoryAvailability[category] === 'active'
}
