import type { TutorContext, TutorPose } from './contracts'

export type ViewerAction = { lesson: string; asset: string; action: 'highlight' | 'isolate' | 'focus' | 'view' | 'reset' | 'operation'; target: string }
export type ViewerPort = {
  asset: string
  parts: { id: string; label: string }[]
  views: TutorPose[]
  camera: boolean
  isolate: boolean
  operation?: string
  playback?: TutorContext['playback']
  run: (action: ViewerAction) => void
}

// Ports exist only while the matching viewer is mounted. No provider or saved
// message supplies a command, callback, destination, URL or renderer object.
export function permitted(value: unknown, lesson: string, port?: ViewerPort): value is ViewerAction {
  if (!value || typeof value !== 'object' || !port || !lesson ||
    Object.keys(value).sort().join() !== 'action,asset,lesson,target') return false
  const a = value as ViewerAction
  if (a.lesson !== lesson || a.asset !== port.asset || typeof a.target !== 'string') return false
  switch (a.action) {
    case 'view': return port.views.some(v => v === a.target)
    case 'reset': return port.camera && a.target === ''
    case 'operation': return !!port.operation && a.target === ''
    case 'isolate': case 'highlight': case 'focus':
      return (a.action === 'highlight' || (a.action === 'isolate' ? port.isolate : port.camera && port.views.length > 0)) &&
        port.parts.some(p => p.id === a.target)
    default: return false
  }
}

export function suggestion(question: string, lesson: string, current: string | undefined, port: ViewerPort) {
  const text = question.toLowerCase().trim().replace(/[.?!]+$/, '')
  const match = /^(?:please |can you |could you )?(show|open|highlight|focus on|isolate|reset|play) (?:me )?(?:the |a )?([a-z0-9 -]+)$/.exec(text)
  if (!match) return
  const [,verb, name] = match
  const view = name.replace(/ view$/, '')
  const exact = port.parts.find(p => p.id.replaceAll('_', ' ') === name || p.label.toLowerCase() === name)
  const related = port.parts.filter(p => p.label.toLowerCase().includes(name))
  const id = /^(it|this component|this part)$/.test(name) ? current : exact?.id ?? (related.length === 1 ? related[0].id : undefined)
  const command: ViewerAction = { lesson, asset: port.asset, action: 'highlight', target: '' }
  if (verb === 'reset' && name === 'camera') command.action = 'reset'
  else if ((verb === 'show' || verb === 'open') && port.views.some(v => v === view)) { command.action = 'view'; command.target = view }
  else if ((verb === 'play' || verb === 'show') && port.operation && (name === 'operation' ||
    (/^energy[ -]flow( visualization)?$/.test(name) && /energy|power flow/i.test(port.operation)) ||
    (name === 'magnetic field' && /field/i.test(port.operation)))) command.action = 'operation'
  else if (id && ['show', 'highlight', 'isolate', 'focus on'].includes(verb)) {
    command.action = verb === 'isolate' ? 'isolate' : verb === 'focus on' ? 'focus' : 'highlight'
    command.target = id
  } else return
  return permitted(command, lesson, port) ? command : undefined
}
