import * as THREE from 'three'
import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
import { buildTransformer } from './TransformerGeometry'
import { partMesh } from './equipmentGeometry'
import { Frame } from './graphics'
import type { ActivityProps } from './types'

function buildDistributionTransformer(): EquipmentScene<ActivityProps> {
  const transformer = buildTransformer('single')
  const { model } = transformer
  const housing = 0x426789
  const box = (size: [number,number,number], x: number, y: number, z: number) =>
    partMesh(model,'Housing',new THREE.BoxGeometry(...size),housing,x,y,z)
  box([2.9,2.18,0.10],0,0,-0.71)
  box([2.9,0.13,1.44],0,-1.07,0)
  for (const x of [-1.43,1.43]) box([0.12,2.24,1.44],x,0,0)
  const cover = box([2.9,2.12,0.10],0,0,0.71)
  const cap = box([2.9,0.13,1.44],0,1.07,0)
  const energy = new THREE.Mesh(new THREE.SphereGeometry(0.09,16,12),new THREE.MeshBasicMaterial({color:0x52e0c6}))
  model.add(energy)
  return {model, update({values:[view],time}) {
    cover.visible = cap.visible = view === 1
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
  return <EquipmentViewer kind="distribution-transformer" build={buildDistributionTransformer} state={props}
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
