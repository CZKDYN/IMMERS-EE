import worker, { TutorQuota } from '../../worker/index.ts'
import type { Env } from '../../worker/tutor/api.ts'

export { TutorQuota }

type TestEnv = Env & {
  AI_TUTOR_TEST_OFFLINE?: string; AI_TUTOR_TEST_FREE_VERIFIED?: string; AI_TUTOR_TEST_GROUNDING?: string
}

// Local QA entrypoint. Wrangler's deployment configuration does not reference it.
export default {
  async fetch(request: Request, env: TestEnv, context: { waitUntil: (promise: Promise<unknown>) => void }) {
    const host = new URL(request.url).hostname
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(host) || env.AI_TUTOR_MODE !== 'beta') {
      return new Response('Restricted beta QA runs on loopback only.', { status: 403 })
    }
    const cap = env.AI_TUTOR_TEST_GROUNDING === 'yes' ? '11' : '10'
    if (env.AI_TUTOR_TEST_OFFLINE !== 'yes' &&
      (env.AI_TUTOR_TEST_FREE_VERIFIED !== 'yes' || env.AI_TUTOR_DAILY !== cap || env.AI_TUTOR_MONTHLY !== cap)) {
      return new Response('Confirm Workers Free and the bounded beta caps before running live QA.', { status: 403 })
    }
    const binding = env.AI_TUTOR_TEST_OFFLINE === 'yes'
      ? { async run(): Promise<never> { throw new Error('Simulated provider outage in offline beta QA.') } }
      : env.AI
    if (!binding) return worker.fetch(request, env, context)
    let providerMilliseconds: number | undefined
    const response = await worker.fetch(request, {
      ...env,
      AI: {
        async run(model, args, options) {
          const started = performance.now()
          try { return await binding.run(model, args, options) }
          finally { providerMilliseconds = performance.now() - started }
        },
      },
    }, context)
    if (providerMilliseconds === undefined) return response
    const headers = new Headers(response.headers)
    headers.set('Server-Timing', 'workers-ai;dur=' + providerMilliseconds.toFixed(2))
    return new Response(response.body, { status: response.status, headers })
  },
}
