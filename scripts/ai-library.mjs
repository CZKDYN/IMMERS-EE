import { createHash, randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, readdir, realpath, stat, rename, writeFile } from 'node:fs/promises'
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { TextDecoder } from 'node:util'
import { pathToFileURL } from 'node:url'

const types = new Set(['.pdf', '.txt', '.md'])
const categories = new Set(['machines', 'power', 'protection', 'instrumentation', 'renewables'])
const rights = new Set(['original', 'public-domain', 'licensed', 'explicit-permission'])
const safeId = /^[a-z0-9][a-z0-9-]{0,63}$/u
const maxFileBytes = 10 * 1024 * 1024
const maxPages = 200
const maxExtractedBytes = 5 * 1024 * 1024
const decoder = new TextDecoder('utf-8', { fatal: true })
const clean = value => value.normalize('NFC').replace(/[^\S\n]+/gu, ' ').replace(/\0/gu, '').trim()

function metadata(input) {
  const required = ['id', 'title', 'author', 'version', 'authorization', 'permissionNote']
  const allowed = [...required, 'categories', 'publisher', 'license', 'edition', 'year', 'chapter', 'section', 'url', 'printedPages']
  if (!input || typeof input !== 'object' || Object.keys(input).some(key => !allowed.includes(key)) ||
      required.some(key => typeof input[key] !== 'string' || !input[key].trim() || input[key].length > 500) ||
      !safeId.test(input.id) || !safeId.test(input.version) || !rights.has(input.authorization) ||
      !Array.isArray(input.categories) || !input.categories.length || input.categories.length > 5 ||
      input.categories.some(category => !categories.has(category))) throw new Error('Invalid source metadata or missing authorization.')
  for (const key of ['publisher', 'license', 'edition', 'chapter', 'section']) {
    if (input[key] !== undefined && (typeof input[key] !== 'string' || input[key].length > 250)) throw new Error('Invalid ' + key)
  }
  if (input.year !== undefined && (!Number.isInteger(input.year) || input.year < 1 || input.year > 2100)) throw new Error('Invalid year.')
  if (input.url !== undefined) {
    const url = new URL(input.url)
    if (url.protocol !== 'https:' || url.username || url.password || input.url.length > 1000) throw new Error('Use an HTTPS source URL.')
  }
  if (input.printedPages !== undefined && (!input.printedPages || Array.isArray(input.printedPages) ||
      typeof input.printedPages !== 'object' || Object.entries(input.printedPages).some(([key, value]) =>
        !/^(?:0|[1-9]\d{0,2})$/u.test(key) || +key >= maxPages ||
        !['number', 'string'].includes(typeof value) || !/^[\dA-Za-z–-]{1,20}$/u.test(String(value))))) {
    throw new Error('Use verified zero-based PDF indexes mapped to printed labels.')
  }
  return input
}

function pdfTool(program, args) {
  return execFileSync(program, args, { windowsHide: true, timeout: 30_000, maxBuffer: maxExtractedBytes,
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

function extract(data, type, original, printedPages) {
  if (type !== '.pdf') {
    if (data.includes(0) || printedPages) throw new Error('Text must be UTF-8 and cannot carry PDF page mapping.')
    const text = clean(decoder.decode(data))
    if (text.length < 15) throw new Error('Text is empty or too short for review.')
    return [{ text }]
  }
  if (!data.subarray(0, 5).equals(Buffer.from('%PDF-'))) throw new Error('The file is missing a valid PDF header.')
  const info = pdfTool('pdfinfo', [original])
  const count = Number(info.match(/^Pages:\s+(\d+)/mu)?.[1])
  if (!Number.isInteger(count) || count < 1 || count > maxPages || /^Encrypted:\s+yes/mu.test(info)) {
    throw new Error('Use an unencrypted PDF of at most ' + maxPages + ' pages.')
  }
  if (Object.keys(printedPages ?? {}).some(index => +index >= count)) throw new Error('Printed page mapping exceeds PDF length.')
  const pieces = pdfTool('pdftotext', ['-enc', 'UTF-8', '-layout', original, '-']).split('\f')
  if (pieces.at(-1)?.trim() === '') pieces.pop()
  if (pieces.length !== count) throw new Error('PDF extraction did not preserve all page boundaries.')
  return pieces.map((part, pdfPageIndex) => ({ pdfPageIndex,
    ...(printedPages?.[pdfPageIndex] !== undefined ? { printedPage: String(printedPages[pdfPageIndex]) } : {}),
    text: clean(part), needsOcr: (part.match(/[\p{L}\p{N}]/gu) ?? []).length < 30 }))
}

function chunks(pages, id, version) {
  const result = []
  for (const page of pages) {
    if (page.needsOcr) continue
    let section = ''
    for (const block of page.text.split(/\n\s*\n/u)) {
      if (block.trim().startsWith('#')) section = block.trim().split('\n')[0].replace(/^#+\s*/u, '')
      const words = block.trim().split(/\s+/u).flatMap(word => word.match(/[\s\S]{1,400}/gu) ?? [])
      let text = ''
      function save() {
        if (!text) return
        const { pdfPageIndex, printedPage } = page
        result.push({ id: id + ':' + version + ':' + result.length, section, pdfPageIndex, printedPage, text })
        text = ''
      }
      for (const word of words) {
        if (text.length + word.length > 850) save()
        text += (text ? ' ' : '') + word
      }
      save()
    }
  }
  return result
}

// Keep the legacy chunk boundaries for previously approved private editions.
function indexPassages(pages, source) {
  if (!source.chunkVersion) return chunks(pages, source.id, source.version)
  let chapter = source.chapter
  let section = source.section
  const seen = new Set()
  const passages = []
  const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' })
  for (const page of pages) {
    if (page.needsOcr) continue
    let pending = ''
    const flush = () => {
      const text = pending.trim()
      pending = ''
      if (!text || seen.has(text)) return
      seen.add(text)
      passages.push({ id: [source.id, source.version, passages.length].join(':'),
        chapter, section, pdfPageIndex: page.pdfPageIndex, printedPage: page.printedPage, text })
    }
    for (const block of page.text.split(/\n\s*\n|\n(?=#+ |(?:chapter|section) \d|\d+\.\d+ )/iu)) {
      const lines = block.trim().split('\n')
      const heading = /^(?:#{1,6}\s+|(?:chapter|section)\s+\d+\b|\d+\.\d+(?:\.\d+)*\s+)/iu
      if (heading.test(lines[0]) && lines[0].length < 190) {
        const title = lines.shift().replace(/^#+\s*/u, '')
        if (/^chapter\s+\d+/iu.test(title)) { chapter = title; section = undefined }
        else section = title
      }
      for (const { segment } of segmenter.segment(lines.join(' '))) {
        const sentence = segment.trim()
        if (!sentence) continue
        if (pending.length + sentence.length + 1 > 850) flush()
        for (const word of sentence.split(/\s+/u)) {
          for (const piece of word.match(/.{1,400}/gu) ?? []) {
            if (pending.length + piece.length + 1 > 850) flush()
            pending += (pending ? ' ' : '') + piece
          }
        }
      }
      flush()
    }
  }
  return passages
}

const hashPages = pages => createHash('sha256').update(JSON.stringify(pages)).digest('hex')
async function checkedPages(file, item) {
  const directory = resolve(file, '..')
  const path = await realpath(join(directory, 'extracted.json'))
  if (!within(directory, path)) throw new Error('Unexpected extraction location.')
  const pages = JSON.parse(await readFile(path, 'utf8'))
  if (item.chunkVersion && item.extractionHash !== hashPages(pages)) throw new Error('Extraction changed. Review a new version.')
  return pages
}

function within(parent, child) {
  const path = relative(parent, child)
  return path && path !== '..' && !path.startsWith('..' + sep) && !isAbsolute(path)
}

async function save(file, value) {
  const temporary = file + '.' + randomUUID() + '.tmp'
  await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', mode: 0o600 })
  await rename(temporary, file)
}

async function record(root, id, version) {
  if (![id, version].every(value => safeId.test(value ?? ''))) throw new Error('Invalid source ID or version.')
  const file = await realpath(join(root, id, version, 'record.json'))
  if (!within(root, file)) throw new Error('Library record is outside its storage directory.')
  return { file, item: JSON.parse(await readFile(file, 'utf8')) }
}

async function list(root) {
  const items = []
  for (const folder of await readdir(root, { withFileTypes: true })) {
    if (!folder.isDirectory() || !safeId.test(folder.name)) continue
    for (const version of await readdir(join(root, folder.name), { withFileTypes: true })) {
      if (version.isDirectory() && safeId.test(version.name)) items.push((await record(root, folder.name, version.name)).item)
    }
  }
  return items
}

export async function runLibrary(directory, command, args) {
  await mkdir(directory, { recursive: true, mode: 0o700 })
  const root = await realpath(directory)
  const repository = await realpath(new URL('../', import.meta.url))
  if (root === repository || within(repository, root)) throw new Error('Private reference storage must be outside the repository.')
  if (command === 'ingest') {
    const [input, fields] = args
    const meta = metadata(JSON.parse(await readFile(fields, 'utf8')))
    const original = await realpath(input)
    const type = extname(original).toLowerCase()
    const info = await stat(original)
    if (!types.has(type) || !info.isFile() || info.size < 1 || info.size > maxFileBytes) throw new Error('Expected a PDF, UTF-8 text or Markdown file of up to 10 MiB.')
    const data = await readFile(original)
    if (data.length > maxFileBytes) throw new Error('File exceeded the size limit.')
    const digest = createHash('sha256').update(data).digest('hex')
    if ((await list(root)).some(item => item.digest === digest && item.status !== 'failed')) throw new Error('Duplicate file content already exists.')
    await mkdir(join(root, meta.id), { mode: 0o700 }).catch(error => { if (error.code !== 'EEXIST') throw error })
    const parent = await realpath(join(root, meta.id))
    if (!within(root, parent)) throw new Error('Source directory is outside private storage.')
    const destination = join(parent, meta.version)
    await mkdir(destination, { mode: 0o700 })
    const file = join(destination, 'record.json')
    const result = { ...meta, type, digest, status: 'processing', createdAt: new Date().toISOString() }
    await save(file, result)
    try {
      const copy = join(destination, 'original' + type)
      await writeFile(copy, data, { mode: 0o600, flag: 'wx' })
      const pages = extract(data, type, copy, meta.printedPages)
      result.pageCount = type === '.pdf' ? pages.length : undefined
      result.ocrPages = pages.filter(page => page.needsOcr).map(page => page.pdfPageIndex)
      result.review = ['Check equations, tables, diagrams, page numbering and educational suitability against the original.']
      result.status = result.ocrPages.length ? 'ocr-required' : 'pending-review'
      result.chunkVersion = 2
      result.extractionHash = hashPages(pages)
      result.chunks = indexPassages(pages, result).length
      if (!result.chunks && !result.ocrPages.length) throw new Error('No passages')
      await save(join(destination, 'extracted.json'), pages)
      await save(file, result)
    } catch (error) {
      result.status = 'failed'
      result.error = error.code === 'ENOENT' ? 'Poppler executable unavailable.' : 'Could not extract a valid document. Check the format, page limits and encryption.'
      await save(file, result)
      throw new Error(result.error)
    }
    return result
  }
  if (command === 'list') return list(root)
  if (command === 'rebuild') {
    const active = (await list(root)).filter(item => item.status === 'approved').sort((a, b) => b.approvedAt.localeCompare(a.approvedAt))
    const index = []
    for (const item of new Map(active.toReversed().map(item => [item.id, item])).values()) {
      const { file } = await record(root, item.id, item.version)
      const pages = await checkedPages(file, item)
      const passages = indexPassages(pages, item)
      if (!passages.length || passages.length !== item.chunks) throw new Error('Review changed passage boundaries.')
      index.push({ source: item, passages })
    }
    await save(join(root, 'local-index.json'), index)
    return { indexedSources: index.length, passages: index.reduce((total, item) => total + item.passages.length, 0) }
  }
  if (command === 'search') {
    const query = args.join(' ').trim().toLowerCase()
    if (query.length < 3 || query.length > 300) throw new Error('Enter a search of 3–300 characters.')
    const index = JSON.parse(await readFile(join(root, 'local-index.json'), 'utf8'))
    const approved = new Set((await list(root)).filter(item => item.status === 'approved').map(item => item.id + ':' + item.version))
    return index.filter(item => approved.has(item.source.id + ':' + item.source.version))
      .flatMap(item => item.passages.filter(passage => passage.text.toLowerCase().includes(query))
        .map(passage => ({ title: item.source.title, version: item.source.version, ...passage }))).slice(0, 8)
  }
  const [id, version, confirmed] = args
  const { file, item } = await record(root, id, version)
  if (command === 'review') return { ...item, pages: await checkedPages(file, item) }
  if (command === 'approve' && item.status === 'pending-review' && confirmed === '--verified-rights-and-content') {
    await checkedPages(file, item)
    item.status = 'approved'
    item.approvedAt = new Date().toISOString()
  } else if (command === 'retire' && item.status !== 'processing') {
    item.status = 'retired'
  } else throw new Error('Unsupported command, missing review confirmation or invalid document status.')
  await save(file, item)
  return item
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [, , root, command, ...args] = process.argv
  try {
    if (!root || !command) throw new Error('Usage: node scripts/ai-library.mjs <private-directory> <ingest|list|review|approve|retire|rebuild|search> [args]')
    console.log(JSON.stringify(await runLibrary(root, command, args), null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}

