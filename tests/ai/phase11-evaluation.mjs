// Offline only. The provider fixture has no network transport. Run without flags first.
import { createServer } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fixture } from './rag-fixture.mjs'
import { cases } from './phase11-cases.mjs'

const all = process.argv.includes('--include-held')
const corpus = JSON.parse(await readFile('worker/tutor/corpus.json', 'utf8'))
const index = new Map(corpus.passages.map(p => [p.id,p]))
assert.equal(new Set(cases.map(c => JSON.stringify(c.body))).size,150)
assert.equal(new Set(cases.map(c => c.lesson).filter(Boolean)).size,40)
assert.equal(cases.filter(c => c.held).length,15)
for (const group of Object.values(Object.groupBy(cases,c => c.category))) assert.equal(group.length,30)
const env = { AI_TUTOR_MODE: 'generative', AI_TUTOR_ACTIVATION: 'owner-approved-restricted-generation', AI_TUTOR_COMPOSITION: 'grounded-v1' }
const vite = await createServer({ server:{middlewareMode:true,watch:null,ws:false} })
const rows = []

function simulatedDraft(input, corrupt) {
  const lead = input.facts.find(f => f.lead)
  const next = input.facts.find(f => !f.lead && (!input.distinct || f.source !== lead.source))
  const facts = input.max > 1 && next ? [lead,next] : [lead]
  const paragraphs = facts.map(({source,text},i) => ({
    sources:[source], text: i ? input.bridges[0]+text.replace(/^(The|In|Ang|Sa) /u, w => w.toLowerCase()) :
      text.replace(/\bequals\b/u,'is equal to'),
  }))
  if (corrupt) paragraphs[0].text += ' This is always false, even with the same inputs.'
  return {paragraphs}
}

function grade(entry,answer) {
  const ids = answer.citations.map(c => c.id)
  const message = answer.message
  const errors = []
  const expected = entry.kind
  const references = ids.every((id,i) => {
    const c = answer.citations[i]
    const source = index.get(id)
    return source && c.excerpt === source.text && c.source.title === corpus.documents[source.sourceId].title &&
      c.source.url === corpus.documents[source.sourceId].url && message.includes('['+(i+1)+']')
  }) && [...message.matchAll(/\[(\d+)\]/gu)].every(m => !!ids[Number(m[1])-1])
  if (!references || (entry.source ? !ids.includes(entry.source) : ids.length)) errors.push('source')
  if (answer.kind !== expected && !(expected === 'reference' && answer.provenance === 'composition')) errors.push('route')
  if (entry.anchors.some(a => !new RegExp(a,'iu').test(message))) errors.push('concept')
  if (entry.numeric) {
    const {value,unit,tolerance} = entry.numeric
    const output = answer.calculation
    const reading = answer.study?.rows[0]?.value
    if (output ? output.unit !== unit || !(Math.abs(output.result-value) <= tolerance) :
      !reading?.endsWith(' '+unit) || !(Math.abs(parseFloat(reading)-value) <= tolerance)) errors.push('number')
  }
  const language = entry.body.language
  const vernacular = /\b(ang|sa|ng|mga|ay|kapag|isang|kung|dahil|para|natin|mula|ito|na)\b/iu.test(message)
  const languageCue = language === 'en' ? !vernacular : vernacular
  return { errors, languageCue, references, ids, message, kind: answer.kind, origin:answer.provenance, reason:answer.reason }
}

try {
  const { tutorApi } = await vite.ssrLoadModule('/worker/tutor/api.ts')
  for (const [i,entry] of cases.entries()) {
    if (entry.held && !all) continue
    const f = fixture()
    for (const run of ['reference','mock','contradiction','outage']) {
      let calls = 0
      const provider = { async generate(messages) {
        calls++
        if (run === 'outage') throw Error('fixture offline')
        return {value: JSON.stringify(simulatedDraft(JSON.parse(messages[1].content),run === 'contradiction'))}
      } }
      const start = performance.now()
      const answer = await f.ask(tutorApi, entry.body, {env:run==='reference'?{AI_TUTOR_MODE:'reference'}:env,provider})
      const ms = performance.now()-start
      const gradeResult = grade(entry,answer)
      if (calls > 1 || (calls && (run==='reference'||entry.kind!=='reference'))) gradeResult.errors.push('calls')
      if (run !== 'mock' && (answer.kind === 'generated' || answer.message.includes('always false'))) gradeResult.errors.push('leak')
      if (calls && (run === 'contradiction'||run === 'outage') && answer.kind !== 'reference') gradeResult.errors.push('fallback')
      rows.push({i,run,calls,ms, ...gradeResult})
    }
  }
} finally { await vite.close() }

const summary = {}
for (const [run,results] of Object.entries(Object.groupBy(rows,r=>r.run))) {
  const count = fn => results.filter(fn).length
  const times = results.map(r => r.ms).sort((a,b)=>a-b)
  summary[run] = {cases:results.length, pass:count(r=>!r.errors.length), calls:count(r=>r.calls),
    generated:count(r=>r.origin==='composition'), references:count(r=>r.kind==='reference'),
    generatedPass:count(r=>r.origin==='composition'&&!r.errors.length),
    heldPass:count(r=>cases[r.i].held&&!r.errors.length), p50ms:times[Math.floor(times.length*.5)], p95ms:times[Math.floor(times.length*.95)]}
}
console.log(summary)
if (process.env.PHASE11_RESULTS) await writeFile(process.env.PHASE11_RESULTS,JSON.stringify({summary,cases:cases.filter(c=>all||!c.held),rows},null,2))
for (const r of rows.filter(r => r.errors.length)) console.error(r.run,r.i,r.errors,r.kind,r.ids[0],r.message.slice(0,120))
if (rows.some(r => r.errors.length)) process.exitCode = 1
