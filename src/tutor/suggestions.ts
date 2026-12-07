import type { WorkspaceContext } from './lessonContext'

const componentQuestion = 'What does this component do?'

export function workspaceSuggestions(current: WorkspaceContext | undefined) {
  const suggestions: string[] = []
  if (current?.equipment) {
    suggestions.push(componentQuestion)
    if (/laminat/i.test(current.equipment.description) && /eddy.currents?/i.test(current.equipment.description))
      suggestions.push('Why is the core laminated?')
  }
  if (current?.lab && current.lab.step < 6)
    suggestions.push('Give me a conceptual hint for this laboratory step.')
  if (current?.activity?.mode === 'VIS')
    suggestions.push('What do the current simulation settings show?')
  if (!suggestions.length && !current?.lab) suggestions.push('Explain the operating principle for this lesson.')
  return suggestions.slice(0, 2)
}
