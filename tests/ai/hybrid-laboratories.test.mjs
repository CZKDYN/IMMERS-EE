import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'

test('all active scientific benches use validated teaching paths, operating ranges and component references', async () => {
  const vite=await createServer({server:{middlewareMode:true,watch:null,ws:false}})
  try {
    const {availableCurriculum,courses}=await vite.ssrLoadModule('/src/courses/registry.ts')
    const {benchReadings}=await vite.ssrLoadModule('/src/simulationBench/readings.ts')
    const {normalizeContext}=await vite.ssrLoadModule('/worker/tutor/search.ts')
    const {stationState,pathState}=await vite.ssrLoadModule('/src/simulationBench/labState.ts')
    const inventory=JSON.parse(await readFile('src/simulationBench/inventory.json','utf8'))
    const ids=availableCurriculum.filter(c=>c.level==='VIS lesson').map(c=>c.id)
    assert.deepEqual(inventory.map(x=>x.id).sort(),ids.sort())
    assert.equal(ids.length,14)
    for(const spec of inventory){
      const layout=JSON.parse(await readFile('public/simulation-labs/'+spec.id+'.json','utf8'))
      const bytes=await readFile('public/simulation-labs/'+spec.id+'.glb')
      assert.equal(bytes.readUInt32LE(8),bytes.length)
      const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString())
      assert.equal(gltf.cameras,undefined)
      const names=new Set(gltf.nodes.map(node=>node.name))
      for(const [index,[from,to]] of layout.links.entries()){
        const path=layout.paths[index]
        assert.ok(names.has(path.node))
        for(const [actual,expected] of [[path.points[0],layout.slots[from].ports.right],[path.points.at(-1),layout.slots[to].ports.left]]){
          assert.ok(actual.every((x,i)=>Math.abs(x-expected[i])<.0001),spec.id+' terminal alignment')
        }
      }
      const {controls}=courses.find(c=>c.id===spec.id).activity
      const choices=controls.map(c=>c.choices ? c.choices.map((_,i)=>i) : [...new Set([c.min,c.initial,c.max])])
      const scenarios=choices.reduce((prev,values)=>prev.flatMap(v=>values.map(x=>[...v,x])),[[]])
      for(const state of scenarios){
        const metrics=benchReadings[spec.id](state,.5)
        assert.ok(metrics.length>=2 && metrics.every(m=>m.label && m.value && !/NaN|Infinity|undefined/.test(m.value)))
        const server=normalizeContext({lesson:spec.id,state,cursorTime:.5})
        assert.deepEqual(server.metrics,metrics)
        for(const [i,slot] of spec.slots.entries()){
          const station=stationState(spec,i,state,metrics)
          assert.ok(names.has('model_'+slot.id+'_'+station.variant))
          assert.equal(normalizeContext({lesson:spec.id,asset:'bench-'+spec.id,component:slot.id,state}).componentPassage.text,slot.description)
        }
      }
      if(['protection','coordination'].includes(spec.kind)){
        for(const mode of choices[0]){
          const supplied=spec.links.filter((_,i)=>pathState(spec.kind,i,mode).active).length
          assert.equal(supplied,spec.kind==='coordination'?(mode===0?1:0):(mode===2?0:1))
        }
      }
    }
    const metric=(id,state,name,time=0)=>benchReadings[id](state,time).find(m=>m.label===name).value
    for(const v of [1,1.5,2,2.5,3,3.5,4]){
      const loss=.6/(v*v)
      for(const [name,expected] of [['Line current',1/v],['Resistive loss',loss],['Received power',1-loss]]){
        assert.ok(Math.abs(parseFloat(metric('electrical-transmission',[v],name))-expected)<=.000501)
      }
    }
    for(const [i,eff] of [.30,.50,.60].entries()){
      for(const input of [5,10,20]){
        const rows=benchReadings['renewable-energy-conversion']([i,input],0)
        assert.equal(parseFloat(rows[1].value),input*eff)
        assert.equal(parseFloat(rows[1].value)+parseFloat(rows[2].value),input)
      }
    }
    assert.equal(metric('introduction-to-power-quality',[1],'Measured at cursor',1.5),'0.318 pu')
    assert.equal(metric('introduction-to-power-quality',[3],'Measured at cursor',1.5),'0 pu')
    assert.equal(metric('introduction-to-inverters',[1],'Voltage at cursor',1/2.4),'0.8 pu')
    assert.equal(metric('electrical-measurement-fundamentals',[1,3],'Reading'),'1.3 A')
    const uncertainty=benchReadings['measurement-accuracy-and-uncertainty']([.2,16,0],0)
    const shifted=benchReadings['measurement-accuracy-and-uncertainty']([.2,16,1],0)
    assert.ok(Math.abs(parseFloat(shifted[2].value)-parseFloat(uncertainty[2].value)-1)<.001)
    assert.equal(uncertainty[4].value,shifted[4].value)
    assert.equal(uncertainty[5].value,shifted[5].value)
  } finally {await vite.close()}
})

