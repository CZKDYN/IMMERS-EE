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
const { validateAnswer, messages, workersAi, model } = await vite.ssrLoadModule('/worker/tutor/provider.ts')
const { presentReferenceAnswer } = await vite.ssrLoadModule('/worker/tutor/directAnswer.ts')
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

// The reference layer answers with the lead sentence, then the remaining complete sentences.
const splitSentences = text => text.split(/(?<=[.!?])\s+(?=[\p{Lu}\p{N}])/u).map(part => part.trim()).filter(Boolean)
const referenceMessage = text => {
  const parts = splitSentences(text)
  return (parts.length > 1 ? parts[0] + '\n\n' + parts.slice(1).join(' ') : text.trim()) + ' [1]'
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
  assert.equal(result.citations[1].id, 'lesson:three-phase-transformer:0')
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

test('inference and usage-store outages fall back to reviewed lesson text', async () => {
  const { ledger, close } = fixture()
  const env = {
    AI_TUTOR_MODE: 'local', AI: { run() { throw new Error('Binding outage') } },
    AI_TUTOR_QUOTA: { idFromName: value => value, get: () => ledger },
    AI_TUTOR_ADMIN_TOKEN: 'fixture-admin-key-value'.padEnd(36, '#'),
    AI_TUTOR_IDENTITY_KEY: 'fixture-identity-key-value'.padEnd(36, '#'),
    AI_TUTOR_BETA_TOKEN: 'fixture-beta-key-value'.padEnd(36, '#'),
  }
  const provider = { async generate() { throw new Error('Provider outage') } }
  try {
    for (const [configuration, ip] of [
      [env, '192.0.2.31'],
      [{ ...env, AI_TUTOR_QUOTA: { idFromName: value => value,
        get: () => ({ fetch: async () => new Response(null, { status: 503 }) }) } }, '192.0.2.32'],
    ]) {
      const response = await ask({ ...base, consent: true }, configuration, { 'CF-Connecting-IP': ip }, provider)
      assert.equal(response.status, 200)
      const result = await response.json()
      assert.equal(result.kind, 'reference')
      assert.equal(result.reason, 'unavailable')
      assert.ok(result.citations.length)
      assert.match(result.message, /\[1\]/u)
    }
  } finally { close() }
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

test('the evaluator may confirm only the server-selected evidence and may never supply answer text', () => {
  const evidence = retrieve(base.question)
  const expected = evidence.slice(0, 1)
  const valid = { status: 'answered', evidence: ['E1'] }
  assert.ok(evidence.length >= 2)
  assert.equal(validateAnswer(valid, evidence, expected), true)
  assert.equal(validateAnswer({ ...valid, explanation: 'Positive slip means the field rotates more slowly than the rotor.' }, evidence, expected), undefined)
  assert.equal(validateAnswer({ ...valid, answer: 'The resistance is 1 pu.' }, evidence, expected), undefined)
  assert.equal(validateAnswer({ ...valid, steps: ['Compare rotor and field speeds.'] }, evidence, expected), undefined)
  assert.equal(validateAnswer({ ...valid, evidence: ['E2'] }, evidence, expected), undefined)
  assert.equal(validateAnswer({ ...valid, evidence: ['E99'] }, evidence, expected), undefined)
  assert.equal(validateAnswer({ ...valid, evidence: ['E1', 'E1'] }, evidence, evidence.slice(0, 2)), undefined)
  assert.equal(validateAnswer({ ...valid, evidence: ['E2', 'E1'] }, evidence, evidence.slice(0, 2)), undefined)
  assert.equal(validateAnswer({ ...valid, evidence: ['E1', 'E2'] }, evidence, evidence.slice(0, 2)), true)
  assert.equal(validateAnswer({ ...valid, evidence: [] }, evidence, expected), undefined)
  assert.equal(validateAnswer({ status: 'insufficient' }, evidence, expected), 'insufficient')
  assert.equal(validateAnswer({ status: 'insufficient', answer: 'extra' }, evidence, expected), undefined)
  assert.equal(validateAnswer('not JSON', evidence, expected), undefined)
})
test('fuse grounding preserves physical interruption and keeps unrelated questions weak', () => {
  const evidence = findEvidence('What happens to the fusible element in a fuse?')
  assert.ok(evidence.strong)
  assert.ok(evidence.passages.some(item => item.lessons.includes('fuses') && /melt/u.test(item.text) && /interrupt|gap/u.test(item.text)))
  const approved = evidence.passages.slice(0, 1)
  assert.equal(validateAnswer({ status: 'answered', evidence: ['E1'] }, evidence.passages, approved), true)
  assert.equal(validateAnswer({ status: 'answered', evidence: ['E1'],
    explanation: 'Molten fuse metal becomes an insulator.' }, evidence.passages, approved), undefined)
  assert.equal(findEvidence('Fuse and medieval Icelandic sagas, cuisine, and literature').strong, false)
})

test('localized explanations use complete matching source passages and disclose incomplete coverage', () => {
  const all = new Map(corpus.passages.map(item => [item.id, item]))
  for (const [id, copy] of Object.entries(localizedPassages)) assert.equal(all.get(id)?.text, copy.source, id)
  const slip = all.get('lesson:induction-motor:0')
  const wind = all.get('formula:wind-conversion')
  const plain = all.get('asset:electrical-substation:arrival_bus')
  const render = (evidence, language) => presentReferenceAnswer({ ...base, language },
    { evidence, comparison: evidence.length > 1 }, { resources: [] })
  const fil = render([slip], 'fil')
  assert.match(fil.message, /electromagnetic induction/u)
  assert.doesNotMatch(fil.message, /pag-imbestiga/u)
  assert.equal(fil.translationCoverage, 1)
  const mixed = render([wind, plain], 'taglish')
  assert.match(mixed.message, /P\/Pᵣₑ𝒻 = \(v\/vᵣₑ𝒻\)³/u)
  assert.match(mixed.message, /Fixed ang air density/u)
  assert.ok(mixed.message.endsWith(plain.text + ' [2]'))
  assert.equal(mixed.translationCoverage, 1)
  assert.equal(render([{ ...wind, text: 'Updated fixture.' }], 'fil').translationCoverage, 0)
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
  const provider = { async generate() {
    calls++
    if (calls === 2) throw new Error('Provider fixture failure')
    if (calls === 3) return { value: { status: 'answered', evidence: ['invented'] } }
    if (calls === 4) return { value: { status: 'insufficient' } }
    return {
      value: { status: 'answered', evidence: ['E1'] },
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
    assert.equal(success.message, referenceMessage(corpus.passages.find(item => item.id === 'term:slip').text))
    assert.equal(success.citations.length, 1)
    assert.match(success.citations[0].excerpt, /slip/iu)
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

test('provider contradictions and unrelated supplied citations become reference answers before display', async () => {
  const { ledger, close } = fixture()
  const env = {
    ...settings, AI: { run() { assert.fail('Use the fixture provider') } },
    AI_TUTOR_IDENTITY_KEY: 'fixture-identity-key'.padEnd(32, '#'),
    AI_TUTOR_ADMIN_TOKEN: 'fixture-admin-key'.padEnd(32, '#'),
    AI_TUTOR_QUOTA: { idFromName: value => value, get: () => ledger },
  }
  const drafts = [
    { status: 'answered', evidence: ['E1'], explanation: 'Positive slip means the field rotates more slowly than the rotor.' },
    { status: 'answered', evidence: ['E2'] },
  ]
  try {
    for (const [index, draft] of drafts.entries()) {
      const provider = { async generate(input) {
        const { evidence } = JSON.parse(input[1].content)
        assert.equal(evidence[0].id, 'E1')
        assert.equal(evidence[1].id, 'E2', 'the misleading citation is valid at the prompt level')
        return { value: draft }
      } }
      const answer = await (await ask({ ...base, consent: true }, env, { 'CF-Connecting-IP': '192.0.2.' + (41 + index) }, provider)).json()
      assert.equal(answer.kind, 'reference')
      assert.equal(answer.reason, 'evidence')
      assert.equal(answer.citations[0].id, 'term:slip')
      assert.match(answer.message, /the rotor turns more slowly than the field/u)
      assert.doesNotMatch(answer.message, /field rotates more slowly/u)
    }
  } finally { close() }
})

test('simulation answers use the requested quantity, validated state and matching citation', async () => {
  const env = { AI_TUTOR_MODE: 'reference' }
  const context = { lesson: 'electrical-transmission', state: [3] }
  const requested = [
    ['What is the current at these settings?', 'Line current = 0.3333 pu'],
    ['How much line current flows given these settings?', 'Line current = 0.3333 pu'],
    ['What is the receiving-end power at these settings?', 'Received power = 0.9333 pu'],
    ['What is the resistive loss at these settings?', 'Resistive loss = 0.0667 pu'],
    ['What do the current simulation settings show?', 'Resistive loss = 0.0667 pu'],
  ]
  for (const [question, reading] of requested) {
    const result = await (await ask({ ...base, question, context }, env)).json()
    assert.equal(result.context.reading, reading, question)
    assert.equal(result.message.split('\n\n')[0], 'At the selected settings, the idealized model gives ' + reading + '. [1]')
    assert.equal(result.citations[0].id, 'lab:transmission-loss:theory')
    assert.match(result.citations[0].excerpt, /I = 1\/V and resistive loss is 0\.6I²\. Received power equals input power minus dissipation/u)
  }
  for (const question of ['What is the power factor at these settings?', 'What is the voltage and current at these settings?']) {
    const result = await (await ask({ ...base, question, context }, env)).json()
    assert.equal(result.kind, 'insufficient')
    assert.match(result.message, /does not provide a verified reading/u)
    assert.deepEqual(result.citations, [])
  }
  const invalid = await (await ask({ ...base, question: requested[0][0], context: { ...context, state: [9] } }, env)).json()
  assert.equal(invalid.kind, 'insufficient')
  assert.match(invalid.message, /provide valid settings/u)
  assert.doesNotMatch(invalid.message, /0\.1111/u)
  const motor = await (await ask({ ...base, question: 'What is the synchronous speed at these settings?',
    context: { lesson: 'induction-motor', state: [50, 8], laboratory: { id: 'induction-motor-speed', step: 3 } } }, env)).json()
  assert.equal(motor.context.reading, 'Synchronous field speed = 1500 rpm')
  assert.equal(motor.citations[0].id, 'lab:induction-motor-speed:theory')
})

test('causal answers lead with the cited relationship rather than the introduction', async () => {
  const core = { lesson: 'three-phase-transformer', asset: 'transformer', component: 'magnetic_core', pose: 'cutaway' }
  const cases = [
    [{ question: 'Why is slip needed in an induction motor?' },
      /^Relative motion induces currents in the squirrel-cage rotor\. Their interaction with the magnetic field produces torque\.$/u,
      'lesson:induction-motor:0'],
    [{ question: 'Bakit mahalaga ang slip sa induction motor?', language: 'fil' },
      /^Dahil sa relatibong paggalaw.*electromagnetic induction.*lumilikha ng torque\.$/u, 'lesson:induction-motor:0'],
    [{ question: 'Why is this component laminated?', context: core },
      /^Thin steel laminations reduce eddy-current losses\.$/u, 'asset:transformer:magnetic_core'],
    [{ question: 'Why is this component laminated?', context: core, language: 'taglish' },
      /^Ang thin steel laminations ay nagpapababa ng eddy-current losses\.$/u, 'asset:transformer:magnetic_core'],
    [{ question: 'How does a circuit breaker interrupt current?' },
      /^The virtual model represents interruption by separating its contacts\.$/u, 'term:circuit-breaker'],
  ]
  for (const [input, expected, id] of cases) {
    const answer = await (await ask({ ...base, ...input }, { AI_TUTOR_MODE: 'reference' })).json()
    assert.match(answer.message.split('\n\n')[0], expected)
    assert.equal(answer.citations[0].id, id)
    assert.equal(answer.citations[0].excerpt, corpus.passages.find(passage => passage.id === id).text)
  }
})

test('direct component answers are scoped to the exact asset and preserve distinct cutaway definitions', async () => {
  const optionalCompare = ['assembled', 'exploded', 'cutaway']
  const equipment = [
    'induction-motor', 'single-phase-induction-motor', 'dc-motor', 'three-phase-transformer', 'distribution-transformers',
    'circuit-breakers', 'electrical-generator', 'oscilloscope', 'solar-photovoltaic-systems', 'wind-energy-systems',
  ]
  for (const lesson of equipment) {
    const parts = corpus.passages.filter(item => item.kind === 'component' && item.lessons.includes(lesson))
    assert.ok(parts.length > 2, lesson)
    for (const [index, pose] of optionalCompare.entries()) {
      const part = pose === 'cutaway' ? parts.find(item => item.variantOf) ?? parts[index] : parts[index]
      const asset = part.sourceId.slice('asset:'.length)
      const result = await ask({ ...base, style: 'engineering', question: 'What does this component do?',
        context: { lesson, component: part.component, pose, asset } }).then(response => response.json())
      assert.equal(result.answerLabel, part.section, lesson + '/' + pose)
      assert.ok(result.message.startsWith(referenceMessage(part.text)), lesson + '/' + pose)
      assert.equal(result.citations[0].id, part.id)
      assert.deepEqual([result.context.asset, result.context.componentId, result.context.visualization], [asset, part.component, pose])
      assert.equal(result.context.description, part.text)
    }
  }
  const select = (component) => ({ lesson: 'induction-motor', asset: 'three-phase-induction-motor', component, pose: 'cutaway' })
  const first = await ask({ ...base, question: 'What does this component do?', context: select('section_stator') }).then(response => response.json())
  const second = await ask({ ...base, question: 'What does this component do?', context: select('rotor') }).then(response => response.json())
  assert.equal(first.context.component, 'Sectioned stator core')
  assert.equal(second.context.component, 'Laminated rotor core')
  assert.doesNotMatch(second.message, /sectioned stator core/iu)
  assert.notEqual(first.citations[0].id, second.citations[0].id)
  const principle = await ask({ ...base, question: 'What is its operating principle?', context: select('rotor') })
    .then(response => response.json())
  assert.equal(principle.citations[0].id, second.citations[0].id)

  const isolated = (asset) => ({ lesson: 'electrical-substations', asset, component: 'core', pose: 'cutaway' })
  for (const asset of ['current-transformer', 'voltage-transformer']) {
    const result = await ask({ ...base, question: 'What does this component do?', context: isolated(asset) }).then(response => response.json())
    assert.equal(result.citations[0].id, 'asset:' + asset + ':core')
  }
  for (const asset of [undefined, 'electrical-generator']) {
    const result = await ask({ ...base, question: 'What does this component do?', context: isolated(asset) }).then(response => response.json())
    assert.match(result.message, /Select a component/u)
    assert.deepEqual(result.citations, [])
  }
  const comparison = await ask({ ...base, question: 'What is the difference between this component and the stator?',
    context: select('rotor') }).then(response => response.json())
  assert.equal(comparison.citations[0].id, 'asset:three-phase-induction-motor:rotor')
  assert.equal(comparison.citations[1].id, 'asset:three-phase-induction-motor:stator')
  const material = await ask({ ...base, question: 'Why is it made from this material?', context: select('rotor') }).then(response => response.json())
  assert.match(material.message, /no verified explanation/u)
})

test('workspace synthesis uses bounded approved evidence, distinct modes and same-snapshot follow-ups', async () => {
  const context = { lesson: 'induction-motor', asset: 'three-phase-induction-motor', component: 'rotor', pose: 'cutaway' }
  const question = 'What does this component do?'
  const request = { ...base, context, question }
  const respond = async body => (await ask({ ...request, ...body }, { AI_TUTOR_MODE: 'reference' })).json()
  const simple = await respond({ style: 'beginner' })
  const standard = await respond({})
  const detailed = await respond({ style: 'engineering' })
  assert.deepEqual(simple.citations.map(item => item.id), ['asset:three-phase-induction-motor:rotor'])
  assert.deepEqual(standard.citations.map(item => item.id), ['asset:three-phase-induction-motor:rotor', 'lesson:induction-motor:0'])
  assert.equal(detailed.citations.at(-1).id, 'formula:induction-slip')
  assert.match(standard.message, /rotating electrical-steel core.*\[1\][\s\S]*produces torque.*\[2\]/u)
  for (const answer of [simple, standard, detailed]) {
    for (const [index, citation] of answer.citations.entries()) {
      assert.equal(citation.excerpt, corpus.passages.find(item => item.id === citation.id).text)
      assert.ok(answer.message.includes('[' + (index + 1) + ']'))
    }
  }
  const followUp = await respond({ question: 'Can you explain further?', history: [question] })
  assert.equal(followUp.citations.at(-1).id, 'formula:induction-slip')
  const unknown = await respond({ question: 'Why?' })
  assert.equal(unknown.kind, 'insufficient')
  const name = await respond({ context: { ...context, component: 'stator' }, question: 'What is the rotor core?' })
  assert.equal(name.citations[0].id, 'asset:three-phase-induction-motor:rotor')
  const comparison = await respond({ question: 'What is the difference between the rotor core and stator core?' })
  assert.deepEqual(comparison.citations.map(item => item.id), ['asset:three-phase-induction-motor:rotor', 'asset:three-phase-induction-motor:stator'])
  const material = await respond({ question: 'Why is the rotor core laminated?' })
  assert.match(material.message, /no verified explanation/u)
  assert.doesNotMatch(material.message, /eddy-current/u)
  const formula = await respond({ question: 'What formula is related to this?' })
  assert.equal(formula.citations[0].id, 'formula:induction-slip')
})

test('direct lesson, lab and formula responses cite published material and use validated settings', async () => {
  for (const lesson of availableCurriculum) {
    const answer = await ask({ ...base, question: 'Explain the operating principle for this lesson.', context: { lesson: lesson.id } })
      .then(response => response.json())
    assert.equal(answer.context.lesson, lesson.id)
    const id = 'lesson:' + lesson.id + ':0'
    assert.equal(answer.citations[0].id, id)
    assert.equal(answer.message, referenceMessage(corpus.passages.find(item => item.id === id).text), lesson.id)
    assert.ok(answer.message.length > 40, lesson.id)
  }
  const labs = await vite.ssrLoadModule('/src/labs/catalog.ts')
  for (const lab of labs.laboratories) {
    const answer = await ask({ ...base, question: 'Give me a conceptual hint for this laboratory step.',
      context: { lesson: lab.lesson, laboratory: { id: lab.id, step: 2 } } }).then(response => response.json())
    assert.equal(answer.citations[0].id, 'lab:' + lab.id + ':theory')
    assert.match(answer.context.laboratory, /Explore$/u)
  }
  const answer = await ask({ ...base, question: 'What do the current simulation settings show?',
    context: { lesson: 'electrical-transmission', state: [3] } }).then(response => response.json())
  assert.match(answer.message, /^At the selected settings, the idealized model gives Resistive loss = 0\.0667 pu/u)
  assert.equal(answer.citations[0].id, 'lab:transmission-loss:theory')
  const atTheseSettings = await ask({ ...base, question: 'What is the resistive loss at these settings?',
    context: { lesson: 'electrical-transmission', state: [3] } }).then(response => response.json())
  assert.match(atTheseSettings.message, /^At the selected settings, the idealized model gives Resistive loss = 0\.0667 pu/u)
  assert.equal(atTheseSettings.context.reading, 'Resistive loss = 0.0667 pu')
  const slip = await ask({ ...base, question: 'Why is slip needed in an induction motor?' }).then(response => response.json())
  assert.match(slip.message, /Relative motion induces currents.*produces torque.*Positive slip/su)
  assert.equal(slip.citations[0].id, 'lesson:induction-motor:0')
  const language = await ask({ ...base, question: 'What does this component do?', language: 'fil',
    context: { lesson: 'three-phase-transformer', asset: 'transformer', component: 'magnetic_core' } })
    .then(response => response.json())
  assert.equal(language.translationCoverage, 1)
  assert.match(language.message, /^Ginagabayan/u)
  const untranslated = await ask({ ...base, question: 'What does this component do?', language: 'taglish',
    context: { lesson: 'induction-motor', asset: 'three-phase-induction-motor', component: 'rotor' } })
    .then(response => response.json())
  assert.equal(untranslated.translationCoverage, 1)
  assert.match(untranslated.message, /^The rotating electrical-steel core/u)
})

test('bench Tutor cites the selected station and recomputes readings at the captured waveform cursor', async () => {
  const env = { AI_TUTOR_MODE: 'reference' }
  const context = { lesson: 'introduction-to-inverters', asset: 'bench-introduction-to-inverters',
    component: 'monitor', state: [1], cursorTime: 1 / 2.4 }
  const send = (question, snapshot = context) => ask({ ...base, question, context: snapshot }, env).then(response => response.json())
  const station = await send('What does this component do?')
  assert.equal(station.citations[0].id, 'asset:bench-introduction-to-inverters:monitor')
  assert.equal(station.context.component, 'Waveform monitor')
  const question = 'What is the voltage at cursor?'
  assert.equal((await send(question)).context.reading, 'Voltage at cursor = 0.8 pu')
  assert.equal((await send(question, { ...context, state: [0] })).context.reading, 'Voltage at cursor = +0.7 pu')
  assert.equal((await send(question)).context.reading, 'Voltage at cursor = 0.8 pu')
  const unrelated = await send('What does this component do?', { ...context, asset: 'bench-power-generation' })
  assert.equal(unrelated.kind, 'insufficient')
})
