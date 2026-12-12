import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
const base=process.env.BASE_URL ?? 'http://127.0.0.1:4911'
const out=process.env.IMMERSEE_AI_SCREENSHOTS
if(out)await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{
  for(const width of [1440,390]){
    const mobile=width<600
    const page=await browser.newPage({viewport:{width,height:mobile?844:980},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
    page.setDefaultTimeout(15000)
    const errors=[],posts=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',r=>{if(r.url().endsWith('/api/ai/ask'))posts.push(r.postDataJSON())})
    const pane=page.locator('#embedded-tutor')
    const button=(name,root=pane)=>root.getByRole('button',{name,exact:true})
    const open=async()=>{
      if(mobile)await button('Ask ImmersEE',page).click()
      await pane.locator('.study-tools').waitFor()
    }
    const capture=async name=>{
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      if(out)await page.screenshot({path:join(out,name+'-'+width+'.png'),animations:'disabled'})
    }
    const mode=async name=>{
      const menu=pane.locator('.study-tools > details').first()
      if(!await menu.evaluate(el=>el.open))await menu.locator('summary').click()
      await menu.getByLabel('Learning mode').selectOption(name)
    }
    const request=async name=>{
      const before=posts.length
      const waiting=page.waitForResponse(r=>r.url().endsWith('/api/ai/ask'))
      await button(name).click()
      const r=await waiting
      assert.equal(r.status(),200)
      const answer=await r.json()
      assert.equal(posts.length,before+1)
      return answer
    }
    try{
      await page.goto(base+'/learn/electrical-transmission')
      const bench=page.locator('#equipment-bench')
      await bench.scrollIntoViewIfNeeded()
      await bench.locator('[data-status="ready"]').waitFor()
      const quality=bench.getByLabel('Graphics quality')
      await quality.selectOption('low')
      await open()
      await mode('Compare')
      await button('Save baseline').click()
      await button('Set 1 pu').click()
      assert.equal(posts.length,0)
      const first=await request('Compare readings')
      assert.equal(first.study.rows.find(row=>row.label==='Resistive loss').value,'0.6 pu')
      const table=pane.getByRole('table',{name:'Before and after'}).first()
      await table.waitFor()
      const prior=await table.innerText()
      await table.scrollIntoViewIfNeeded()
      await capture('comparison')
      if(mobile)await page.keyboard.press('Escape')
      await quality.selectOption('high')
      if(mobile)await open()
      const again=await request('Compare readings')
      assert.deepEqual(again.study.rows,first.study.rows)
      console.log('Low and high graphics quality produce identical results',width)
      await button('Undo setting').click()
      assert.equal(await table.innerText(),prior)
      assert.equal(posts.length,2)
      await mode('Experiment')
      await button('Continue').click()
      await pane.getByText(/2 \/ 8 · Prediction/).waitFor()
      await mode('Quiz Me')
      assert.equal((await request('Start practice')).kind,'practice')
      assert.ok(await button('Reveal reference feedback').isDisabled())
      await page.goto(base+'/learn/introduction-to-inverters')
      await open()
      await mode('Experiment')
      await button('Set Ideal AC comparison').click()
      const prePlay=posts.length
      await button('Play simulation').click()
      await button('Pause simulation').click()
      assert.equal(posts.length,prePlay)
      const waveform=await request('Explain experiment')
      assert.equal(posts.at(-1).context.playback,'paused')
      assert.equal(waveform.study.trace.length,97)
      assert.equal(Math.max(...waveform.study.trace),0.8)
      assert.equal(Math.min(...waveform.study.trace),-0.8)
      await pane.locator('.study-results svg').scrollIntoViewIfNeeded()
      await capture('trace')
      await page.goto(base+'/learn/induction-motor#formula-explorer')
      await page.locator('.formula-explorer').waitFor()
      await open()
      await mode('Solve')
      await pane.getByLabel('Explorer input').selectOption({label:'Slip'})
      await button('Set 12 %').click()
      const calc=await request('Show calculation')
      assert.equal(calc.calculation.result,1320)
      await pane.getByRole('math').waitFor()
      await capture('formula')
      console.log('Readings, immutable history, undo, waveform, practice and formula passed',width)
      await page.goto(base+'/laboratory/induction-motor-speed')
      await button('Next step',page).click()
      await page.locator('.guided-step textarea').fill('Private prediction for QA')
      await button('Next step',page).click()
      await open()
      await mode('Guide Me')
      const guide=await request('Get guidance')
      assert.equal(guide.context.laboratory.split(' · ').at(-1),'Explore')
      await mode('Experiment')
      await button('Set 8 %').click()
      const experiment=await request('Explain experiment')
      assert.equal(experiment.study.rows[0].value,'1380 rpm')
      assert.equal(experiment.study.rows[0].before,'1470 rpm')
      assert.ok(!JSON.stringify(posts).includes('Private prediction'))
      await pane.locator('.study-results table').last().scrollIntoViewIfNeeded()
      await capture('motor-lab')
      console.log('Lab guidance and actual readings passed',width)
      await page.goto(base+'/learn/dc-motor')
      const viewer=page.locator('.transformer-inspector').first()
      await viewer.scrollIntoViewIfNeeded()
      await viewer.locator('canvas').waitFor()
      await open()
      const prompt=pane.getByRole('textbox',{name:'Your question'})
      await prompt.fill('Isolate the commutator')
      await request('Send')
      const suggested=pane.locator('.tutor-thread .study-actions button').last()
      await suggested.waitFor()
      assert.match(await suggested.innerText(),/commutator/i)
      const calls=posts.length
      await suggested.click()
      if(mobile)await pane.waitFor({state:'hidden'})
      assert.equal(await viewer.getByLabel('Component',{exact:true}).inputValue(),'commutator')
      assert.equal(await button('Isolate component',viewer).getAttribute('aria-pressed'),'true')
      if(mobile)await open()
      const actions=pane.locator('.study-viewer')
      await actions.locator('summary').click()
      await actions.getByLabel('Model part').selectOption('commutator')
      const run=async name=>{
        await button(name,actions).click()
        if(mobile){await pane.waitFor({state:'hidden'});await open()}
      }
      await run('Highlight')
      assert.equal(await button('Isolate component',viewer).getAttribute('aria-pressed'),'false')
      await run('Show exploded')
      assert.equal(await button('Exploded',viewer).getAttribute('aria-pressed'),'true')
      await run('Show cutaway')
      assert.equal(await button('Cutaway',viewer).getAttribute('aria-pressed'),'true')
      await actions.getByLabel('Model part').selectOption('commutator')
      await run('Focus')
      await capture('actions')
      await run('Reset camera')
      assert.equal(posts.length,calls)
      assert.deepEqual(errors,[])
      console.log('Explicit viewer actions, camera and zero action requests passed',width)
    }catch(error){
      if(out)await page.screenshot({path:join(out,'failure-'+width+'.png')})
      throw error
    }finally{await page.close()}
  }
}finally{await browser.close()}
