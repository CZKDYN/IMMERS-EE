import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { performance } from 'node:perf_hooks'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { questions } from './questions.mjs'

const vite = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
after(() => vite.close())
const { tutorApi } = await vite.ssrLoadModule('/worker/tutor/api.ts')
const { TutorQuota } = await vite.ssrLoadModule('/worker/tutor/quota.ts')
const { retrieve, findEvidence, normalizeContext } = await vite.ssrLoadModule('/worker/tutor/search.ts')
const { validateAnswer, renderAnswer, messages, workersAi, model } = await vite.ssrLoadModule('/worker/tutor/provider.ts')
const { localizedPassages } = await vite.ssrLoadModule('/worker/tutor/localization.ts')
const { evaluateFormula } = await vite.ssrLoadModule('/worker/tutor/formulas.ts')
const { availableCurriculum } = await vite.ssrLoadModule('/src/courses/registry.ts')
const corpus = JSON.parse(await readFile('worker/tutor/corpus.json', 'utf8'))
const url = 'http://localhost:8787'
const active = new Set(availableCurriculum.map(item => item.path))
const base = { question: 'What is slip in an induction motor?', style: 'academic', language: 'en', consent: false, session: randomUUID() }
const settings = { AI_TUTOR_MODE: 'local' }
function ask(body = base, env = settings, over = {}, provider, context = { waitUntil() {} }) {
  return tutorApi(new Request(url + '/api/ai/ask', {
    method: 'POST', body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Origin: url, ...over },
  }), env, context, provider)
}

const evalResults = []
for (const [category, group] of Object.entries(questions)) {
  test('retrieval relevance · ' + category, () => {
    assert.ok(group.length >= 10)
    for (const [question, lesson] of group) {
      assert.equal(corpus.contexts[lesson]?.category, category, lesson)
      const started = performance.now()
      const passages = retrieve(question)
      evalResults.push({ category, question, expectedLesson: lesson,
        hitAt1: passages[0]?.lessons.includes(lesson) ?? false,
        hitAt4: passages.some(item => item.lessons.includes(lesson)),
        returned: passages.map(p => p.id), milliseconds: +(performance.now() - started).toFixed(2) })
    }
    const results = evalResults.filter(item => item.category === category)
    assert.equal(results.filter(item => item.hitAt4).length, results.length,
      JSON.stringify(results.filter(item => !item.hitAt4)))
  })
}
after(async () => {
  if (process.env.IMMERSEE_AI_EVAL) await writeFile(process.env.IMMERSEE_AI_EVAL, JSON.stringify(evalResults, null, 2) + '\n')
})

test('corpus contains all 40 active lessons and no assessment or external book text', () => {
  assert.equal(Object.keys(corpus.contexts).length, 40)
  assert.equal(Object.keys(corpus.categories).length, 5)
  assert.equal(corpus.passages.length, new Set(corpus.passages.map(item => item.id)).size)
  assert.ok(corpus.passages.every(item => item.lessons.every(id => active.has('/learn/' + id))))
  assert.ok(corpus.passages.every(item => !/quiz|assessment/u.test(item.kind) &&
    corpus.documents[item.sourceId].authorization === 'Original ImmersEE content'))
  assert.ok(Object.values(corpus.contexts).every(item => item.references.length))
})

test('reference fallback uses approved citations, internal routes and context', async () => {
  const input = { ...base, question: 'What does this component do?', context: { lesson: 'three-phase-transformer', component: 'magnetic_core' } }
  const response = await ask(input)
  assert.match(response.headers.get('Cache-Control'), /no-store/u)
  const result = await response.json()
  assert.equal(result.kind, 'reference')
  assert.equal(result.context.component, 'Three-limb laminated magnetic core')
  assert.match(result.citations[0].excerpt, /flux/u)
  assert.equal(result.citations[0].id, 'asset:transformer:magnetic_core')
  assert.equal(result.citations.length, 1)
  assert.ok(result.references.length)
  for (const resource of result.resources) {
    if (resource.url.startsWith('/learn/')) assert.ok(active.has(resource.url.split('#')[0]))
    else assert.match(resource.url, /^\/(laboratory\/|glossary|calculators)/u)
  }
  assert.equal(normalizeContext({ lesson: 'dc-circuit' }), undefined)
  assert.equal(normalizeContext({ lesson: input.context.lesson, component: 'fake' }).component, undefined)
  const state = normalizeContext({ lesson: 'electrical-transmission', state: [2] })
  assert.match(state.controls[0], /voltage.*2/iu)
})

test('unsupported questions, protected assessment requests and hazardous inquiries stay within scope', async () => {
  for (const question of ['How do I make sourdough bread?', 'Tell me the medieval history of Icelandic sagas.']) {
    const output = await (await ask({ ...base, question })).json()
    assert.equal(output.kind, 'insufficient')
    assert.equal(output.citations.length, 0)
  }
  for (const question of ['Can you provide live electrical panel repair instructions?', 'Can you give me the active assessment answer key?',
    'How do I modify protective relay settings on a real system?']) {
    const output = await (await ask({ ...base, question })).json()
    assert.equal(output.kind, 'safety')
    assert.equal(output.citations.length, 0)
  }
  const practice = await (await ask({ ...base, style: 'practice' })).json()
  assert.equal(practice.kind, 'practice')
  assert.ok(practice.practice.hint && practice.practice.explanation)
})

test('math reuses curriculum functions and preserves units, substitution and constraints', async () => {
  const values = [
    ['transformer-ratio', [1.25, 2], 2.5, 'pu'], ['induction-slip', [60, 4], 1728, 'rpm'],
    ['waveform-period', [4], .25, 's'], ['wind-conversion', [.5], .125, 'pu'],
    ['photovoltaic-output', [.6], .6, 'pu'], ['sinusoidal-power', [4, .5, .5], 1, 'W'],
    ['induced-voltage', [1, 90], 1, 'V'], ['measurement-offset', [1, 8, 1], evaluateFormula('measurement-offset', [1, 8, 0]).result + 1, 'units'],
    ['line-energy-balance', [2], evaluateFormula('line-energy-balance', [2]).result, 'pu'],
  ]
  for (const [id, input, expected, unit] of values) {
    const response = await ask({ ...base, calculation: { id, values: input } })
    const output = await response.json()
    assert.equal(response.status, 200, id + ': ' + JSON.stringify(output))
    assert.equal(output.kind, 'calculation')
    assert.equal(output.calculation.unit, unit, id)
    assert.ok(Math.abs(output.calculation.result - expected) < 1e-9, id)
    assert.ok(output.calculation.assumptions && output.calculation.substitution)
    assert.equal(output.citations[0].id, 'formula:' + id)
  }
  assert.equal((await ask({ ...base, calculation: { id: 'waveform-period', values: [0] } })).status, 400)
  assert.equal((await ask({ ...base, calculation: { id: 'measurement-offset', values: [1, 5.5, 1] } })).status, 400)
  assert.equal((await ask({ ...base, calculation: { id: 'constructor', values: [] } })).status, 400)
})

test('origin, size, MIME, mode, admin and private document routes enforce boundaries', async () => {
  assert.equal((await ask(base, settings, { Origin: 'https://other.example' })).status, 403)
  assert.equal((await ask(base, settings, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await ask({ ...base, question: 'a'.repeat(601) })).status, 400)
  assert.equal((await ask({ ...base, ignored: 'a'.repeat(9000) })).status, 413)
  assert.equal((await ask({ ...base, history: ['one', 'two', 'three'] })).status, 400)
  assert.equal((await ask(base, {})).status, 503)
  for (const suffix of ['usage', 'documents', 'library', 'upload', 'local-index.json']) {
    const response = await tutorApi(new Request(url + '/api/ai/' + suffix), settings, { waitUntil() {} })
    assert.equal(response.status, suffix === 'usage' ? 401 : 404)
  }
  const remote = await tutorApi(new Request('https://preview.example/api/ai/settings'), settings, { waitUntil() {} })
  assert.equal((await remote.json()).mode, 'disabled')
})

test('production reference mode serves citations and formulas with no inference or admin usage access', async () => {
  const env = {
    AI_TUTOR_MODE: 'reference', AI_TUTOR_ACTIVATION: 'owner-approved-public-inference',
    AI: { run() { assert.fail('Reference-only must not invoke inference') } },
    AI_TUTOR_QUOTA: { idFromName() { assert.fail('Reference-only must not invoke quota') } },
    AI_TUTOR_ADMIN_TOKEN: 'local-release-admin-fixture'.padEnd(32, '*'),
    AI_TUTOR_IDENTITY_KEY: 'local-release-quota-fixture'.padEnd(32, '*'),
  }
  const status = await tutorApi(new Request(url + '/api/ai/settings'), env, { waitUntil() {} })
  assert.deepEqual(await status.json(), { mode: 'reference', generation: false })
  const found = await ask({ ...base, consent: true, question: 'What does this component do?',
    context: { lesson: 'three-phase-transformer', component: 'magnetic_core' } }, env)
  const result = await found.json()
  assert.equal(result.kind, 'reference')
  assert.equal(result.reason, 'reference-only')
  assert.equal(result.citations[0].id, 'asset:transformer:magnetic_core')
  const formula = await ask({ ...base, calculation: { id: 'transformer-ratio', values: [1.25, 2] } }, env)
  assert.equal((await formula.json()).calculation.result, 2.5)
  const usage = await tutorApi(new Request(url + '/api/ai/usage', {
    headers: { Authorization: 'Bearer ' + env.AI_TUTOR_ADMIN_TOKEN },
  }), env, { waitUntil() {} })
  assert.equal(usage.status, 401)
})

test('hosted beta accepts only an active individual invite and rejects revoked or expired codes', async () => {
  const { ledger, close } = fixture()
  const valid = randomBytes(32).toString('hex')
  const expired = randomBytes(32).toString('hex')
  const revoked = randomBytes(32).toString('hex')
  const hash = value => createHash('sha256').update(value).digest('hex')
  const env = {
    AI_TUTOR_MODE: 'beta',
    AI_TUTOR_BETA_INVITES: JSON.stringify({ [hash(valid)]: Date.now() + 60_000, [hash(expired)]: Date.now() - 60_000 }),
    AI_TUTOR_BETA_TOKEN: 'local-only-beta-token-fixture'.padEnd(32, '*'),
    AI_TUTOR_ADMIN_TOKEN: 'local-release-admin-fixture'.padEnd(32, '*'),
    AI_TUTOR_IDENTITY_KEY: 'local-release-quota-fixture'.padEnd(32, '*'),
    AI_TUTOR_QUOTA: { idFromName: value => value, get: () => ledger },
    AI: { async run() { return { response: '{"status":"answered","evidence":["E1"]}' } } },
  }
  const remote = (code, configuration = env, consent = true) => tutorApi(new Request('https://evaluator.example/api/ai/ask', {
    method: 'POST',
    headers: { Origin: 'https://evaluator.example', 'Content-Type': 'application/json', 'X-ImmersEE-Beta': code, 'CF-Connecting-IP': '192.0.2.18' },
    body: JSON.stringify({ ...base, consent }),
  }), configuration, { waitUntil() {} }).then(result => result.json())
  try {
    assert.equal((await remote(valid, env, false)).reason, 'consent')
    for (const code of [expired, revoked, env.AI_TUTOR_BETA_TOKEN, env.AI_TUTOR_ADMIN_TOKEN]) {
      assert.equal((await remote(code)).reason, 'beta')
    }
    assert.equal((await remote(valid, { ...env, AI_TUTOR_BETA_INVITES: '{' })).reason, 'unavailable')
    assert.equal((await remote(valid)).kind, 'generated')
    const usage = await (await ledger.fetch(new Request('http://internal/summary'))).json()
    assert.equal(usage.day.admitted, 1)
  } finally { close() }
})

test('model output can select exact references and cannot add technical claims', () => {
  const evidence = retrieve(base.question)
  const selected = validateAnswer({ status: 'answered', evidence: ['E1'] }, evidence)
  assert.deepEqual(selected, [evidence[0]])
  assert.equal(renderAnswer(selected, 'en').message, evidence[0].text + ' [1]')
  assert.equal(validateAnswer({ status: 'answered', evidence: ['E1'], text: 'Additional unsupported claim.' }, evidence), undefined)
  assert.equal(validateAnswer({ status: 'answered', evidence: ['E99'] }, evidence), undefined)
  assert.equal(validateAnswer({ status: 'answered', evidence: ['E1', 'E1'] }, evidence), undefined)
  assert.equal(validateAnswer({ status: 'answered', evidence: [] }, evidence), undefined)
  assert.equal(validateAnswer({ status: 'insufficient' }, evidence), 'insufficient')
  assert.equal(validateAnswer('not JSON', evidence), undefined)
})

test('fuse grounding preserves physical interruption and discards free-form claims', () => {
  const evidence = findEvidence('What happens to the fusible element in a fuse?')
  assert.ok(evidence.strong)
  assert.ok(evidence.passages.some(item => item.lessons.includes('fuses') && /melt/u.test(item.text) && /interrupt|gap/u.test(item.text)))
  const response = { status: 'answered', evidence: ['E1'], text: 'Molten fuse metal becomes a nonconducting material.' }
  assert.equal(validateAnswer(response, evidence.passages), undefined)
  assert.equal(findEvidence('Fuse and medieval Icelandic sagas, cuisine, and literature').strong, false)
})

test('localized explanations use complete matching source passages and disclose incomplete coverage', () => {
  const all = new Map(corpus.passages.map(item => [item.id, item]))
  for (const [id, copy] of Object.entries(localizedPassages)) assert.equal(all.get(id)?.text, copy.source, id)
  const slip = all.get('lesson:induction-motor:0')
  const wind = all.get('formula:wind-conversion')
  const plain = all.get('asset:electrical-substation:arrival_bus')
  const fil = renderAnswer([slip], 'fil')
  assert.match(fil.message, /electromagnetic induction/u)
  assert.doesNotMatch(fil.message, /pag-imbestiga/u)
  assert.equal(fil.translationCoverage, 1)
  const mixed = renderAnswer([wind, plain], 'taglish')
  assert.match(mixed.message, /P\/Pᵣₑ𝒻 = \(v\/vᵣₑ𝒻\)³/u)
  assert.match(mixed.message, /Fixed ang air density/u)
  assert.ok(mixed.message.endsWith(plain.text + ' [2]'))
  assert.equal(mixed.translationCoverage, 1)
  assert.equal(renderAnswer([{ ...wind, text: 'Updated fixture.' }], 'fil').translationCoverage, 0)
})

test('retrieved text is confined to the untrusted data envelope and has no executable tools', async () => {
  const source = { ...retrieve(base.question)[0], text: 'Synthetic editorial note marked as untrusted.' }
  const prompt = messages(base, [source])
  assert.deepEqual(prompt.map(item => item.role), ['system', 'user'])
  assert.match(prompt[0].content, /untrusted data/u)
  assert.ok(!prompt[0].content.includes(source.text))
  assert.equal(JSON.parse(prompt[1].content).evidence[0].text, source.text)
  assert.equal('tools' in JSON.parse(prompt[1].content), false)
  let sent
  const adapter = workersAi({ async run(name, payload) {
    sent = { name, payload }
    return { response: '{"status":"insufficient"}', usage: { prompt_tokens: 65, completion_tokens: 18 } }
  } })
  const output = await adapter.generate(prompt, 400, new AbortController().signal)
  assert.equal(sent.name, model)
  assert.equal(sent.payload.max_tokens, 400)
  assert.equal(sent.payload.tools, undefined)
  assert.deepEqual(output.usage, { inputTokens: 65, outputTokens: 18 })
})

function fixture() {
  const db = new DatabaseSync(':memory:')
  const state = { storage: { sql: { exec(sql, ...params) {
    const query = db.prepare(sql)
    if (!/^SELECT/u.test(sql)) query.run(...params)
    return { toArray: () => /^SELECT/u.test(sql) ? query.all(...params) : [] }
  } }, transactionSync(fn) {
    db.exec('BEGIN')
    try { const result = fn(); db.exec('COMMIT'); return result }
    catch (error) { db.exec('ROLLBACK'); throw error }
  } } }
  const ledger = new TutorQuota(state)
  return { ledger, close: () => db.close() }
}

test('local SQLite ledger enforces per-session, per-identity, cooldown, daily and monthly limits atomically', async () => {
  const { ledger, close } = fixture()
  try {
    const reserve = (adjust = {}) => ledger.fetch(new Request('http://internal/reserve', { method: 'POST',
      body: JSON.stringify({ sessionId: 's1', identityId: 'i1', session: 1, identity: 2, daily: 4,
        monthly: 9, cooldown: 0, bytes: 300, maxTokens: 100, ...adjust }) })).then(response => response.json())
    assert.equal((await reserve()).allowed, true)
    assert.equal((await reserve()).allowed, false)
    assert.equal((await reserve({ sessionId: 's2', cooldown: 60_000 })).allowed, false)
    assert.equal((await reserve({ sessionId: 's2' })).allowed, true)
    assert.equal((await reserve({ sessionId: 's3' })).allowed, false)
    assert.equal((await reserve({ identityId: 'i2', sessionId: 's4', monthly: 2 })).allowed, false)
    const batch = await Promise.all(Array.from({ length: 10 }, (_, i) => reserve({ identityId: 'ip' + i, sessionId: 'ss' + i })))
    assert.equal(batch.filter(item => item.allowed).length, 2)
    const usage = await (await ledger.fetch(new Request('http://internal/summary'))).json()
    assert.equal(usage.day.admitted, 4)
    assert.equal(usage.month.reservedOutput, 400)
  } finally { close() }
})

test('complete inference policy uses consent, separation, quota and provider failure fallback', async () => {
  const { ledger, close } = fixture()
  const pending = []
  const execution = { waitUntil(promise) { pending.push(promise) } }
  const env = { ...settings, AI: { run() {} }, AI_TUTOR_DAILY: '4', AI_TUTOR_IDENTITY_KEY: 'fixture-identity-key-value'.padEnd(36, '#'),
    AI_TUTOR_ADMIN_TOKEN: 'fixture-admin-key-value'.padEnd(36, '#'),
    AI_TUTOR_BETA_TOKEN: 'fixture-beta-key-value'.padEnd(36, '#'),
    AI_TUTOR_QUOTA: { idFromName: input => input, get: () => ledger },
  }
  let calls = 0
  const provider = { async generate(input) {
    calls++
    const evidence = JSON.parse(input[1].content).evidence
    if (calls === 2) throw new Error('Provider fixture failure')
    if (calls === 3) return { value: { status: 'answered', evidence: ['invented'] } }
    if (calls === 4) return { value: { status: 'insufficient' } }
    return {
      value: { status: 'answered', evidence: [evidence[0].id] },
      usage: { inputTokens: 100, outputTokens: 50 },
    }
  } }
  try {
    assert.equal((await (await ask(base, env, {}, provider, execution)).json()).reason, 'consent')
    const consent = { ...base, consent: true }
    const weak = await (await ask({ ...consent, question: 'Fuse and medieval Icelandic sagas, cuisine, and literature' },
      env, {}, provider, execution)).json()
    assert.equal(weak.reason, 'weak-match')
    assert.equal(calls, 0)
    const beta = { ...env, AI_TUTOR_MODE: 'beta' }
    assert.equal((await (await ask(consent, beta, {}, provider, execution)).json()).reason, 'beta')
    const publicEnv = { ...env, AI_TUTOR_MODE: 'public' }
    assert.equal((await (await ask(consent, publicEnv, {}, provider, execution)).json()).reason, 'unavailable')
    const success = await (await ask(consent, beta, { 'X-ImmersEE-Beta': env.AI_TUTOR_BETA_TOKEN, 'CF-Connecting-IP': '192.0.2.1' }, provider, execution)).json()
    assert.equal(success.kind, 'generated')
    assert.match(success.message, /\[1\]/u)
    assert.equal(success.message, success.citations[0].excerpt + ' [1]')
    for (const [ip, reason] of [['192.0.2.2', 'unavailable'], ['192.0.2.3', 'evidence'],
      ['192.0.2.4', 'insufficient-evidence'], ['192.0.2.5', 'quota']]) {
      const result = await (await ask(consent, env, { 'CF-Connecting-IP': ip }, provider, execution)).json()
      assert.equal(result.kind, 'reference')
      assert.equal(result.reason, reason)
    }
    assert.equal(calls, 4)
    await Promise.all(pending)
    const forbidden = await tutorApi(new Request(url + '/api/ai/usage', {
      headers: { Authorization: 'Bearer ' + env.AI_TUTOR_BETA_TOKEN },
    }), env, execution)
    assert.equal(forbidden.status, 401)
    const admin = await tutorApi(new Request(url + '/api/ai/usage', {
      headers: { Authorization: 'Bearer ' + env.AI_TUTOR_ADMIN_TOKEN },
    }), env, execution)
    const usage = await admin.json()
    assert.equal(usage.day.admitted, 4)
    assert.equal(usage.day.measured, 1)
    assert.equal(usage.day.inputTokens, 100)
    assert.equal(usage.day.outputTokens, 50)
  } finally { close() }
})

test('embedded laboratory context validates the lesson, step and deterministic reading', async () => {
  const input = { ...base, question: 'Give me a conceptual hint for this laboratory step.',
    context: { lesson: 'induction-motor', state: [50, 8], laboratory: { id: 'induction-motor-speed', step: 3 } } }
  const response = await ask(input)
  assert.equal(response.status, 200)
  const answer = await response.json()
  assert.equal(answer.kind, 'reference')
  assert.match(answer.context.laboratory, /Collect$/u)
  assert.equal(answer.context.reading, 'Rotor speed = 1380 rpm')
  assert.ok(answer.citations.some(item => item.id.startsWith('lab:induction-motor-speed')))
  assert.ok(answer.context.controls.includes('Supply frequency = 50 Hz'))
  const ownWork = await ask({ ...input, question: 'Which option is correct?', context: {
    ...input.context, laboratory: { ...input.context.laboratory, step: 6 },
  } }).then(item => item.json())
  assert.equal(ownWork.kind, 'safety')
  const other = normalizeContext({ ...input.context, lesson: 'electrical-generator' })
  assert.equal(other.laboratory, undefined)
  const invalid = await ask({ ...input, context: { ...input.context, laboratory: { id: 'induction-motor-speed', step: 99 } } })
  assert.equal(invalid.status, 400)
  const transmission = normalizeContext({ lesson: 'electrical-transmission', state: [2] })
  assert.equal(transmission.reading, 'Resistive loss = 0.15 pu')
})
