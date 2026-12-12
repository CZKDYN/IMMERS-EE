import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { runLibrary } from '../../scripts/ai-library.mjs'

const base = await mkdtemp(join(process.env.IMMERSEE_AI_FIXTURES || tmpdir(), 'immersee-library-'))
const privateRoot = join(base, 'private')
if (!process.env.IMMERSEE_AI_FIXTURES) after(() => rm(base, { recursive: true, force: true }))
const demo = { id: 'original-learning-example', title: 'Original Conceptual Transformer Notes', author: 'ImmersEE QA fixture',
  version: 'v1', authorization: 'original', permissionNote: 'Original synthetic educational fixture for local QA.', categories: ['machines'],
  edition: 'Test edition', chapter: 'Transformer concepts', year: 2026 }
const file = (name, data) => writeFile(join(base, name), data).then(() => join(base, name))
const meta = data => file('metadata-' + data.version + '.json', JSON.stringify(data))

function pdf(lines) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [' + lines.map((_, i) => (4 + i * 2) + ' 0 R').join(' ') + '] /Count ' + lines.length + ' >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  for (const [i, words] of lines.entries()) {
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ' + (5 + i * 2) + ' 0 R >>')
    const contents = 'BT /F1 12 Tf 48 700 Td (' + words + ') Tj ET'
    objects.push('<< /Length ' + contents.length + ' >>\nstream\n' + contents + '\nendstream')
  }
  let result = '%PDF-1.4\n'
  const offsets = []
  for (const [i, body] of objects.entries()) {
    offsets.push(result.length)
    result += (i + 1) + ' 0 obj\n' + body + '\nendobj\n'
  }
  const xref = result.length
  return result + 'xref\n0 ' + (offsets.length + 1) + '\n0000000000 65535 f \n' +
    offsets.map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' + (offsets.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n'
}

test('private Markdown authorization, duplicate detection, versioning, text search and retirement', async () => {
  const v1 = await file('original.md', '# Magnetic flux\n\nIn this idealized transformer study the core guides alternating magnetic flux.')
  const v2 = await file('update.txt', 'In this idealized replacement passage the magnetic core provides a flux path.')
  const m1 = await meta(demo)
  const m2 = await meta({ ...demo, version: 'v2' })
  const ingest = await runLibrary(privateRoot, 'ingest', [v1, m1])
  assert.equal(ingest.status, 'pending-review')
  await assert.rejects(runLibrary(privateRoot, 'ingest', [v1, m2]), /duplicate/iu)
  await assert.rejects(runLibrary(privateRoot, 'approve', [demo.id, 'v1']), /confirmation/iu)
  const review = await runLibrary(privateRoot, 'review', [demo.id, 'v1'])
  assert.match(review.pages[0].text, /magnetic flux/u)
  assert.equal((await runLibrary(privateRoot, 'rebuild', [])).indexedSources, 0)
  assert.equal((await runLibrary(privateRoot, 'approve', [demo.id, 'v1', '--verified-rights-and-content'])).status, 'approved')
  assert.equal((await runLibrary(privateRoot, 'rebuild', [])).indexedSources, 1)
  assert.ok((await runLibrary(privateRoot, 'search', ['magnetic flux'])).length)
  await runLibrary(privateRoot, 'ingest', [v2, m2])
  await runLibrary(privateRoot, 'approve', [demo.id, 'v2', '--verified-rights-and-content'])
  await runLibrary(privateRoot, 'rebuild', [])
  assert.equal((await runLibrary(privateRoot, 'search', ['flux path']))[0].version, 'v2')
  await runLibrary(privateRoot, 'retire', [demo.id, 'v2'])
  assert.deepEqual(await runLibrary(privateRoot, 'search', ['flux path']), [])
  await runLibrary(privateRoot, 'rebuild', [])
  assert.equal((await runLibrary(privateRoot, 'search', ['magnetic flux']))[0].version, 'v1')
})

let hasPoppler = true
try { execFileSync('pdfinfo', ['-v'], { stdio: 'ignore' }); execFileSync('pdftotext', ['-v'], { stdio: 'ignore' }) } catch { hasPoppler = false }
test('PDF page boundaries, printed page metadata, review flags and textless-page detection', { skip: !hasPoppler }, async () => {
  const original = await file('reference.pdf', pdf(['Educational transformer models illustrate magnetic flux through the core.',
    'This page explains the ideal transformer ratio using an original classroom example.']))
  const scanned = await file('textless-page.pdf', pdf(['This original example has one readable page describing a conceptual electric machine.', '']))
  const rich = { ...demo, id: 'original-pdf-example', version: 'v3', printedPages: { '0': 'xi', '1': '1' } }
  const outcome = await runLibrary(privateRoot, 'ingest', [original, await meta(rich)])
  assert.equal(outcome.pageCount, 2)
  assert.equal(outcome.status, 'pending-review')
  const review = await runLibrary(privateRoot, 'review', [rich.id, rich.version])
  assert.deepEqual(review.pages.map(page => [page.pdfPageIndex, page.printedPage]), [[0, 'xi'], [1, '1']])
  assert.match(review.review[0], /equations, tables, diagrams/u)
  const sparse = { ...demo, id: 'original-sparse-example', version: 'v4' }
  const pending = await runLibrary(privateRoot, 'ingest', [scanned, await meta(sparse)])
  assert.equal(pending.status, 'ocr-required')
  assert.deepEqual(pending.ocrPages, [1])
  await assert.rejects(runLibrary(privateRoot, 'approve', [sparse.id, sparse.version, '--verified-rights-and-content']), /invalid document status/u)
  assert.ok((await runLibrary(privateRoot, 'list', [])).some(item => item.id === rich.id))
})

test('local library validates file extension, size, PDF signature, path, metadata and authorization', async () => {
  const metadata = { ...demo, id: 'invalid-fixture', version: 'fail' }
  const valid = await meta(metadata)
  await assert.rejects(runLibrary(privateRoot, 'ingest', [await file('bad.exe', 'throwaway fixture'), valid]), /PDF, UTF-8/u)
  await assert.rejects(runLibrary(privateRoot, 'ingest', [await file('oversized.txt', Buffer.alloc(10 * 1024 * 1024 + 1)), valid]), /10 MiB/u)
  await assert.rejects(runLibrary(privateRoot, 'ingest', [await file('wrong.pdf', 'text fixture'), valid]), /Could not extract/u)
  assert.equal(JSON.parse(await readFile(join(privateRoot, metadata.id, metadata.version, 'record.json'), 'utf8')).status, 'failed')
  const txt = await file('bad.txt', 'This ordinary reference passage contains test text.')
  await assert.rejects(runLibrary(privateRoot, 'ingest', [txt, await meta({ ...metadata, id: '../outside', version: 'path' })]), /metadata/u)
  await assert.rejects(runLibrary(privateRoot, 'ingest', [txt, await meta({ ...metadata, authorization: 'undetermined', version: 'rights' })]), /authorization/u)
  await assert.rejects(runLibrary(privateRoot, 'ingest', [txt, await meta({ ...metadata, categories: ['circuits'], version: 'archived' })]), /metadata/u)
  await assert.rejects(runLibrary(privateRoot, 'review', ['../not-allowed', 'v1']), /Invalid source ID/u)
})

test('private reference sections retain provenance and editorial changes invalidate review', async () => {
  const root = join(base, 'sections')
  const body = 'The laboratory model compares the two normalized input signals.'
  const source = await file('sections.md', '# Chapter 2 Signals\n## 2.1 Readings\n' + body + '\n\n' + body)
  const fields = { ...demo, id: 'test-sections', version: 'v7', publisher: 'Fixture', license: 'Original' }
  await runLibrary(root, 'ingest', [source, await meta(fields)])
  await runLibrary(root, 'approve', [fields.id, fields.version, '--verified-rights-and-content'])
  assert.equal((await runLibrary(root, 'rebuild', [])).passages, 1)
  const [entry] = JSON.parse(await readFile(join(root, 'local-index.json'), 'utf8'))
  assert.equal(entry.source.publisher, 'Fixture')
  assert.equal(entry.source.license, 'Original')
  assert.equal(entry.passages[0].chapter, 'Chapter 2 Signals')
  assert.equal(entry.passages[0].section, '2.1 Readings')
  assert.equal(entry.passages[0].id, 'test-sections:v7:0')
  await writeFile(join(root, fields.id, fields.version, 'extracted.json'), '[]')
  await assert.rejects(runLibrary(root, 'rebuild', []), /Extraction changed/u)
})
