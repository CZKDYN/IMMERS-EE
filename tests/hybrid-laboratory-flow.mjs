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
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    for(const lab of cases){
      const start=Date.now()
      await page.goto(base+'/learn/'+lab.id)
      const bench=page.locator('#equipment-bench')
      await bench.scrollIntoViewIfNeeded()
      await bench.locator('[data-status="ready"]').waitFor({timeout:45000})
      const readyMs=Date.now()-start
      const canvas=bench.locator('canvas')
      assert.ok(await canvas.evaluate(el=>el.width>0 && el.height>0))
      const requests=()=>page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname.endsWith('.glb')).length)
      assert.equal(await requests(),1,lab.id+' requests a single GLB')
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
      await bench.getByRole('button',{name:'Expand bench'}).click()
      await page.keyboard.press('Escape')
      await bench.getByRole('button',{name:'Reset bench camera'}).click()
      assert.equal(await requests(),1,'State changes reuse geometry')
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      if(process.env.IMMERSEE_BENCH_OUTPUT){
        const dir=process.env.IMMERSEE_BENCH_OUTPUT;await mkdir(dir,{recursive:true})
        await bench.screenshot({path:join(dir,lab.id+'-'+width+'.png')})
      }
      await bench.getByRole('button',{name:'Use lightweight view'}).click()
      const poster=bench.getByRole('img',{name:/Default equipment arrangement/})
      await poster.waitFor()
      await poster.evaluate(el=>el.decode())
      assert.equal(await canvas.count(),0)
      assert.ok(await page.locator('.system-study-readout dd').count()>1)
      results.push({id:lab.id,width,navigationToEquipmentMs:readyMs})
    }
    assert.deepEqual(errors,[])
    await page.close()
  }
  if(process.env.BENCH_RESULT)await writeFile(process.env.BENCH_RESULT,JSON.stringify(results,null,2))
  console.log(JSON.stringify(results))
}finally{await browser.close()}
