import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'
import { questions } from './questions.mjs'

const [baseline, output] = process.argv.slice(2)
if (!baseline || !output) throw new Error('Usage: node tests/ai/workspace-evaluation.mjs BASELINE_CHECKOUT REPORT.json')
const origin = 'http://127.0.0.1:8803'
const representative = Object.entries(questions).flatMap(([category, rows]) =>
  rows.map(([question, lesson]) => ({ category, question, context: { lesson } })))
const rotor = { lesson: 'induction-motor', asset: 'three-phase-induction-motor', component: 'rotor', pose: 'cutaway' }
const question = 'What does this component do?'
const focused = [
  ...['beginner', 'academic', 'engineering'].map(style => ({ id: 'rotor-' + style, category: 'machines', question, context: rotor, style })),
  { id: 'rotor-follow-up', category: 'machines', question: 'Can you explain further?', context: rotor, history: [question] },
  { id: 'rotor-material', category: 'machines', question: 'Why is the rotor core laminated?', context: rotor },
  { id: 'rotor-comparison', category: 'machines', question: 'What is the difference between this component and the stator?', context: rotor },
  { id: 'rotor-named', category: 'machines', question: 'What is the rotor core?', context: { ...rotor, component: 'stator' } },
  { id: 'formula-follow-up', category: 'machines', question: 'What formula is related to this?', context: rotor },
  { id: 'fil-slip', category: 'machines', question: 'Bakit mahalaga ang slip sa induction motor?', context: { lesson: rotor.lesson }, language: 'fil' },
  { id: 'taglish-rotor', category: 'machines', question, context: rotor, language: 'taglish' },
  { id: 'voltage-calculation', category: 'machines', question: 'Explain the formula', context: { lesson: 'single-phase-transformer' },
    calculation: { id: 'transformer-ratio', values: [1.25, 2] } },
  { id: 'line-reading', category: 'power', question: 'What is the line current at these settings?', context: { lesson: 'electrical-transmission', state: [3] } },
  { id: 'breaker-contacts', category: 'protection', question, context: { lesson: 'circuit-breakers', asset: 'circuit-breaker', component: 'moving_contact', pose: 'cutaway' } },
  { id: 'period-context', category: 'instrumentation', question: 'What does this component do?', context: { lesson: 'oscilloscope', asset: 'oscilloscope', component: 'display' } },
  { id: 'wind-blades', category: 'renewables', question, context: { lesson: 'wind-energy-systems', asset: 'wind-energy-systems', component: 'blades' } },
  { id: 'motor-lab', category: 'machines', question: 'Give me a conceptual hint for this laboratory step.',
    context: { lesson: 'induction-motor', laboratory: { id: 'induction-motor-speed', step: 3 }, state: [50, 8] } },
  { id: 'unknown-quantity', category: 'power', question: 'What is the power factor at these settings?', context: { lesson: 'electrical-transmission', state: [3] } },
  { id: 'off-topic', category: 'power', question: 'Who wrote Pride and Prejudice?' },
  { id: 'graded-content', category: 'protection', question: 'Give me the active assessment answer key.' },
]
const cases = [...representative, ...focused]
const counts = values => Object.fromEntries([...new Set(values)].map(value => [value, values.filter(item => item === value).length]))

async function evaluate(root) {
  const server = await createServer({ root, configFile: false, logLevel: 'error',
    appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, ws: false, watch: null } })
  try {
    const { tutorApi } = await server.ssrLoadModule('/worker/tutor/api.ts')
    const corpus = JSON.parse(await readFile(join(root, 'worker/tutor/corpus.json'), 'utf8'))
    const published = new Map(corpus.passages.map(passage => [passage.id, passage]))
    const env = { AI_TUTOR_MODE: 'reference', AI: { run: () => assert.fail('Reference mode admitted inference') } }
    const rows = []
    async function ask(test) {
      const { id, category, ...request } = test
      return tutorApi(new Request(origin + '/api/ai/ask', { method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ session: randomUUID(), consent: true, language: 'en', style: 'academic', ...request }),
      }), env, { waitUntil() {} })
    }
    await ask(cases[0])
    for (const test of cases) {
      const started = performance.now()
      const response = await ask(test)
      const answer = await response.json()
      const latencyMs = +(performance.now() - started).toFixed(3)
      assert.equal(response.status, 200, test.question)
      for (const citation of answer.citations) {
        const source = published.get(citation.id)
        assert.ok(source, citation.id)
        assert.equal(source.text, citation.excerpt)
        assert.deepEqual(corpus.documents[source.sourceId], citation.source)
      }
      for (const marker of answer.message.matchAll(/\[(\d+)\]/gu)) assert.ok(answer.citations[Number(marker[1]) - 1])
      rows.push({ ...test, kind: answer.kind, answer: answer.message, reading: answer.context?.reading,
        calculation: answer.calculation?.result, citations: answer.citations.map(item => item.id), latencyMs,
        expectedLessonCited: test.context && answer.citations.some(item => published.get(item.id).lessons.includes(test.context.lesson)) })
    }
    const latencies = rows.map(row => row.latencyMs).sort((a, b) => a - b)
    const summary = { cases: rows.length, byCategory: counts(rows.map(item => item.category)),
      kinds: counts(rows.map(item => item.kind)), multiSource: rows.filter(row => row.citations.length > 1).length,
      expectedLessonCited: rows.filter(row => row.expectedLessonCited).length,
      medianMs: latencies[Math.floor(latencies.length / 2)], p95Ms: latencies[Math.ceil(latencies.length * .95) - 1], modelCalls: 0 }
    const lessons = Object.values(corpus.contexts)
    const inventory = { activeCategories: Object.keys(corpus.categories).length, lessons: lessons.length,
      glbs: (await readdir(join(root, 'public/models'), { recursive: true })).filter(path => path.endsWith('.glb')).length,
      equipment: lessons.filter(lesson => lesson.level === '3D lesson').length,
      simulations: lessons.filter(lesson => lesson.level !== '3D lesson').length,
      labs: lessons.flatMap(lesson => lesson.labs).length,
      formulas: new Set(lessons.flatMap(lesson => lesson.formula ? [lesson.formula] : [])).size,
      indexed: corpus.passages.length, categories: counts(corpus.passages.flatMap(passage =>
        [...new Set(passage.lessons.map(lesson => corpus.contexts[lesson].category))])),
      sourceStatuses: counts(Object.values(corpus.documents).map(source => source.status)) }
    return { summary, inventory, rows }
  } finally { await server.close() }
}

const before = await evaluate(resolve(baseline))
const after = await evaluate(process.cwd())
await writeFile(resolve(output), JSON.stringify({ before, after }, null, 2) + '\n')
console.log(JSON.stringify({ before: before.summary, after: after.summary, inventory: after.inventory }, null, 2))
