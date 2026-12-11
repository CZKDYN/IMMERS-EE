import packedPaths from 'virtual:packed-models'

type TransferOptions = { total: number; progress: (percent: number) => void }

async function readModelBody(body: ReadableStream<Uint8Array>, options?: TransferOptions) {
  if (!options) return new Response(body).arrayBuffer()
  const { total, progress } = options
  const reader = body.getReader()
  const bytes = new Uint8Array(total)
  let loaded = 0
  let lastPercent = -1
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      bytes.set(value, loaded)
      loaded += value.length
      const percent = Math.min(99, Math.round(100 * loaded / total))
      if (percent !== lastPercent) progress(percent)
      lastPercent = percent
    }
  } catch (error) {
    await reader.cancel().catch(() => {})
    throw error
  } finally {
    reader.releaseLock()
  }
  if (loaded !== total) throw new Error('Incomplete 3D model')
  return bytes.buffer
}

export async function fetchModel(url: string, signal: AbortSignal, options?: TransferOptions): Promise<ArrayBuffer> {
  const target = new URL(url, document.baseURI)
  const base = new URL(import.meta.env.BASE_URL, document.baseURI)
  const packed = target.origin === base.origin && target.pathname.startsWith(base.pathname)
    ? packedPaths[target.pathname.slice(base.pathname.length)]
    : undefined
  if (packed && typeof DecompressionStream === 'function') {
    try {
      const response = await fetch(new URL(packed, base), { signal })
      if (!response.ok || !response.body) throw new Error('Packed model unavailable')
      return await readModelBody(response.body.pipeThrough(new DecompressionStream('gzip')), options)
    } catch {
      signal.throwIfAborted()
      options?.progress(0)
    }
  }
  const response = await fetch(target, { signal })
  if (!response.ok) throw new Error(`3D model returned HTTP ${response.status}`)
  return response.body ? readModelBody(response.body, options) : response.arrayBuffer()
}
