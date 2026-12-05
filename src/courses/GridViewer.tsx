import * as THREE from 'three'
import EquipmentViewer, { type EquipmentScene } from './EquipmentViewer'
import { partMesh } from './equipmentGeometry'
import { Frame } from './graphics'
import type { ActivityProps } from './types'

type Kind = 'substation' | 'tower'

function buildGrid(kind: Kind): EquipmentScene<ActivityProps> {
  const model = new THREE.Group()
  const box = (part: string, size: [number,number,number], color: number, x: number, y: number, z = 0) =>
    partMesh(model, part, new THREE.BoxGeometry(...size), color, x, y, z)
  if (kind === 'substation') {
    box('Support', [3.5,0.15,1.42], 0x30496b, 0,-0.79)
    box('Transformer', [0.83,1.12,0.84], 0x507aa4, 0,-0.11)
    for (let i=0; i<5; i++) box('Transformer',[0.055,0.82,0.12],0x789bbf,-0.3+i*0.15,-0.08,0.45)
    for (const x of [-1.22,1.22]) {
      box('Support', [0.2,0.85,0.22], 0x7d90ac,x,-0.31)
      partMesh(model,'Bus',new THREE.CylinderGeometry(0.12,0.12,0.53,16),0xd39b62,x,0.33)
    }
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.11,16,10),new THREE.MeshBasicMaterial({color:0x58ffd6}))
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.38,0.63,0.49),new THREE.Vector3(-0.7,0.63,0.49),new THREE.Vector3(0,0.48,0.49),new THREE.Vector3(0.7,0.63,0.49),new THREE.Vector3(1.38,0.63,0.49)])
    model.add(marker)
    return {model, update({values:[stage],time}) { path.getPoint((stage + (time*0.9)%1)/3,marker.position) }}
  }
  for (const side of [-1,1]) {
    const leg = box('Tower', [0.10,2.15,0.14],0x7f9ab6,side*0.33,-0.08)
    leg.rotation.z = side*0.20
    for (let i=0;i<4;i++) {
      const brace = box('Tower',[0.065,0.72,0.065],0x527394,0,-0.75+i*0.46)
      brace.rotation.z = side*0.72
    }
    for (let disc=0;disc<5;disc++) {
      partMesh(model,'Insulators',new THREE.CylinderGeometry(0.13,0.115,0.045,18),0x55afaa,side*0.82,0.70-disc*0.10)
    }
    box('Conductors',[0.15,0.075,2.32],0xc5d9f0,side*0.82,0.16)
  }
  box('Tower',[2.45,0.13,0.18],0x7f9ab6,0,0.85)
  box('Tower',[1.1,0.14,0.9],0x41607e,0,-1.13)
  const halos = [-0.82,0.82].map(x => {
    const group = new THREE.Group()
    group.position.set(x,0.35,0)
    for (const radius of [0.22,0.30,0.38]) {
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius,0.012,7,28),new THREE.MeshBasicMaterial({color:0x56eece}))
      mesh.scale.y=1.35
      group.add(mesh)
    }
    model.add(group)
    return group
  })
  return {model, update({values:[overlay]}) {halos.forEach(halo => {halo.visible = overlay === 1})}}
}

const stageNotes = ['The moving marker represents energy arriving from the regional network.', 'The marker passes the transformer representation, where magnetic coupling changes voltage level.', 'The marker leaves along a simplified path toward local distribution.']
const stageLabels = ['Arrival', 'Voltage conversion', 'Departure']

export default function GridViewer({ kind, ...state }: ActivityProps & {kind: Kind}) {
  const [choice] = state.values
  const isTower = kind === 'tower'
  const descriptions = isTower ? {
    Tower: 'The frame carries the mechanical load from the span.',
    Insulators: 'The disc-shaped elements support the conductors while resisting charge flow toward the frame.',
    Conductors: 'The horizontal lines represent parts of the aerial electricity path.',
  } : {
    Transformer: 'The finned box represents a device that transfers electrical energy at a different voltage level.',
    Bus: 'These generic objects represent collection and distribution points for electrical energy.',
    Support: 'The pedestal and base show how equipment is held in space in this conceptual display.',
  }
  return <EquipmentViewer kind={kind} build={buildGrid} state={state} initialPart={isTower?'Insulators':'Transformer'}
    title={isTower?'Selectable tower and insulators':'Selectable generic substation objects'} descriptions={descriptions}
    diagram={selected => isTower ? <Frame label="Tower support, conductors and insulating gaps"
      summary={choice===1 ? 'Teal contours emphasize the electric field across the insulating region. They illustrate where a potential difference can exist. They represent neither field strength nor safe distances.' : 'The conductive span rests on insulator groups supported by the tower frame. Toggle the overlay to see the insulating region.'}>
      <path d="M230 156l22 -104h16l22 104M119 65h282" stroke="var(--muted)" fill="none" strokeWidth="6"/>
      {[150,370].map(x=><g key={x}>
        <path d={'M'+x+' 66v51'} stroke="var(--teal)" strokeWidth="9" strokeDasharray="5 3"/>
        <path d={'M'+(x-63)+' 118h126'} stroke="var(--accent)" strokeWidth="5"/>
        {choice===1 && <><ellipse cx={x} cy="92" rx="27" ry="34" fill="none" stroke="var(--teal)"/>
          <ellipse cx={x} cy="92" rx="38" ry="43" fill="none" stroke="var(--teal)" strokeDasharray="3 4"/></>}
      </g>)}
      <text x="44" y="33">{choice===1?'Conceptual field / insulation overlay':'Tower, insulating supports and conducting span'}</text>
      <text x="30" y="193">Selected · {selected}</text>
    </Frame> : <Frame label="Conceptual substation energy path" summary={stageNotes[choice] + ' The objects are functional symbols.'}>
      <path d="M64 112H452" stroke="var(--accent)" strokeWidth="3"/>
      {stageLabels.map((stage,index)=><g key={stage}>
        <rect x={38+160*index} y="75" width="124" height="53" rx="6" fill={index===choice?'var(--surface)':'var(--bg)'} stroke="var(--muted)"/>
        <text x={100+160*index} y="106" textAnchor="middle">{stage}</text>
      </g>)}
      <circle cx={43+(choice+(state.time*0.9)%1)*136} cy="149" r="7" fill="var(--teal)"/>
      <text x="30" y="193">Selected · {selected}</text>
    </Frame>} />
}
