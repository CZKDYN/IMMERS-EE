import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { fixture } from './ai/rag-fixture.mjs'

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4940'
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname))
const vite = await createServer({ server:{middlewareMode:true,ws:false,watch:null} })
const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl'] })
try {
  const { tutorApi } = await vite.ssrLoadModule('/worker/tutor/api.ts')
  for (const width of [1440,390]) {
    const page = await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',hasTouch:width<400})
    const f = fixture()
    const env = { ...f.env,AI_TUTOR_MODE:'generative',AI_TUTOR_COMPOSITION:'grounded-v1',AI_TUTOR_ACTIVATION:'owner-approved-restricted-generation' }
    const posts = []
    let calls = 0
    const provider = {async generate(messages) {
      calls++
      const { facts } = JSON.parse(messages[1].content)
      const paragraphs = facts.map(({text,source,rephrase})=>({
        text: rephrase ? text.replace(rephrase.from,rephrase.to) : text, sources:[source],
      }))
      if (calls===2) paragraphs[0].text += ' Unverified claim.'
      return {value:{paragraphs}}
    }}
    await page.route('**/api/ai/**', async route => {
      const request = route.request()
      if (request.method()==='POST') posts.push(request.postDataJSON())
      const response = await tutorApi(new Request(request.url(), {method:request.method(),headers:request.headers(),body:request.postData()}),
        env,{waitUntil(){}},provider)
      await route.fulfill({status:response.status,json:await response.json()})
    })
    await page.goto(base+'/ai-tutor')
    await page.getByLabel('Restricted beta code').fill(env.AI_TUTOR_BETA_TOKEN)
    await page.getByLabel(/Allow Workers AI/).check()
    await page.getByLabel(/Include up to two/).check()
    await page.getByLabel('Explanation style').selectOption('academic')
    const send = async (text,pattern) => {
      const input = page.getByRole('textbox',{name:'Your question'})
      await input.fill(text)
      const response = page.waitForResponse(r=>r.url().endsWith('/api/ai/ask'))
      await input.press('Control+Enter')
      const answer = await (await response).json()
      const last = page.locator('.tutor-answer').last()
      await last.getByText(pattern).first().waitFor({timeout:5000})
      assert.doesNotMatch(await last.innerText(), /Unverified claim/)
      return answer
    }
    assert.equal((await send('What is a transformer?',/AI-generated explanation/)).provenance,'composition')
    await page.getByRole('button',{name:'Show source 2'}).first().click()
    assert.ok(await page.locator('.tutor-source-card[open]').count())
    assert.equal((await send('What is a transformer?',/did not pass the grounding checks/)).kind,'reference')
    await send("Why doesn't it work with steady DC?",/core flux is constant/)
    assert.deepEqual(posts.at(-1).history,['What is a transformer?'])
    await page.getByLabel(/Allow Workers AI/).uncheck()
    await send('Paano gumagana ang transformer?',/nagbabagong flux/)
    assert.equal(posts.at(-1).language,'fil')
    await send('Explain it in Taglish.',/Parehong/)
    assert.equal(posts.at(-1).language,'taglish')
    await send('Calculate synchronous speed at 60 Hz with 4 poles',/Verified calculation/)
    const result = await send('Can you explain the previous step?',/Substituting/)
    assert.equal(result.calculation.result,1800)
    await page.locator('.tutor-math summary').last().click()
    assert.equal(calls,2)
    assert.equal(posts.length,7)
    await page.getByLabel(/Allow Workers AI/).check()
    const filipino = await send('Ipaliwanag ang Circuit breakers?',/AI-generated explanation/)
    assert.match(filipino.message,/Kung magkadikit ang mga contact/)
    const mixed = await send('Explain mo pa.',/AI-generated explanation/)
    assert.equal(posts.at(-1).language,'taglish')
    assert.equal(mixed.citations[0].id,'lesson:circuit-breakers:0')
    await page.locator('.tutor-answer').last().getByRole('button',{name:'Show source 1'}).first().click()
    assert.ok(await page.locator('.tutor-answer').last().locator('.tutor-source-card[open]').count())
    assert.equal(calls,4)
    assert.equal(posts.length,9)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    console.log(width,'restricted mock prose, sources, rejected draft, language, step and opt-out passed')
    await page.close()
  }
} finally { await browser.close(); await vite.close() }
