import { categoryAvailability, isCategoryAvailable } from './categoryAvailability'
export const lessonUrl = '/learn/induction-motor'

export const circuitUrl = '/activities/circuit'

export const categories = [
  { id: 'fundamentals', title: 'Electrical Fundamentals', description: 'Circuits, Ohm’s law, Kirchhoff’s laws, and the essentials of AC and DC.', topics: 'Circuits · Ohm’s law · AC and DC' },
  { id: 'circuits', title: 'Electrical Circuits', description: 'Trace voltage, current, and resistance through an ideal DC circuit.', topics: 'Voltage · Current · Resistance' },
  { id: 'machines', title: 'Electrical Machines', description: 'Look inside motors, generators, transformers, and alternators.', topics: 'Motors · Generators · Transformers' },
  { id: 'power', title: 'Power Systems', description: 'Follow electricity from generation through transmission and distribution.', topics: 'Generation · Transmission · Substations' },
  { id: 'protection', title: 'Electrical Protection', description: 'Understand how circuit breakers, fuses, and relays protect electrical systems.', topics: 'Circuit breakers · Fuses · Protective relays' },
  { id: 'electronics', title: 'Electronics', description: 'Explore the behavior of resistors, capacitors, diodes, and transistors.', topics: 'Resistors · Capacitors · Semiconductors' },
  { id: 'renewables', title: 'Renewable Energy', description: 'Explore solar, wind, hydropower, and the role of energy storage.', topics: 'Solar · Wind · Hydropower · Storage' },
  { id: 'automation', title: 'Industrial Automation', description: 'See how PLCs, sensors, and control systems work together in industry.', topics: 'PLCs · Sensors · Control systems' },
  { id: 'instrumentation', title: 'Electrical Instrumentation', description: 'Learn how multimeters and oscilloscopes measure electrical signals.', topics: 'Multimeters · Oscilloscopes · Measurement' },
  { id: 'magnetism', title: 'Electromagnetism', description: 'Visualize magnetic fields and the principles of electromagnetic induction.', topics: 'Magnetic fields · Induction' },
  { id: 'design', title: 'Electrical Design', description: 'Read engineering symbols, diagrams, and conceptual electrical layouts.', topics: 'Symbols · Diagrams · System layouts' },
  { id: 'control', title: 'Control Systems', description: 'Explore how feedback, sensors, and controllers shape the behavior of a system.', topics: 'Feedback · Stability · Controllers' },
] as const

export const categoryUrl = (id: string) => '/explore/' + id

type Category = typeof categories[number]
const categoryOrder = Object.keys(categoryAvailability)
export const activeCategories = categories.filter(item => isCategoryAvailable(item.id))
  .sort((a, b) => categoryOrder.indexOf(a.id) - categoryOrder.indexOf(b.id))
export const upcomingCategories = categories.filter(item => !isCategoryAvailable(item.id))
export const orderedCategories: readonly Category[] = [...activeCategories, ...upcomingCategories]
