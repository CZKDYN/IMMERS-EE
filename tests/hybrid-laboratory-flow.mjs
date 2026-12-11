import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const base=process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const inventory=JSON.parse(await readFile('src/simulationBench/inventory.json','utf8'))
const cases=process.env.BENCH_ID ? inventory.filter(item=>item.id===process.env.BENCH_ID) : inventory
assert.ok(cases.length)
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
const results=[]
try {
  for(const width of (process.env.BENCH_WIDTHS ?? '1440,768,390').split(',').map(Number)){
    const page=await browser.newPage({viewport:{width,height:950},hasTouch:width<1000,reducedMotion:'reduce'})
    await page.addInitScript(theme=>localStorage.setItem('immersee.theme',JSON.stringify(theme)),width===768?'light':'dark')
    await page.addInitScript(()=>{
      window.__benchDraws=0
      const draw=WebGL2RenderingContext.prototype.drawElements
      WebGL2RenderingContext.prototype.drawElements=function(...args){
        if(this.canvas.closest?.('.bench-view')) window.__benchDraws++
        return draw.apply(this,args)
      }
    })
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    for(const lab of cases){
      const start=Date.now()
      await page.goto(base+'/learn/'+lab.id)
      const bench=page.locator('#equipment-bench')
      await bench.scrollIntoViewIfNeeded()
      await bench.locator('[data-status="ready"]').waitFor({timeout:45000})
      const readyMs=Date.now()-start
      const assetBytes=await page.evaluate(()=>performance.getEntriesByType('resource').find(e=>new URL(e.name).pathname.endsWith('.glb'))?.encodedBodySize)
      assert.ok(assetBytes>10000)
      const canvas=bench.locator('canvas')
      assert.ok(await canvas.evaluate(el=>el.width>0 && el.height>0))
      const requests=()=>page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname.endsWith('.glb')).length)
      assert.equal(await requests(),1,lab.id+' requests a single GLB')
      await page.waitForFunction(()=>window.__benchDraws>0)
      const idleDraws=await page.evaluate(async()=>{
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        const start=window.__benchDraws
        await new Promise(resolve=>setTimeout(resolve,180))
        return window.__benchDraws-start
      })
      assert.equal(idleDraws,0,'paused bench does not draw continuously')
      const selector=bench.getByRole('combobox',{name:'Inspect station'})
      for(const [i,slot] of lab.slots.entries()){
        await selector.selectOption(String(i))
        assert.equal(await bench.locator('.bench-callout:visible').innerText(),slot.title)
        assert.ok((await bench.locator('.bench-details p').innerText()).includes(slot.description))
      }
      const control=page.locator('.lab-controls select,.lab-controls input').first()
      if(await control.evaluate(el=>el.tagName==='SELECT')) await control.selectOption({index:1})
      else await control.press('End')
      await bench.getByRole('button',{name:'Top view',exact:true}).click()
      // A projected label locates the corresponding physical sled after switching to plan view.
      await bench.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
      await bench.locator('.bench-callout:visible').waitFor()
      const point=()=>bench.locator('.bench-leader line').evaluate(line=>({x:Number(line.getAttribute('x1')),y:Number(line.getAttribute('y1'))}))
      const anchor=await point()
      const rect=await bench.locator('.bench-callout:visible').boundingBox()
      const bounds=await canvas.boundingBox()
      await selector.selectOption('-1')
      await canvas.click({position:anchor})
      assert.notEqual(await selector.inputValue(),'-1',lab.id+' mesh picking')
      assert.ok(rect.x>=bounds.x-1 && rect.x+rect.width<=bounds.x+bounds.width+1,'callout within viewport')
      await canvas.evaluate(el=>el.scrollIntoView({block:'center'}))
      const boundsNow=await canvas.boundingBox()
      const center={x:boundsNow.x+boundsNow.width/2,y:boundsNow.y+boundsNow.height/2}
      const snapshot=()=>canvas.screenshot({animations:'disabled'})
      await page.mouse.move(center.x,center.y)
      const beforeOrbit=await snapshot()
      await page.mouse.down();await page.mouse.move(center.x+38,center.y+14,{steps:4});await page.mouse.up()
      const afterOrbit=await snapshot()
      assert.ok(!afterOrbit.equals(beforeOrbit),lab.id+' orbit')
      await page.mouse.down({button:'right'});await page.mouse.move(center.x+8,center.y+14,{steps:3});await page.mouse.up({button:'right'})
      const afterPan=await snapshot()
      assert.ok(!afterPan.equals(afterOrbit),lab.id+' pan')
      await page.mouse.wheel(0,-90)
      assert.ok(!(await snapshot()).equals(afterPan),lab.id+' zoom')
      const frameWaitMs=await page.evaluate(()=>new Promise(resolve=>{const t=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()-t))) }))
      await bench.getByRole('button',{name:'Expand bench'}).click()
      if(await page.evaluate(()=>document.fullscreenEnabled)) await page.waitForFunction(()=>!!document.fullscreenElement)
      await bench.getByRole('button',{name:'Reduce bench'}).click()
      await page.waitForFunction(()=>!document.fullscreenElement)
      await bench.getByRole('button',{name:'Reset bench camera'}).click()
      assert.equal(await requests(),1,'State changes reuse geometry')
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      if(process.env.IMMERSEE_BENCH_OUTPUT){
        const dir=process.env.IMMERSEE_BENCH_OUTPUT;await mkdir(dir,{recursive:true})
        await bench.evaluate(el=>el.scrollIntoView({block:'center'}))
        await bench.screenshot({path:join(dir,lab.id+'-'+width+'.png')})
      }
      await bench.getByRole('button',{name:'Use lightweight view'}).click()
      const poster=bench.getByRole('img',{name:/Default equipment arrangement/})
      await poster.waitFor()
      await poster.evaluate(el=>el.decode())
      assert.equal(await canvas.count(),0)
      assert.ok(await page.locator('.system-study-readout dd').count()>1)
      results.push({id:lab.id,width,modelResponseBytes:assetBytes,idleDrawsDuring180Ms:idleDraws,navigationToEquipmentMs:readyMs,twoFrameWaitMs:frameWaitMs})
      console.log('Verified',width,lab.id)
      if(process.env.BENCH_RESULT)await writeFile(process.env.BENCH_RESULT,JSON.stringify(results,null,2))
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
  if(process.env.BENCH_RESULT)await writeFile(process.env.BENCH_RESULT,JSON.stringify(results,null,2))
  console.log(JSON.stringify(results))
}finally{await browser.close()}
