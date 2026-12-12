import { randomBytes, randomUUID } from 'node:crypto'
const secret = () => randomBytes(32).toString('hex')
export function fixture() {
  const calls = []
  const usage = []
  const env = {
    AI_TUTOR_MODE: 'experimental', AI_TUTOR_IDENTITY_KEY: secret(), AI_TUTOR_ADMIN_TOKEN: secret(),
    AI_TUTOR_BETA_TOKEN: secret(), AI: { run() { throw Error('Unexpected external inference') } },
    AI_TUTOR_QUOTA: { idFromName: value => value, get: () => ({
      async fetch(request) {
        usage.push(await request.json())
        return Response.json({ allowed: true })
      },
    }) },
  }
  const provider = {
    async generate(messages, tokens, signal) {
      calls.push({ messages, tokens, signal })
      const { slots } = JSON.parse(messages[1].content)
      return { value: { claims: slots.map(({ source, phrases }) => ({
        source, text: phrases.map(group => group.at(-1)).join(''),
      })) } }
    },
  }
  const origin = 'http://127.0.0.1:8950'
  async function ask(api, body, options = {}) {
    const response = await api(new Request(origin + '/api/ai/ask', {
      method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json',
        'X-ImmersEE-Beta': options.code ?? env.AI_TUTOR_BETA_TOKEN },
      body: JSON.stringify({ session: randomUUID(), consent: true, language: 'en', style: 'academic', ...body }),
    }), { ...env, ...options.env }, { waitUntil() {} }, options.provider ?? provider)
    if (response.status !== 200) throw Error(response.status + ' ' + await response.text())
    return response.json()
  }
  return { calls, usage, env, provider, ask }
}
