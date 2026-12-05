import * as THREE from 'three'
import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
import { buildTransformer } from './TransformerGeometry'
import { detailKit } from '../modelDetails'
import { Frame } from './graphics'
import type { ActivityProps } from './types'

function buildDistributionTransformer(): EquipmentScene<ActivityProps> {
  const transformer = buildTransformer('single')
  const { model } = transformer
  const { box, mesh, repeat } = detailKit(model)
  const housing = 0x4e6476
  box('Housing', [2.8, 2.27, 0.10], 'paint', housing, [0, 0, -0.68])
  box('Housing', [2.99, 0.13, 1.45], 'steel', 0x81909a, [0, -1.13, 0])
  for (const x of [-1.36, 1.36]) {
    box('Housing', [0.11, 2.24, 1.34], 'paint', housing, [x, 0, 0])
    repeat('Housing', new THREE.BoxGeometry(0.23, 1.82, 0.055), 'paint', 0x617b8b,
      Array.from({ length: 9 }, (_, i) => [x * 1.095, -0.04, (i - 4) * 0.132]))
  }
  const lid = new THREE.Group()
  model.add(lid)
  box('Housing', [2.82, 2.13, 0.1], 'paint', housing, [0, 0, 0.68], 0.025, lid)
  box('Housing', [2.97, 0.13, 1.47], 'paint', 0x718995, [0, 1.09, 0], 0.03, lid)
  const posts = [-0.88, 0, 0.88]
  for (const x of posts) {
    mesh('Housing', new THREE.CylinderGeometry(0.052, 0.075, 0.42, 16), 'ceramic', 0x704d37, [x, 1.3, -0.15], lid)
    repeat('Housing', new THREE.CylinderGeometry(0.128, 0.114, 0.054, 20), 'ceramic', 0x78553f,
      Array.from({ length: 5 }, (_, i) => [x, 1.17 + i * 0.06, -0.15]), undefined, lid)
    mesh('Housing', new THREE.CylinderGeometry(0.034, 0.034, 0.07, 8), 'steel', 0xc6ba9c, [x, 1.52, -0.15], lid)
  }
  const energy = new THREE.Mesh(new THREE.SphereGeometry(0.09,16,12),new THREE.MeshBasicMaterial({color:0x52e0c6}))
  model.add(energy)
  return {model, shadowKey: ({ values }) => values[0], update({values:[view],time}) {
    lid.visible = view === 1
    transformer.update([Math.cos(1.4*time)])
    energy.position.set(-1.22+2.44*((0.62*time)%1),1.28,0.38)
  }}
}

const descriptions = {
  Housing: 'The enclosure surrounds and protects the conceptual active parts. Switch to Cutaway to see inside it.',
  Core: 'The core gives magnetic flux a shared path through the two winding groups.',
  Primary: 'The blue input winding supplies the changing flux in this conceptual model.',
  Secondary: 'The copper output winding shares the core flux and delivers energy at a different voltage.',
}

export default function DistributionTransformerViewer(props: ActivityProps) {
  const enclosed = props.values[0] === 1
  return <EquipmentViewer studio kind="distribution-transformer" build={buildDistributionTransformer} state={props}
    title="Selectable distribution transformer housing and internals" initialPart="Housing" descriptions={descriptions}
    diagram={selected => <Frame label="Energy transfer through an enclosed distribution transformer"
      summary={enclosed ? 'The enclosure groups and protects the active parts. The moving dot follows the same ideal input-to-output energy path.' : 'The cutaway exposes both winding groups and the shared magnetic core. The moving dot shows the direction of energy transfer.'}>
      <rect x="103" y="65" width="312" height="108" rx="9" fill="var(--surface)" stroke="var(--muted)" strokeWidth="4"/>
      {enclosed ? <text x="259" y="121" textAnchor="middle">Housing</text> : <>
        <rect x="126" y="94" width="264" height="49" rx="6" fill="none" stroke="var(--muted)" strokeWidth="5"/>
        <path d="M174 88v63" stroke="var(--accent)" strokeWidth="13" strokeDasharray="4 3"/>
        <path d="M345 88v63" stroke="#e29b63" strokeWidth="13" strokeDasharray="4 3"/>
        <text x="258" y="122" textAnchor="middle">Shared magnetic path</text>
      </>}
      <path d="M51 40H469" stroke="var(--accent)" strokeWidth="4"/>
      <circle cx={51+418*(props.time*0.62%1)} cy="40" r="7" fill="var(--teal)"/>
      <text x="48" y="28">Input</text><text x="469" y="28" textAnchor="end">Output</text>
      <text x="29" y="204">Selected · {selected}</text>
    </Frame>} />
}
