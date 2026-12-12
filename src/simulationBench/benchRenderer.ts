import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mountInstrumentScreen } from '../courses/instrumentScreen'
import { fetchModel } from '../modelTransfer'
import { createViewerQuality, type ViewerQuality } from '../viewerQuality'
import { installViewerTap, setViewerPageScroll } from '../viewerInput'
import { qualityTrace, inverterTrace } from './readings'
import { pathState, stationState, type Layout, type Metric } from './labState'

function release(group: THREE.Object3D) {
  const materials = new Set<THREE.Material>(), geometries = new Set<THREE.BufferGeometry>(), textures = new Set<THREE.Texture>()
  group.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return
    geometries.add(node.geometry)
    for (const mat of [node.material].flat()) {
      materials.add(mat)
      for (const value of Object.values(mat)) if (value instanceof THREE.Texture) textures.add(value)
    }
  })
  for (const texture of textures) texture.dispose()
  for (const material of materials) material.dispose()
  for (const geometry of geometries) geometry.dispose()
}

export function createBench(host: HTMLDivElement, layout: Layout, labels: HTMLElement[], select: (index: number) => void,
  lost: () => void) {
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'})
  if(!context) throw Error('WebGL 2 unavailable')
  const renderer = new THREE.WebGLRenderer({canvas,context})
  canvas.setAttribute('aria-label',layout.title+' equipment. Use the station selector for keyboard access.')
  host.prepend(canvas)
  const quality = createViewerQuality(host.clientWidth)
  let pixelRatio = 0
  canvas.tabIndex = 0
  const lightTheme = () => document.documentElement.dataset.theme === 'light'
  renderer.setClearColor(lightTheme() ? 0xe1e6e8 : 0x172434)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight(0xe9f4ff, 0x959196, 2.1))
  for (const [x,y,z,intensity] of [[-4,7,4,2.6],[4,3,-3,1.9]]) {
    const lamp = new THREE.DirectionalLight(0xfff4e7,intensity)
    lamp.position.set(x,y,z); scene.add(lamp)
  }
  let reflection: THREE.WebGLRenderTarget | undefined
  const camera = new THREE.OrthographicCamera(-4,4,3,-3,.05,100)
  const controls = new OrbitControls(camera,canvas)
  controls.maxPolarAngle = Math.PI * .476
  controls.minZoom=.55; controls.maxZoom=4; controls.enableDamping=false
  let disposed=false, frame=0, visible=false, model: THREE.Group | undefined
  let state: {values: number[]; metrics: readonly Metric[]; selected: number; time: number} | undefined
  let pendingState = false
  let labelsDirty = true
  const screenPoint = new THREE.Vector3()
  const pointer = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const pickables: THREE.Object3D[] = []
  const variants: (THREE.Object3D | undefined)[][] = []
  const rotors: (THREE.Object3D | undefined)[] = []
  const displays: {canvas: HTMLCanvasElement; texture: THREE.CanvasTexture; previous: string}[]=[]
  const instruments: {index: number; variant: number; scope: boolean; previous: string; update: ReturnType<typeof mountInstrumentScreen>}[]=[]
  const markers: THREE.Mesh[]=[]
  const rings: THREE.Mesh[]=[]
  const bars: THREE.Mesh[]=[]
  const contactArms: (THREE.Object3D | undefined)[] = []
  const forward = new THREE.Vector3(0, 1, 0)
  const tangent = new THREE.Vector3()
  const links: {node: THREE.Object3D; material: THREE.MeshStandardMaterial}[]=[]
  const paths=layout.paths.map(path=>new THREE.CatmullRomCurve3(path.points.map(p=>new THREE.Vector3(...p))))
  const leader=host.querySelector<SVGLineElement>('.bench-leader line')
  const projection = layout.slots.map(s=>new THREE.Vector3(...s.anchor))
  const traces = new Map<number, number[]>()
  function draw() {
    if (!model || disposed || frame || !visible || document.hidden) return
    frame=requestAnimationFrame(()=>{
      frame=0
      if (!visible || document.hidden) return
      if (pendingState && state) {
        pendingState = false
        applyState(state.values,state.metrics,state.selected,state.time)
      }
      const started = performance.now()
      renderer.render(scene,camera)
      if (quality.record(performance.now() - started)) size()
      if (!labelsDirty) return
      labelsDirty = false
      if (leader) leader.style.visibility='hidden'
      projection.forEach((anchor,i)=>{
        const label=labels[i]
        if (!label || label.hidden) return
        screenPoint.copy(anchor).project(camera)
        const x=(screenPoint.x*.5+.5)*host.clientWidth, y=(-screenPoint.y*.5+.5)*host.clientHeight
        const half=label.offsetWidth/2+3
        const left=Math.min(host.clientWidth-half,Math.max(half,x))
        const below=y+22+label.offsetHeight<host.clientHeight
        const top=below ? y+18 : Math.max(0,y-label.offsetHeight-22)
        label.style.left=left+'px'
        label.style.top=top+'px'
        if(leader && x>=0 && x<=host.clientWidth && y>=0 && y<=host.clientHeight){
          leader.setAttribute('x1',String(x));leader.setAttribute('y1',String(y))
          leader.setAttribute('x2',String(left));leader.setAttribute('y2',String(below?top+4:top+label.offsetHeight+3))
          leader.style.visibility='visible'
        }
        label.style.visibility=x<0 || x>host.clientWidth || y<0 || y>host.clientHeight ? 'hidden':'visible'
      })
    })
  }
  function redrawCamera() {
    labelsDirty = true
    draw()
  }
  const themeObserver = new MutationObserver(() => {
    renderer.setClearColor(lightTheme() ? 0xe1e6e8 : 0x172434)
    draw()
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    draw()
  })
  observer.observe(host)
  let planView=false
  function size() {
    const w=host.clientWidth,h=host.clientHeight
    if (!w || !h) return
    const aspect=w/h
    const depthSpan=planView ? layout.depth / Math.max(.55,1-64/h) : layout.depth*.78+1.13
    const span=Math.max(2.85,depthSpan,(layout.width+1.12)/aspect)
    camera.left=-span*aspect/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top
    const density = Math.min(devicePixelRatio, quality.profile().density)
    if (density !== pixelRatio || renderer.domElement.width !== Math.floor(w * density) ||
      renderer.domElement.height !== Math.floor(h * density)) {
      pixelRatio = density
      renderer.setDrawingBufferSize(w, h, density)
    }
    camera.updateProjectionMatrix();redrawCamera()
  }
  let resizeFrame = 0
  const resize = new ResizeObserver(() => {
    if (resizeFrame || disposed) return
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0
      size()
    })
  })
  resize.observe(host)
  function preset(top: boolean) {
    planView=top
    size()
    controls.target.set(0,.49,0); camera.position.set(top ? 0 : 1.7, top ? 10 : 7.5, top ? .001 : 8.4)
    camera.zoom=1;camera.updateProjectionMatrix();controls.update();redrawCamera()
  }
  preset(false); controls.addEventListener('change',redrawCamera)
  function update(values: number[], metrics: readonly Metric[], selected: number, time: number) {
    if (state && state.selected !== selected) labelsDirty = true
    state={values,metrics,selected,time}
    pendingState = true
    draw()
  }
  function applyState(values: number[], metrics: readonly Metric[], selected: number, time: number) {
    const stations = layout.slots.map((_, i) => stationState(layout, i, values, metrics))
    layout.slots.forEach((slot,i)=>{
      const s=stations[i]
      variants[i].forEach((node,k)=>{
        if(node) node.visible=k===s.variant
      })
      const display=displays[i]
      const caption=s.reading || (s.active ? 'Study station' : 'Outside study path')
      const heading=s.quantity && s.reading ? s.quantity : slot.title
      const displayKey=[heading,caption,s.active,selected===i].join('|')
      if(display.previous!==displayKey) {
        display.previous=displayKey
        const ctx=display.canvas.getContext('2d')!
        ctx.fillStyle='#101e26';ctx.fillRect(0,0,640,128)
        ctx.fillStyle=s.active?'#74dedb':'#abb7bf'
        ctx.fillRect(14,17,6,90)
        ctx.fillStyle='#b8c9d3';ctx.font='bold 32px Arial';ctx.fillText(heading.toUpperCase(),34,51,585)
        ctx.fillStyle=s.active?'#a6fff0':'#bdc8d1';ctx.font='bold 39px Arial'
        ctx.fillText(caption,34,101,585);display.texture.needsUpdate=true
      }
      rings[i].visible=selected===i
      const bar=bars[i]
      bar.visible=s.share!==undefined
      if (bar.visible) {
        const length=Math.max(0,Math.min(1,(s.share ?? 0)/100))*1.4
        bar.scale.x=length;bar.position.x=slot.position[0]-.7+length/2
      }
    })
    for(const instrument of instruments) {
      const station=stations[instrument.index]
      if(station.variant!==instrument.variant) continue
      const cursor = instrument.scope
        ? (layout.id === 'introduction-to-power-quality' ? qualityTrace(values[0],time).cursor / 3 : inverterTrace(time).dot / 2)
        : undefined
      const key = [station.reading, ...values, cursor].join('|')
      if(instrument.previous===key) continue
      instrument.previous=key
      let trace: number[] | undefined
      if(instrument.scope) {
        const quality=layout.id==='introduction-to-power-quality'
        const mode=values[0]
        trace=traces.get(mode)
        if (!trace) {
          const wave=quality ? qualityTrace(mode,0).measured : (mode===0 ? inverterTrace(0).dc : inverterTrace(0).ac)
          trace=Array.from({length:101},(_,i)=>wave((quality?3:2)*i/100)/(quality?1.5:1))
          traces.set(mode,trace)
        }
      }
      instrument.update({caption:station.quantity ?? layout.slots[instrument.index].title,value:station.reading,trace,
        cursor: cursor === undefined ? undefined : {fraction:cursor, normalizedValue:parseFloat(station.reading)/(layout.id === 'introduction-to-power-quality' ? 1.5 : 1)}})
    }
    for(const [i,movement] of layout.motion.entries()){
      const rotor=rotors[i]
      if(rotor) rotor.rotation[movement.axis]=time*movement.radiansPerIllustrativeSecond
    }
    layout.links.forEach((_,i)=>{
      const path=links[i]
      const s=pathState(layout.kind,i,values[0])
      path.node.visible=s.visible
      path.material.color.set(!s.active?0x455567:layout.kind==='thermal'||layout.kind==='bond'?0xdd9963:0x29bbcb)
      const arm = contactArms[i]
      if (arm) arm.rotation.z = s.active ? 0 : Math.PI / 3
      const marker=markers[i]
      marker.visible=s.active && s.visible && ['power','stages','thermal','branches','conversion'].includes(layout.kind)
      if (marker.visible) {
        const fraction = (time * .65) % 1
        paths[i].getPointAt(fraction, marker.position)
        paths[i].getTangentAt(fraction, tangent)
        marker.quaternion.setFromUnitVectors(forward, tangent)
      }
    })
  }
  async function load(signal: AbortSignal) {
    const url='/simulation-labs/'+layout.id+'.glb'
    const gltf=await new GLTFLoader().parseAsync(await fetchModel(url,signal),'/simulation-labs/')
    if (disposed || signal.aborted) {release(gltf.scene);return}
    model=gltf.scene;scene.add(model)
    const room = new RoomEnvironment()
    const generator = new THREE.PMREMGenerator(renderer)
    try {
      reflection = generator.fromScene(room, 0.09, 0.1, 100, { size: host.clientWidth < 600 ? 32 : 64 })
      scene.environment = reflection.texture
      scene.environmentIntensity = 0.7
    } finally {
      room.dispose()
      generator.dispose()
    }
    for (const motion of layout.motion) rotors.push(model.getObjectByName(motion.node))
    const shadowImage=document.createElement('canvas');shadowImage.width=128;shadowImage.height=128
    const ctx=shadowImage.getContext('2d')!
    const grad=ctx.createRadialGradient(64,64,8,64,64,64)
    grad.addColorStop(0,'rgba(0,0,0,.65)');grad.addColorStop(.55,'rgba(0,0,0,.34)');grad.addColorStop(1,'rgba(0,0,0,0)')
    ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
    const contact=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowImage),transparent:true,depthWrite:false})
    const shadowPad = new THREE.Mesh(new THREE.PlaneGeometry(layout.width * 1.3, layout.depth * 1.4), contact)
    shadowPad.rotation.x = -Math.PI / 2
    shadowPad.position.y = -.13
    scene.add(shadowPad)
    const ringMat=new THREE.MeshBasicMaterial({color:0x65e6ed})
    const barMat=new THREE.MeshBasicMaterial({color:0x49c2cc})
    const markerMat=new THREE.MeshBasicMaterial({color:0xffbe78})
    for (const [i,slot] of layout.slots.entries()) {
      const [x,,z]=slot.position
      variants[i]=slot.assets.map((_,k)=>{
        const node=model?.getObjectByName('model_'+slot.id+'_'+k)
        if(node) {node.userData.stationIndex=i;pickables.push(node)}
        return node
      })
      const mount=model.getObjectByName('mount_'+slot.id)
      if(mount) {mount.userData.stationIndex=i;pickables.push(mount)}
      const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.82,1.49),contact);shadow.rotation.x=-Math.PI/2
      shadow.position.set(x,.121,z-.08);scene.add(shadow)
      const face=document.createElement('canvas');face.width=640;face.height=128
      const texture=new THREE.CanvasTexture(face);texture.colorSpace=THREE.SRGBColorSpace
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(1.72,.345),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}))
      plate.rotation.x=-1.08;plate.position.set(x,.25,z+.78);scene.add(plate)
      plate.userData.stationIndex=i;pickables.push(plate)
      displays.push({canvas:face,texture,previous:''})
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.91,.017,6,64),ringMat)
      ring.rotation.x=-Math.PI/2;ring.position.set(x,.155,z);scene.add(ring);rings.push(ring)
      const bar=new THREE.Mesh(new THREE.BoxGeometry(1,.023,.045),barMat)
      bar.position.set(x,.15,z+.60);scene.add(bar);bars.push(bar)
    }
    for (const mount of layout.screens ?? []) {
      const parent=model.getObjectByName(mount.node)
      if(!parent) throw Error('Missing instrument face.')
      parent.traverse(child=>{if(/^Reading[ _]/.test(child.name)) child.visible=false})
      const index=layout.slots.findIndex(s=>s.id===mount.station)
      instruments.push({index,variant:mount.variant,scope:mount.asset==='oscilloscope',previous:'',
        update:mountInstrumentScreen(parent,{part:mount.station,size:[mount.width,mount.height],offset:[mount.center[0],mount.center[1],mount.center[2]+.008],color:'#9debcf'})})
    }
    for(const [i] of layout.links.entries()){
      const node=model.getObjectByName('path_'+i)
      if(!node) throw Error('Missing teaching path.')
      const material=new THREE.MeshStandardMaterial({metalness:.28,roughness:.4})
      node.traverse(child=>{if(child instanceof THREE.Mesh) {const prior=child.material;child.material=material
        // An exported cable material may be shared with another mesh.
        scene.userData.replacedMaterials ??= new Set();for(const m of [prior].flat()) scene.userData.replacedMaterials.add(m)}})
      links.push({node,material})
      const marker = new THREE.Mesh(new THREE.ConeGeometry(.055, .17, 10), markerMat)
      scene.add(marker)
      markers.push(marker)
      if (layout.kind === 'protection' || layout.kind === 'coordination') {
        // The blade summarizes the lesson's binary branch state at this sample.
        const symbol = new THREE.Group()
        paths[i].getPointAt(.52, symbol.position)
        paths[i].getTangentAt(.52, tangent)
        symbol.rotation.y = Math.atan2(-tangent.z, tangent.x)
        symbol.position.y += .075
        const metal = new THREE.MeshStandardMaterial({color:0xb8a57d, metalness:.65, roughness:.3})
        const bearing = new THREE.CylinderGeometry(.048,.048,.08,12)
        for (const side of [-1, 1]) {
          const terminal = new THREE.Mesh(bearing, metal)
          terminal.position.x = .14 * side
          symbol.add(terminal)
        }
        const pivot = new THREE.Group()
        pivot.position.set(-.14,.04,0)
        const blade = new THREE.Mesh(new THREE.BoxGeometry(.28,.037,.07), metal)
        blade.position.x = .14
        pivot.add(blade)
        symbol.add(pivot)
        scene.add(symbol)
        contactArms[i] = pivot
      }
    }
    if(!layout.links.length) markerMat.dispose()
    host.dataset.ready='true';draw()
  }
  function pick(e: PointerEvent) {
    const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)
    ray.setFromCamera(pointer,camera)
    for (const hit of ray.intersectObjects(pickables,true)) {
      let p: THREE.Object3D|null=hit.object
      while(p && p.userData.stationIndex===undefined) p=p.parent
      if(p?.visible){select(p.userData.stationIndex);return}
    }
  }
  function moveCamera(action: 'orbit' | 'pan' | 'zoom-in' | 'zoom-out') {
    if (action === 'orbit') {
      camera.position.sub(controls.target).applyAxisAngle(forward, .23).add(controls.target)
    } else if (action === 'pan') {
      screenPoint.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar((camera.right - camera.left) * .12 / camera.zoom)
      camera.position.add(screenPoint)
      controls.target.add(screenPoint)
    } else {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom * (action === 'zoom-in' ? 1.22 : 1 / 1.22), controls.minZoom, controls.maxZoom)
      camera.updateProjectionMatrix()
    }
    controls.update()
    redrawCamera()
  }
  function keyboard(event: KeyboardEvent) {
    if (event.key === 'Home') preset(false)
    else if (event.key === 'ArrowRight') moveCamera('orbit')
    else if (event.key === 'ArrowLeft') moveCamera('pan')
    else if (event.key === '+' || event.key === '=') moveCamera('zoom-in')
    else if (event.key === '-') moveCamera('zoom-out')
    else return
    event.preventDefault()
  }
  const contextLost=(e: Event)=>{e.preventDefault();lost()}
  const removeTap = installViewerTap(canvas,pick,()=>preset(false))
  canvas.addEventListener('keydown',keyboard)
  canvas.addEventListener('webglcontextlost',contextLost);document.addEventListener('visibilitychange',draw)
  return {load,update,preset,moveCamera,
    setQuality(value: ViewerQuality) { if (!disposed && quality.set(value)) size() },
    setPageScroll(scroll: boolean) { setViewerPageScroll(canvas, controls, scroll) },
    dispose(){
    disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(resizeFrame);observer.disconnect();resize.disconnect();controls.dispose()
    document.removeEventListener('visibilitychange',draw);removeTap();canvas.removeEventListener('keydown',keyboard)
    canvas.removeEventListener('webglcontextlost',contextLost)
    themeObserver.disconnect();reflection?.dispose()
    release(scene);for(const m of scene.userData.replacedMaterials??[]) m.dispose()
    renderer.dispose();renderer.forceContextLoss();canvas.remove();delete host.dataset.ready
  }}
}
