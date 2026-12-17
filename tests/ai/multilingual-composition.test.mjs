import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { fixture } from './rag-fixture.mjs'

const vite = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
after(() => vite.close())
const { tutorApi } = await vite.ssrLoadModule('/worker/tutor/api.ts')
const corpus = JSON.parse(await readFile('worker/tutor/corpus.json', 'utf8'))
const env = { AI_TUTOR_MODE: 'generative', AI_TUTOR_ACTIVATION: 'owner-approved-restricted-generation', AI_TUTOR_COMPOSITION: 'grounded-v1' }

async function send(body, draft) {
  let calls = 0
  const provider = { async generate(messages) {
    calls++
    const data = JSON.parse(messages[1].content)
    return { value: JSON.stringify(draft(data, messages[0].content)) }
  } }
  const answer = await fixture().ask(tutorApi, body, { env, provider })
  assert.equal(calls, 1, JSON.stringify(body))
  return answer
}

function cited(answer, primary) {
  assert.equal(answer.provenance, 'composition', JSON.stringify(answer))
  assert.equal(answer.citations[0].id, primary)
  for (const [index,c] of answer.citations.entries()) {
    const p = corpus.passages.find(p => p.id === c.id)
    assert.equal(c.excerpt, p.text)
    assert.deepEqual(c.source, corpus.documents[p.sourceId])
    assert.ok(answer.message.includes('[' + (index + 1) + ']'))
  }
}

// Hold topic and turn type constant across languages. A compliant fixture checks
// the protocol and the actual Worker response, not live model performance.
test('40 locked lessons × 3 languages × direct and follow-up with the same source contract', async t => {
  const prompts = {
    en: ['Explain this lesson.', 'Explain more.'],
    fil: ['Ipaliwanag ang araling ito.', 'Pakipaliwanag pa.'],
    taglish: ['Explain mo yung lesson na ito.', 'Explain mo pa.'],
  }
  assert.equal(Object.keys(corpus.contexts).length, 40)
  for (const [language,[topic,more]] of Object.entries(prompts)) {
    let rephrased = 0
    for (const lesson of Object.keys(corpus.contexts)) {
      for (const question of [topic,more]) {
        const body = { question, language, context: { lesson }, history: question === more ? [topic] : [] }
        let edited = false
        const answer = await send(body, (data,system) => {
          assert.equal(data.language, language)
          assert.equal(data.followUp, question === more)
          assert.equal(data.facts.length, question === topic ? 2 : 3)
          assert.equal(data.max, data.facts.length)
          const paragraphs = data.facts.map(({source, text, rephrase}, i) => {
            if (rephrase) {
              const changed = text.replace(rephrase.from, rephrase.to)
              assert.notEqual(changed, text)
              edited = true
              text = changed
            }
            return { sources: [source], text: i ? data.bridges[0] + text : text }
          })
          assert.ok(system.includes(JSON.stringify({ paragraphs: paragraphs.map(({sources})=>({ text:'...', sources })) })))
          return { paragraphs }
        })
        cited(answer, 'lesson:' + lesson + ':0')
        if (edited) rephrased++
      }
    }
    assert.ok(rephrased > 0)
    t.diagnostic(language + ' · ' + rephrased + ' of 80 used a phrase edit')
  }
})

const clause = (text, ...sources) => ({ text, sources })
const reply = (body,...paragraphs) => send(body, () => ({paragraphs}))
const fil = { language:'fil', question:'Ipaliwanag ang Single-phase induction motor?' }
const lead = 'Sa modelong may iisang winding sa stator, walang netong panimulang torque ang simetrikong rotor.'
const reason = 'Maaaring ilarawan ang pabago-bagong field bilang dalawang magkapantay na field na magkasalungat ang ikot'
const detail = 'Habang nakahinto ang rotor, magkapantay at magkasalungat ang dalawang torque.'
const taglish = { language:'taglish', question:'Explain mo pa.', history:['Explain Wind energy systems.'] }
const cubic = 'Kapag doble ang wind speed at fixed ang density, swept area at efficiency, eight times ang model power dahil naka-cube ang speed.'
const shaft = 'Pinapaikot ng wind ang blades at shaft para maging electrical output ang bahagi ng mechanical energy'
const scope = 'illustration lang ang blade motion at walang actual speed controller sa model.'

test('localized coordination keeps a marker for each supported claim and repairs a comma splice', async () => {
  const motor = await reply(fil,clause(lead,'E1'),clause(reason+', at '+detail,'E1','E1'))
  cited(motor,'lesson:single-phase-induction-motor:0')
  assert.equal(motor.message.match(/\[1\]/gu).length,3)
  const wind = await reply(taglish,clause(cubic,'E1'),clause(shaft+', '+scope,'E1','E1'))
  cited(wind,'lesson:wind-energy-systems:0')
  assert.ok(wind.message.includes(shaft+'. [1] Illustration lang'))
  assert.equal(wind.message.match(/\[1\]/gu).length,3)
})

test('localized reordering preserves both the condition and possibility of melting', async () => {
  const body = {language:'taglish',question:'Explain mo ang Fuses.'}
  const text = 'Kung sapat na mataas ang current, puwedeng uminit at matunaw ang fuse element.'
  const gap = clause('Kapag interrupted na ang element, may gap sa current path sa model.', 'E1')
  const result = await reply(body,clause(text,'E1'),gap)
  cited(result,'lesson:fuses:0')
  assert.ok(result.message.startsWith(text), result.message)
  for (const changed of [text.replace('mataas','mababa'),text.replace('puwedeng','tiyak na'),text.replace('Kung','Kahit')]) {
    assert.equal((await reply(body,clause(changed,'E1'),gap)).reason,'evidence')
  }
})

test('unsupported, repeated, ambiguous and misattributed clauses fail closed without partial output', async () => {
  const first = clause(cubic,'E1')
  const joined = shaft+', '+scope
  for (const paragraphs of [
    [first,clause(joined,'E1')], [first,clause(joined,'E1','E2')], [first,clause(joined,'E1','E1','E1')],
    [first,clause(joined)], [first,clause(shaft+', '+shaft,'E1','E1')],
    [first,clause(shaft+', at hindi '+scope,'E1','E1')],
    [first,clause(joined.replace('walang','may'),'E1','E1')],
    [first,clause(joined+' Extra 5 A.','E1','E1')],
    [clause(cubic.replace('eight','two'),'E1'),clause(shaft,'E1')],
    [clause(cubic.replace('fixed ang density, ',' '),'E1'),clause(shaft,'E1')],
    [clause(shaft,'E1'),first], [first,first],
  ]) {
    const answer = await reply(taglish,...paragraphs)
    assert.equal(answer.kind,'reference')
    assert.equal(answer.reason,'evidence')
    assert.doesNotMatch(answer.message,/Extra 5 A|may actual speed controller/u)
  }
  assert.equal((await reply({...fil,style:'beginner'},clause(lead+' '+detail,'E1','E1'))).reason,'evidence')
  assert.equal((await reply(fil,clause(lead,'E1'),clause(reason,'E1'),clause(detail,'E1'))).reason,'evidence')
})
