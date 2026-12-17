import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'
import { fixture } from './rag-fixture.mjs'

const vite = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
after(() => vite.close())
const { tutorApi } = await vite.ssrLoadModule('/worker/tutor/api.ts')
const env = { AI_TUTOR_MODE: 'generative', AI_TUTOR_ACTIVATION: 'owner-approved-restricted-generation', AI_TUTOR_COMPOSITION: 'grounded-v1' }
const prompt = { question: 'What is a transformer?', history: ['PRIVATE HISTORY'], context: { lesson: 'dc-motor' } }
const first = 'Both windings share the changing flux in the core, which induces a voltage in each winding'
const second = 'in the ideal model, the secondary-to-primary voltage ratio is equal to the secondary-to-primary turns ratio.'
const sentence = first + ', and ' + second
const compose = (text = sentence, sources = ['E1', 'E2']) => ({ paragraphs: [{ text, sources }] })

test('restricted writer composes an original cross-source sentence and resolves each citation', async () => {
  const f = fixture()
  let requests = 0
  const provider = { async generate(messages, tokens) {
    requests++
    const data = JSON.parse(messages[1].content)
    assert.ok(data.distinct)
    assert.equal(tokens, 384)
    assert.doesNotMatch(messages[1].content, /PRIVATE HISTORY|dc-motor|What is a transformer|session|choices|slots/u)
    assert.ok(!messages[1].content.includes(sentence))
    return { value: JSON.stringify(compose()) }
  } }
  const answer = await f.ask(tutorApi, prompt, { env, provider })
  assert.equal(answer.provenance, 'composition')
  assert.deepEqual(answer.citations.map(c => c.id), ['lesson:single-phase-transformer:0', 'term:turns-ratio'])
  assert.equal(answer.message, first + ' [1], and ' + second + ' [2]')
  assert.equal(requests, 1)
  for (const opts of [{ code: 'bad' }, { env: { ...env, AI_TUTOR_ACTIVATION: '' } }]) {
    assert.equal((await f.ask(tutorApi, prompt, { env, provider, ...opts })).kind, 'reference')
  }
  assert.equal((await f.ask(tutorApi, { ...prompt, consent: false }, { env, provider })).kind, 'reference')
  assert.equal(requests, 1)
})

test('wrong relation, wrong citations, incomplete proof and extra data reject the entire draft', async () => {
  for (const value of [compose(sentence.replace('is equal to', 'is unrelated to')), compose(sentence.replace('changing','steady')),
    compose(sentence, ['E2','E1']), compose(sentence, ['E1','E1']), compose(first, ['E1']),
    compose('The transformer is safe. ' + sentence), compose(sentence + '<script>'), { ...compose(), code:'x' },
    { paragraphs: [{ text: sentence, sources:['E1', 'E2'], url:'invented' }] }, { pick:1 }, 'malformed']) {
    const f = fixture()
    const a = await f.ask(tutorApi, prompt, { env, provider:{ async generate(){return { value }} } })
    assert.equal(a.kind, 'reference')
    assert.equal(a.reason, 'evidence')
    assert.ok(a.citations.length)
    assert.doesNotMatch(a.message,/safe\.|unrelated|script|steady/u)
  }
})

test('conversation uses requested language, topic continuity and a bounded steady-state explanation', async () => {
  const { detectLanguage } = await vite.ssrLoadModule('/src/tutor/conversation.ts')
  const ask = (question, history, language = detectLanguage(question)) =>
    fixture().ask(tutorApi, { question, language, history, consent: false }, { env })
  assert.equal(detectLanguage('Paano gumagana ang transformer?'), 'fil')
  assert.equal(detectLanguage('Paki-explain nang mas simple.'), 'taglish')
  const history = ['What is a transformer?', 'How does it work?']
  assert.match((await ask('Explain it in Taglish.', history, 'en')).message, /Parehong.*winding/i)
  assert.match((await ask("Why doesn't it work with steady DC?", history)).message, /flux/)
  assert.match((await ask('Ano ang induction motor?', history)).message, /umiikot/)
  assert.equal((await ask('Bakit umiinit ang motor?')).kind, 'insufficient')
  assert.equal((await ask('Explain it in Taglish.')).kind, 'insufficient')
})
