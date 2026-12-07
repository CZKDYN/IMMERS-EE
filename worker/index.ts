import { tutorApi, type Env } from './tutor/api.ts'
export { TutorQuota } from './tutor/quota.ts'

export default {
  fetch(request: Request, env: Env, context: { waitUntil: (promise: Promise<unknown>) => void }) {
    if (new URL(request.url).pathname.startsWith('/api/ai/')) return tutorApi(request, env, context)
    return env.ASSETS?.fetch(request) ?? new Response('Not found', { status: 404 })
  },
}
