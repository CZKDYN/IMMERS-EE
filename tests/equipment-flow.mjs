import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const path = process.env.CHROMIUM_PATH || '/usr/bin/chromium'
const ids = process.argv.slice(2)
const browser = await chromium.launch({executablePath:path,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try {
  const page = await browser.newPage({viewport:{width:760,height:760},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  for (const id of ids) {
    await page.goto(base+'/learn/'+id)
    const lab=page.locator('[data-activity]')
    const canvas=lab.locator('canvas')
    const pixels=()=>canvas.screenshot({timeout:20000})
    let previous=await pixels()
    for (const action of ['Orbit','Zoom in','Pan right']) {
      await lab.getByRole('button',{name:action,exact:true}).click()
      const current=await pixels()
      assert.ok(!previous.equals(current), id+' '+action)
      previous=current
    }
    await lab.getByRole('button',{name:'Reset camera',exact:true}).click()
    const select=lab.getByRole('combobox',{name:'Component',exact:true})
    const initialPart=await select.inputValue()
    const parts=await select.locator('option').allTextContents()
    const part=parts.findLast(name=>name!==initialPart)
    assert.ok(part,id+' has an alternative selectable part')
    await select.selectOption(part)
    await lab.getByText('Selected · '+part,{exact:true}).waitFor()
    const initial=await pixels()
    const input=lab.locator('.lab-controls select,.lab-controls input').first()
    const defaultInput = await input.inputValue()
    if (await input.evaluate(element=>element.tagName==='SELECT')) {
      await input.selectOption({index: defaultInput === '0' ? 1 : 0})
    } else await input.press(defaultInput === await input.getAttribute('max') ? 'Home' : 'End')
    await page.waitForTimeout(160)
    assert.ok(!initial.equals(await pixels()),id+' first input changes the model')
    const play=lab.getByRole('button',{name:'Play',exact:true})
    if(await play.count()){
      const paused=await pixels()
      await play.click()
      await page.waitForTimeout(220)
      await lab.getByRole('button',{name:'Pause',exact:true}).click()
      assert.ok(!paused.equals(await pixels()),id+' animation changes the model')
    }
    await lab.getByRole('button',{name:'Reset activity',exact:true}).click()
    await canvas.waitFor()
    assert.equal(await input.inputValue(), defaultInput, id+' reset restores the input')
    assert.equal(await select.inputValue(), initialPart, id+' reset restores the selected part')
    console.log('Software WebGL passed',id)
  }
  assert.deepEqual(errors,[])
} finally {await browser.close()}

const fallback=await chromium.launch({executablePath:path,args:['--no-sandbox','--disable-webgl']})
try {
  const page=await fallback.newPage({viewport:{width:390,height:844}})
  for(const id of ids){
    await page.goto(base+'/learn/'+id)
    const lab=page.locator('[data-activity]')
    await lab.locator('figure svg').first().waitFor()
    assert.equal(await lab.getByRole('button',{name:'Orbit',exact:true}).count(),0)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' mobile fit')
    console.log('Mobile fallback passed',id)
  }
}finally{await fallback.close()}
