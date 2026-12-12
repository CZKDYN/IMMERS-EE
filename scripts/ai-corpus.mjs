import assert from 'node:assert/strict'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, watch: null, ws: false } })
try {
  const { availableCurriculum, courses } = await vite.ssrLoadModule('/src/courses/registry.ts')
  const { activeCategories } = await vite.ssrLoadModule('/src/catalog.ts')
  const { laboratories } = await vite.ssrLoadModule('/src/labs/catalog.ts')
  const { glossary } = await vite.ssrLoadModule('/src/education/glossaryCatalog.ts')
  const { formulaCatalog } = await vite.ssrLoadModule('/src/education/formulaCatalog.ts')
  const { formulaForLesson } = await vite.ssrLoadModule('/src/education/formulaLinks.ts')
  const { referencesByLesson } = await vite.ssrLoadModule('/src/education/sources.ts')
  const inventory = await readFile('CURRICULUM_INVENTORY.md', 'utf8')
  const categories = Object.fromEntries(activeCategories.map(({ id, title }) => [id, title]))
  const documents = {}
  const passages = []
  const contexts = {}
  const labControls = {}
  const publishControl = (control, index) => ({ index, label: control.label, unit: control.unit,
    min: control.min, max: control.max, step: control.step, choices: control.choices })
  const calculatorLessons = new Set([
    'induction-motor', 'single-phase-induction-motor', 'synchronous-motor', 'electrical-generator',
    'single-phase-transformer', 'three-phase-transformer', 'distribution-transformers', 'electrical-transmission',
    'oscilloscope', 'wattmeter', 'electrical-power-measurement',
  ])
  function source(id, title, url, fields = {}) {
    documents[id] = { id, title, author: 'ImmersEE', url, authorization: 'Original ImmersEE content',
      version: 'phase-06', status: 'indexed', review: 'Pending independent instructor review', ...fields }
  }
  function add(sourceId, id, kind, section, text, lessons, extra = {}) {
    const body = text?.normalize('NFC').replace(/\s+/gu, ' ').trim()
    if (!body) return
    let offset = 0
    let part = 0
    while (offset < body.length) {
      const edge = offset + 900
      const split = body.length > edge ? body.lastIndexOf(' ', edge) : body.length
      const end = split > offset ? split : Math.min(body.length, edge)
      passages.push({ id: part ? id + '-' + part : id, sourceId, kind, section,
        text: body.slice(offset, end).trim(), lessons, ...extra })
      offset = end
      while (body[offset] === ' ') offset++
      part++
    }
  }
  for (const lesson of availableCurriculum) {
    const { id, title, category, path, level } = lesson
    const course = courses.find(item => item.id === id)
    assert.ok(course || id === 'induction-motor', id)
    const sourceId = 'lesson:' + id
    source(sourceId, title, path)
    contexts[id] = { id, title, category, path, level, componentIds: [], controls: [], labs: [],
      ...(formulaForLesson[id] ? { formula: formulaForLesson[id] } : {}), calculator: calculatorLessons.has(id) }
    const sections = course ? {
      'Operating principle': course.concept, 'Learning objectives': course.objectives.join(' '),
      'Worked example': course.example, 'Conceptual investigation': course.investigation,
    } : {
      'Operating principle': 'A balanced three-phase supply produces a rotating magnetic field in the stator. Relative motion induces currents in the squirrel-cage rotor. Their interaction with the magnetic field produces torque. Positive slip means the field rotates faster than the rotor.',
      'Learning objectives': 'Identify the stator, rotor, shaft, housing and fan. Explain electromagnetic induction, synchronous speed and slip in a three-phase induction motor.',
      'Conceptual investigation': 'The Blender cutaway exposes the stator and rotor. Viewer motion is slowed for observation and does not report measured motor speed.',
    }
    for (const [i, [section, copy]] of Object.entries(sections).entries()) add(sourceId, sourceId + ':' + i, 'lesson', section, copy, [id], { category })
    for (const [index, control] of (course?.activity.controls ?? []).entries()) {
      contexts[id].controls.push(publishControl(control, index))
      if (control.choices?.length) add(sourceId, sourceId + ':control-' + index, 'simulation', control.label,
        'The conceptual ' + title + ' activity compares ' + control.choices.join(', ') + '.', [id], { category })
    }
    const line = inventory.split('\n').find(row => row.includes('`' + path + '`') && row.startsWith('|'))
    if (level === '3D lesson') {
      const folders = [...new Set([...line.matchAll(/public\/models\/([^/]+)\/[^ )]+\.glb/g)].map(match => match[1]))]
      assert.ok(folders.length, id)
      for (const folder of folders) {
        const dir = resolve('public/models', folder)
        const filename = (await readdir(dir)).find(name => name.endsWith('-components.json'))
        assert.ok(filename, folder)
        const manifest = JSON.parse(await readFile(resolve(dir, filename), 'utf8'))
        const assetId = 'asset:' + folder
        source(assetId, manifest.title || title + ' model', path)
        for (const item of manifest.components) {
          const component = item.componentId || item.id
          const label = item.educationalLabel || item.label || item.title
          assert.ok(component && label && item.description, folder + ' component schema')
          contexts[id].componentIds.push(component)
          add(assetId, assetId + ':' + component, 'component', label, item.description, [id], { category, component, ...(item.variantOf ? { variantOf: item.variantOf } : {}) })
        }
      }
      contexts[id].componentIds = [...new Set(contexts[id].componentIds)]
    }
    for (const reference of referencesByLesson[id] ?? []) {
      const existing = Object.values(documents).find(item => item.url === reference.url && item.status === 'metadata-only')
      const referenceId = existing?.id ?? 'external:' + id + ':' + Object.keys(documents).length
      if (!existing) source(referenceId, reference.title, reference.url, {
        author: reference.organization, year: reference.year, section: reference.section,
        authorization: 'External bibliographic metadata only', version: 'linked edition',
        status: 'metadata-only', review: 'External publisher. ImmersEE mapping pending instructor review.',
      })
      contexts[id].references ??= []
      contexts[id].references.push(referenceId)
    }
  }
  for (const lab of laboratories) {
    assert.ok(contexts[lab.lesson], lab.id)
    const id = 'lab:' + lab.id
    const resource = { title: lab.title, url: '/laboratory/' + lab.id, kind: 'Virtual laboratory' }
    source(id, lab.title, resource.url)
    contexts[lab.lesson].labs.push(resource)
    if (!lab.activity) contexts[lab.lesson].reading = lab.id
    labControls[lab.id] = (lab.activity?.controls ?? courses.find(course => course.id === lab.lesson)?.activity.controls ?? []).map(publishControl)
    add(id, id + ':theory', 'lab', 'Theory', lab.theory, [lab.lesson], { category: lab.category })
    add(id, id + ':objective', 'lab', 'Objective', lab.objective, [lab.lesson], { category: lab.category })
  }
  const benches = JSON.parse(await readFile('src/simulationBench/inventory.json', 'utf8'))
  for (const bench of benches) {
    const context = contexts[bench.id]
    assert.equal(context?.level, 'VIS lesson', bench.id)
    const sourceId = 'asset:bench-' + bench.id
    source(sourceId, bench.title + ' equipment bench', context.path + '#equipment-bench', { version: 'phase-7.4' })
    for (const slot of bench.slots) {
      context.componentIds.push(slot.id)
      add(sourceId, sourceId + ':' + slot.id, 'component', slot.title, slot.description, [bench.id], { category: context.category, component: slot.id })
    }
  }
  for (const entry of glossary) {
    const id = 'term:' + entry.id
    const lessons = entry.lessons.filter(lesson => contexts[lesson])
    if (!lessons.length) continue
    source(id, entry.term, '/glossary?q=' + encodeURIComponent(entry.term))
    add(id, id, 'glossary', entry.term, entry.definition, lessons, { category: entry.category, aliases: entry.aliases })
  }
  for (const [key, formula] of Object.entries(formulaCatalog)) {
    const id = 'formula:' + key
    const lessons = Object.keys(contexts).filter(lesson => contexts[lesson].formula === key)
    assert.ok(lessons.length, key)
    source(id, formula.title, contexts[lessons[0]].path + '#formula-explorer')
    add(id, id, 'formula', formula.title, [formula.equation, formula.relationship, formula.assumptions].join(' '), lessons)
  }
  assert.equal(new Set(passages.map(item => item.id)).size, passages.length, 'Passage IDs must be unique')
  const json = JSON.stringify({ version: 1, categories, documents, contexts, labControls, passages })
  const target = 'worker/tutor/corpus.json'
  if (process.argv.includes('--check')) {
    assert.equal((await readFile(target, 'utf8')).trim(), json, 'Run npm run ai:corpus to rebuild the index.')
  } else {
    await mkdir(resolve(target, '..'), { recursive: true })
    await writeFile(target, json + '\n')
  }
  console.log(JSON.stringify({ lessons: Object.keys(contexts).length, categories: Object.keys(categories).length,
    documents: Object.keys(documents).length, passages: passages.length, bytes: Buffer.byteLength(json),
    byType: Object.fromEntries([...new Set(passages.map(item => item.kind))].map(kind =>
      [kind, passages.filter(item => item.kind === kind).length])) }, null, 2))
} finally {
  await vite.close()
}
