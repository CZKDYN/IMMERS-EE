import { lazy } from 'react'
import { inductionAsset } from '../courses/inductionAsset'
import { inductionSpeeds } from '../courses/learningMath'
import { Frame, fmt } from '../courses/graphics'
import type { ActivityProps } from '../courses/types'
import { courses } from '../courses/registry'

const Viewer = lazy(() => import('../courses/BlenderTransformerViewer'))
const fields = ['magnetic_field']
export function InductionExperiment({ values: [frequency, slip], time }: ActivityProps) {
  const { synchronous, rotor } = inductionSpeeds(frequency, slip)
  const angle = time * frequency * .065
  return <>
    <Viewer asset={inductionAsset} operationSample={{ seconds: angle, visible: fields,
      rotationsX: { rotor: angle * (1 - slip / 100), cage: angle * (1 - slip / 100), magnetic_field: angle } }} />
    <Frame label="Synchronous field and rotor speed" summary={`Four poles at ${frequency} Hz give ${fmt(synchronous)} rpm for the field and ${fmt(rotor)} rpm with ${slip}% slip. Animation is slowed for comparison.`}>
      <text x="30" y="42">Field speed · {fmt(synchronous)} rpm</text>
      <rect x="30" y="57" width={420 * synchronous / 1800} height="17" rx="4" fill="var(--accent)"/>
      <text x="30" y="113">Rotor speed · {fmt(rotor)} rpm</text>
      <rect x="30" y="128" width={420 * rotor / 1800} height="17" rx="4" fill="var(--teal)"/>
      <text x="30" y="195">nₛ = 120 f / 4 · nᵣ = nₛ (1 − s)</text>
    </Frame>
  </>
}

export function ProtectionComparison({ values: [state, device], time }: ActivityProps) {
  const course = courses.find(candidate => candidate.id === (device === 0 ? 'protective-relays' : 'circuit-breakers'))
  if (!course) return null
  const View = course.activity.View
  return <View values={[state]} time={time} />
}
