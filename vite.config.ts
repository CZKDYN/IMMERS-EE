import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function packedModels(): Plugin {
  const moduleId = '\0virtual:packed-models'
  let build = false
  return {
    name: 'immersee-packed-models',
    configResolved(config) {
      build = config.command === 'build'
    },
    resolveId(id) {
      if (id === 'virtual:packed-models') return moduleId
    },
    load(id) {
      if (id !== moduleId) return
      const urls: Record<string, string> = {}
      if (!build) return 'export default {}'
      for (const file of readdirSync(new URL('./public', import.meta.url), { recursive: true }).sort()) {
        if (!file.endsWith('.glb')) continue
        const path = file.replaceAll('\\', '/')
        const source = readFileSync(new URL('./public/' + path, import.meta.url))
        const packed = gzipSync(source, { level: 9 })
        if (packed.length >= source.length) continue
        const hash = createHash('sha256').update(packed).digest('hex').slice(0, 16)
        const slash = path.lastIndexOf('/')
        const fileName = path.slice(0, slash + 1) + 'packed/' + hash + '/' + path.slice(slash + 1)
        this.emitFile({ type: 'asset', fileName, source: packed })
        urls[path] = fileName
      }
      return 'export default ' + JSON.stringify(urls)
    },
  }
}

export default defineConfig({
  plugins: [react(), packedModels()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
})
