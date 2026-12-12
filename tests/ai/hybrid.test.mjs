import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { fixture } from './rag-fixture.mjs'

const vite = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
after(() => vite.close())
const { tutorApi } = await vite.ssrLoadModule('/worker/tutor/api.ts')
const { localizedPrinciples } = await vite.ssrLoadModule('/worker/tutor/localizedPrinciples.ts')
const corpus = JSON.parse(await readFile('worker/tutor/corpus.json', 'utf8'))
const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'))
const origin = 'https://immers-ee.erenreese1067.workers.dev'
const f = fixture()
const env = { ...f.env, ...config.vars, AI_TUTOR_ADMIN_TOKEN: undefined, AI_TUTOR_BETA_TOKEN: undefined }
const choose = { async generate(messages, tokens) {
  assert.equal(tokens, 384)
  assert.doesNotMatch(JSON.stringify(messages), /private-note|priorStudentQuestions|"session"|"question"/i)
  const { choices } = JSON.parse(messages[1].content)
  return { value: JSON.stringify({ pick: choices.at(-1).id }) }
} }
const failed = { async generate() { throw Error('Provider unavailable') } }
async function ask(prompt, provider = choose, overrides = {}) {
  const request = new Request(origin + '/api/ai/ask', { method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.20' },
    body: JSON.stringify({ session: crypto.randomUUID(), language: 'en', style: 'academic', ...prompt }) })
  const response = await tutorApi(request, { ...env, ...overrides }, { waitUntil() {} }, provider)
  const data = await response.json()
  assert.equal(response.status, 200, JSON.stringify(data))
  return data
}
function grounded(answer, id) {
  assert.equal(answer.citations[0]?.id, id, JSON.stringify(answer))
  for (const [i, citation] of answer.citations.entries()) {
    const p = corpus.passages.find(row => row.id === citation.id)
    assert.equal(citation.excerpt, p.text)
    assert.deepEqual(citation.source, corpus.documents[p.sourceId])
    assert.ok(answer.message.includes('[' + (i + 1) + ']'))
  }
}

test('all 40 lessons × three languages retain exact citations on automatic selection, opt-out and outage', async () => {
  assert.equal(Object.keys(corpus.contexts).length, 40)
  for (const [lesson, { title }] of Object.entries(corpus.contexts)) {
    const id = 'lesson:' + lesson + ':0'
    for (const [language, question] of Object.entries({
      en: 'How does this work?', fil: 'Ano po ang prinsipyo ng araling ito?', taglish: 'Explain mo yung lesson na ito.',
    })) {
      const prompt = { question, language, context: { lesson }, history: ['private-note'] }
      const before = f.usage.length
      const offline = await ask({ ...prompt, consent: false })
      assert.equal(f.usage.length, before)
      const online = await ask(prompt)
      const outage = await ask(prompt, failed)
      const named = await ask({ question: 'Paano gumagana ang ' + title + '?', language, consent: false })
      for (const answer of [offline, online, outage, named]) {
        grounded(answer, id)
        if (language !== 'en') assert.ok(answer.message.startsWith(localizedPrinciples[id][language][0]), lesson)
      }
      assert.equal(offline.kind, 'reference')
      assert.equal(online.kind, 'generated', lesson + ' ' + language + ' ' + online.reason)
      assert.equal(outage.reason, 'unavailable')
      assert.equal(outage.message, offline.message)
    }
  }
})
test('a named subject beats stale context without inferring ambiguous equipment', async () => {
  const context = { lesson: 'dc-motor', component: 'commutator', asset: 'dc-motor' }
  for (const [name, lesson] of [['piyus', 'fuses'], ['solar cell', 'solar-cell-operating-principles'],
    ['circuit breaker', 'circuit-breakers'], ['3-phase transformer', 'three-phase-transformer']]) {
    const result = await ask({ question: 'Paano gumagana ang ' + name + '?', context, language: 'fil' })
    grounded(result, 'lesson:' + lesson + ':0')
    assert.equal(result.context?.componentId, undefined)
  }
  const { lessonByTitle } = await vite.ssrLoadModule('/worker/tutor/search.ts')
  assert.equal(lessonByTitle('motor'), undefined)
  assert.equal(lessonByTitle('transformer'), undefined)
})

test('automatic selection requires a complete hybrid production policy', async () => {
  const settings = async (url, overrides = {}) => (await tutorApi(new Request(url + '/api/ai/settings'), { ...env, ...overrides })).json()
  assert.equal((await settings(origin)).mode, 'hybrid')
  assert.equal((await settings(origin)).generation, true)
  for (const url of ['https://123-immers-ee.erenreese1067.workers.dev', 'http://localhost:8787']) {
    assert.deepEqual(await settings(url), { mode: 'reference', generation: false })
  }
  for (const key of ['AI_TUTOR_IDENTITY_KEY', 'AI', 'AI_TUTOR_QUOTA', 'AI_TUTOR_ACTIVATION']) {
    assert.equal((await settings(origin, { [key]: undefined })).generation, false)
  }
  assert.equal((await tutorApi(new Request(origin + '/api/ai/usage'), env)).status, 401)
  const before = f.usage.length
  const prompt = { question: 'What is slip?' }
  assert.equal((await ask({ ...prompt, consent: false })).reason, 'consent')
  assert.equal((await ask({ question: 'Calculate period at 2 Hz' })).kind, 'calculation')
  assert.equal((await ask({ question: 'What is the capital of Mars?' })).kind, 'insufficient')
  const quota = { idFromName: x => x, get: () => ({ fetch: () => Response.json({ allowed: false }) }) }
  assert.equal((await ask(prompt, failed, { AI_TUTOR_QUOTA: quota })).reason, 'quota')
  assert.equal(f.usage.length, before)
})
test('automatic selection sends no raw question or history, respects opt-out and reserves once', async () => {
  const before = f.usage.length
  let calls = 0
  const result = await ask({ question: 'Could you explain the ammeter?', history: ['private-note'] },
    { async generate(messages, tokens) {
      calls++
      assert.doesNotMatch(JSON.stringify(messages), /could you|private-note|priorStudentQuestions/i)
      return choose.generate(messages, tokens)
    } })
  assert.equal(result.kind, 'generated')
  grounded(result, 'lesson:ammeter:0')
  assert.equal(calls, 1)
  assert.equal(f.usage.length, before + 1)
  const { daily, monthly, identity, session, cooldown, maxTokens } = f.usage.at(-1)
  assert.deepEqual({ daily, monthly, identity, session, cooldown, maxTokens },
    { daily: 25, monthly: 500, identity: 10, session: 5, cooldown: 4000, maxTokens: 384 })
  for (const [mode, consent] of [['hybrid', null], ['hybrid', 'false'], ['experimental', undefined], ['public', undefined]]) {
    const request = new Request(origin + '/api/ai/ask', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'What is slip?', language: 'en', style: 'academic', session: crypto.randomUUID(), consent }) })
    assert.equal((await tutorApi(request, { ...env, AI_TUTOR_MODE: mode })).status, 400)
  }
  assert.equal(f.usage.length, before + 1)
})

test('40 lessons × three languages keep the subject through examples, explanations and summaries', async () => {
  const { illustrations } = await vite.ssrLoadModule('/worker/tutor/illustrations.ts')
  assert.equal(Object.keys(illustrations).length, 40)
  for (const [lesson, { title }] of Object.entries(corpus.contexts)) {
    const id = 'lesson:' + lesson + ':0'
    for (const [language, [topic, more, example, short, why]] of Object.entries({
      en: ['Could you explain the ' + title + '?', 'Tell me more about that.', 'Could you give me an example?', 'In simpler terms, please', 'Why is that?'],
      fil: ['Ipaliwanag ang araling ito.', 'Pakipaliwanag pa.', 'Magbigay ng halimbawa.', 'Sa madaling salita?', 'Bakit ganoon?'],
      taglish: ['Explain mo yung lesson na ito.', 'Explain mo pa.', 'Sample naman?', 'Paki-simple naman.', 'Bakit kaya?'],
    })) {
      const context = language === 'en' ? undefined : { lesson }
      const send = (question, history) => ask({ question, history, context, language })
      const detail = await send(more, [topic])
      const before = f.usage.length
      const sample = await send(example, [topic, more])
      assert.equal(f.usage.length, before)
      const brief = await send(short, [topic, example])
      const cause = await send(why, [topic, short])
      for (const answer of [detail, sample, brief, cause]) {
        grounded(answer, id)
        assert.equal(answer.context.lesson, lesson)
      }
      assert.equal(sample.message, illustrations[id][language] + ' [1]')
      assert.equal(sample.kind, 'reference')
      assert.ok(detail.message.startsWith(illustrations[id][language]))
      assert.ok(brief.message.length < detail.message.length, lesson + ' ' + language)
      assert.notEqual(brief.message, sample.message)
      assert.notEqual(cause.message, brief.message)
    }
  }
})

test('follow-ups respect an explicit topic switch, prior concept, formula and assessment boundaries', async () => {
  const context = { lesson: 'dc-motor', asset: 'dc-motor', component: 'commutator' }
  const history = ['How does an alternator work?', 'Tell me more']
  const next = await ask({ question: 'How about a voltmeter?', context, history })
  grounded(next, 'lesson:voltmeter:0')
  assert.equal(next.context.componentId, undefined)
  grounded(await ask({ question: 'Explain it more simply', history: ['How about a voltmeter?'], context }), 'lesson:voltmeter:0')
  const calculation = await ask({ question: 'What is the formula?', history: ['Calculate period at 2 Hz', 'Tell me more'] })
  assert.equal(calculation.calculation.result, 0.5)
  const priorPeriod = ['What is the period?']
  const otherLesson = { lesson: 'induction-motor' }
  const formula = await ask({ question: 'What about the formula?', history: priorPeriod, context: otherLesson })
  grounded(formula, 'formula:waveform-period')
  assert.equal(formula.context.lesson, 'oscilloscope')
  const previousValue = await ask({ question: 'Why?', history: ['Calculate period at 4 Hz'] })
  assert.equal(previousValue.calculation.result, 0.25)
  for (const language of ['en', 'fil', 'taglish']) {
    const why = await ask({ language, question: 'Why?', history: ['Calculate period at 4 Hz'] })
    assert.ok(why.message.includes('T = 1 ÷ f'))
    assert.ok(why.message.includes('1 ÷ 4 Hz = 0.25 s. [1]'))
    grounded(why, 'formula:waveform-period')
  }
  assert.equal((await ask({ question: 'Give me an example', history: priorPeriod, context: otherLesson })).calculation.result, 0.5)
  assert.equal((await ask({ question: 'Why?', history: ['Give me the answer key'] })).kind, 'safety')
  assert.equal((await ask({ question: 'Tell me more', context })).kind, 'insufficient')
  const slip = await ask({ question: 'Bakit?', history: ['Ano ang slip sa induction motor?'], language: 'fil' })
  grounded(slip, 'lesson:induction-motor:0')
  assert.match(slip.message, /torque/i)
})

test('hybrid refuses added claims, invalid picks, fake source IDs and partial answers', async () => {
  for (const value of [{ pick: 1, text: 'false answer' }, { pick: 0 }, { pick: 'E1' },
    { pick: '1' }, { pick: 1.1 }, { pick: 4 }, { pick: [1] }, { pick: 1, source: 'E2' }, 'invalid']) {
    const result = await ask({ question: 'Ano ang slip sa induction motor?', language: 'fil' },
      { async generate() { return { value } } })
    assert.equal(result.reason, 'evidence')
    grounded(result, 'term:slip')
    assert.doesNotMatch(result.message, /false answer/)
  }
})
test('selected parts, follow-ups, lab and simulation measurements outrank unrelated context', async () => {
  const context = { lesson: 'induction-motor', state: [50, 8], laboratory: { id: 'induction-motor-speed', step: 2 },
    asset: 'three-phase-induction-motor', component: 'rotor', pose: 'assembled' }
  for (const question of ['Para saan ang bahaging ito?', 'Ano ang role ng component na ito?', 'Paano ito gumagana?']) {
    const answer = await ask({ question, context, language: 'fil', study: 'Guide Me', history: ['What is slip?'] })
    grounded(answer, 'asset:three-phase-induction-motor:rotor')
    assert.match(answer.message, /^Tinitipon/)
    assert.equal(answer.kind, 'reference')
  }
  const follow = await ask({ question: 'Explain mo pa', history: ['Ipaliwanag ang araling ito'], language: 'taglish', context })
  grounded(follow, 'lesson:induction-motor:0')
  assert.match(follow.message, /Positive ang slip/)
  for (const question of ['Ano ang ipinapakita ng simulation?', 'Ano ang rotor speed sa current settings?']) {
    const result = await ask({ question, context, language: 'taglish', study: 'Experiment' })
    assert.match(result.message, /^Sa current settings, ang model reading ay Rotor speed = 1380 rpm/)
    assert.equal(result.kind, 'reference')
  }
  const assessment = await ask({ question: 'Ipaliwanag ang araling ito', context: { ...context, laboratory: { ...context.laboratory, step: 6 } } })
  assert.equal(assessment.kind, 'safety')
})
