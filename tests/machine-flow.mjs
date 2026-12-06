import assert from 'node:assert/strict'
import process from 'node:process'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL || 'http://127.0.0.1:5173'
const settings = {executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']}
const ids=process.argv.slice(2)
const equipmentParts = {
  'diodes': ['P region', 'N region'],
  'resistors': ['Resistive element', 'Leads'],
  'capacitors': ['Dielectric', 'Plates'],
  'inductors': ['Core', 'Coil'],
  'protective-relays': ['Decision logic board', 'Response signal board'],
  'surge-protection-devices': ['Path symbol', 'Housing'],
  'circuit-breakers': ['Fixed contacts and straps', 'Pole dividers and bearing support'],
  'fuses': ['Left ferrule and terminal', 'Sectioned ceramic cartridge'],
  'distribution-transformers': ['Laminated rectangular magnetic core', 'Sectioned steel oil tank'],
  'electrical-substations': ['Bus', 'Support'],
  'transmission-towers-and-insulators': ['Tower', 'Conductors'],
  'single-phase-transformer': ['Primary copper winding', 'Secondary copper winding'],
  'single-phase-induction-motor': ['Sectioned stator core', 'Laminated rotor core'],
  'dc-motor': ['Split-ring copper commutator', 'Graphite brushes and holders'],
  'synchronous-motor': ['Salient-pole rotor', 'Phase B stator winding (section)'],
  'electrical-generator': ['Far field pole', 'Continuous copper slip rings'],
  'alternator': ['Two-pole field rotor', 'Phase C stator winding (section)'],
  'three-phase-transformer': ['High-voltage bushing, Phase B', 'High-voltage bushing, Phase C'],
}
const browser=await chromium.launch(settings)
try {
  const page=await browser.newPage({viewport:{width:760,height:800},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  for(const id of ids){
    await page.goto(base+'/learn/'+id)
    const canvas=page.locator('canvas')
    await canvas.waitFor()
    const legacy=id==='induction-motor'
    const region=legacy?page.getByRole('region',{name:'Induction motor viewer'}):page.locator('.lab')
    const button=name=>region.getByRole('button',{name,exact:true})
    const snap=()=>canvas.screenshot({timeout:20000})
    let before=await snap()
    // Focus and orbit the specialized legacy viewer or use the shared orbit control.
    if(legacy){await canvas.focus(); await canvas.press('ArrowRight')}
    else await button('Orbit').click()
    assert.ok(!before.equals(await snap()),id+' orbit must move the camera')
    before=await snap()
    await button('Zoom in').click()
    assert.ok(!before.equals(await snap()),id+' zoom must change framing')
    if(!legacy){
      before=await snap()
      await button('Pan left').click()
      assert.ok(!before.equals(await snap()),id+' pan')
      const part = equipmentParts[id]?.[0] ?? 'Stator'
      await page.getByLabel('Component',{exact:true}).selectOption({ label: part })
      await page.getByText('Selected · ' + part,{exact:true}).waitFor()
      await button('Reset camera').click()
      if (id === 'resistors') {
        before = await snap()
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText('Cross-section · resistive element',{exact:true}).waitFor()
        assert.ok(!before.equals(await snap()),'resistor cross-section must change WebGL pixels')
        await region.getByRole('slider',{name:/Model resistance/}).fill('6')
        await region.getByText(/6 Ω element carries 0.5 A/).waitFor()
      } else if (id === 'capacitors') {
        await region.getByRole('slider',{name:/Target voltage/}).fill('3')
        await region.getByText('Plate charge · ±3.304 normalized units',{exact:true}).waitFor()
      } else if (id === 'inductors') {
        await region.getByRole('slider',{name:/Final current/}).fill('3')
        await region.getByText('Illustrative field · current 1.652 pu',{exact:true}).waitFor()
      } else if (id === 'protective-relays') {
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText('Abnormal event recognized',{exact:true}).waitFor()
      } else if (id === 'surge-protection-devices') {
        before = await snap()
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText('Transient comparison',{exact:true}).last().waitFor()
        assert.ok(!before.equals(await snap()),'transient must change WebGL pixels')
      } else if (id === 'circuit-breakers' || id === 'fuses') {
        before = await snap()
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText('Interrupted path',{exact:true}).waitFor()
        assert.ok(!before.equals(await snap()),id+' interruption must change WebGL pixels')
      } else if (id === 'distribution-transformers') {
        before = await snap()
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText(/enclosure groups and protects/).waitFor()
        assert.ok(!before.equals(await snap()),'enclosure must change WebGL pixels')
      } else if (id === 'transmission-towers-and-insulators') {
        before = await snap()
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText('Conceptual field / insulation overlay',{exact:true}).waitFor()
        assert.ok(!before.equals(await snap()),'tower overlay must change WebGL pixels')
      } else if (id === 'electrical-substations') {
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText(/marker passes the transformer/).waitFor()
      } else if (id === 'single-phase-transformer') {
        await region.getByRole('slider',{name:/Initial phase/}).fill('90')
        await region.getByRole('slider',{name:/turns ratio/}).fill('2')
        await region.getByText(/Input 1 pu, output 2 pu/).waitFor()
      } else if (id === 'three-phase-transformer') {
        await region.getByRole('slider',{name:/Initial phase/}).fill('0')
        await region.getByText('Phase A 1 pu',{exact:true}).waitFor()
        await region.getByText('Phase B -0.5 pu',{exact:true}).waitFor()
        await region.getByText('Phase C -0.5 pu',{exact:true}).waitFor()
      } else if (id === 'synchronous-motor') {
        await region.getByRole('slider',{name:/Rotor lag/}).press('Home')
        await region.getByText(/trails by 0°.*sin δ = 0/).waitFor()
        await page.getByLabel('Component',{exact:true}).selectOption('section_phase_b')
        await region.getByText(/one component of the revolving stator field/).first().waitFor()
      } else if (id === 'electrical-generator') {
        await region.getByRole('slider',{name:/Initial loop angle/}).fill('90')
        await region.getByText(/induces 2 V.*zero load power/).waitFor()
        await region.locator('.lab-controls select').selectOption('1')
        await region.getByText(/absorbs 2 W.*1 N·m/).waitFor()
        await region.getByRole('img',{name:'Mechanical input and load power'}).waitFor()
      } else if (id === 'alternator') {
        await region.getByRole('slider',{name:/Initial rotor angle/}).fill('90')
        await region.getByText(/A = 2 V, B = -1 V, C = -1 V/).waitFor()
        await page.getByLabel('Component',{exact:true}).selectOption('section_phase_c')
        await region.getByText(/its own electrical angle/).first().waitFor()
        const plot = region.getByRole('img',{name:'Three phase-displaced output voltages'})
        assert.equal(await plot.locator('path[stroke-width]').count(),3)
      }
    }else{
      await page.locator('.lesson-directory').getByRole('button',{name:'Squirrel-cage rotor'}).click()
      await page.getByRole('heading',{name:'Squirrel-cage rotor',exact:true}).waitFor()
      before=await snap()
      await button('Exploded').click()
      assert.ok(!before.equals(await snap()),'exploded geometry')
    }
    if (await button(legacy?'Play operating animation':'Play').count()) {
      const flux = id === 'three-phase-transformer' ? region.locator('figure svg') : null
      const still = flux ? await flux.innerHTML() : ''
      before=await snap()
      await button(legacy?'Play operating animation':'Play').click()
      await page.waitForTimeout(250)
      await button(legacy?'Pause operating animation':'Pause').click()
      if (flux) assert.notEqual(await flux.innerHTML(), still, id+' lesson playback updates the flux diagram')
      else assert.ok(!before.equals(await snap()),id+' motion should alter rendered WebGL pixels')
    }
    await button(legacy?'Reset model controls and camera':'Reset activity').click()
    if(legacy){
      assert.equal(await button('Exploded').getAttribute('aria-pressed'),'false')
      await page.getByRole('button',{name:'Bookmark',exact:true}).click()
      await page.getByRole('button',{name:'Take Quiz'}).click()
      for(let i=0;i<5;i++){
        const matches=page.locator('.learning-matches select')
        if(await matches.count()){
          for(const [idx,ans] of [1,2,0].entries()) await matches.nth(idx).selectOption(String(ans))
        }else await page.locator('.learning-options input').first().check()
        await page.getByRole('button',{name:'Check answer'}).click()
        await page.locator('.learning-feedback p').waitFor()
        await page.getByRole('button',{name:i===4?'See results':'Next question'}).click()
      }
      await page.getByRole('heading',{name:'Assessment complete'}).waitFor()
      await page.reload()
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('immersee.progress.v2')).lessons['induction-motor'].result.total),5)
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('immersee.progress.v2')).lessons['induction-motor'].bookmarked),true)
    }
    console.log(id,'passed WebGL selection, camera, interaction and reset')
  }
  assert.deepEqual(errors,[])
}finally {await browser.close()}

const fallback=await chromium.launch({...settings,args:['--no-sandbox','--disable-webgl']})
try{
  const page=await fallback.newPage({viewport:{width:390,height:844}})
  for(const id of ids){
    await page.goto(base+'/learn/'+id)
    if(id==='induction-motor') await page.getByRole('img',{name:'Cutaway view of the three-phase induction motor'}).waitFor()
    else{
      const part = equipmentParts[id]?.[1] ?? 'Shaft'
      await page.getByLabel('Component',{exact:true}).selectOption({ label: part })
      await page.getByText('Selected · ' + part,{exact:true}).waitFor()
      assert.equal(await page.getByRole('button',{name:'Orbit',exact:true}).count(),0)
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' mobile fit')
    console.log(id,'passed mobile diagram fallback')
  }
}finally {await fallback.close()}
