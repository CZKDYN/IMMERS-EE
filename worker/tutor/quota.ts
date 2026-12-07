import type { Usage } from './provider.ts'

type Sql = { exec<T = Record<string, unknown>>(query: string, ...values: (string | number)[]): Iterable<T> & { toArray(): T[] } }
type Storage = { sql: Sql; transactionSync<T>(run: () => T): T };
type Counter = { amount: number; last: number }
type Totals = { admitted: number; reservedBytes: number; reservedOutput: number; inputTokens: number; outputTokens: number; measured: number }
export type Limits = { session: number; identity: number; daily: number; monthly: number; cooldown: number }
export type Reservation = Limits & { identityId: string; sessionId: string; bytes: number; maxTokens: number }

function periods(now: number) {
  const iso = new Date(now).toISOString()
  return { day: iso.slice(0, 10), month: iso.slice(0, 7) }
}

export class TutorQuota {
  private readonly storage: Storage
  constructor(state: { storage: Storage }) {
    this.storage = state.storage
    this.storage.sql.exec('CREATE TABLE IF NOT EXISTS quota (key TEXT PRIMARY KEY, amount INTEGER NOT NULL, last INTEGER NOT NULL)')
    this.storage.sql.exec('CREATE INDEX IF NOT EXISTS quota_last ON quota(last)')
    this.storage.sql.exec('CREATE TABLE IF NOT EXISTS totals (period TEXT PRIMARY KEY, admitted INTEGER NOT NULL DEFAULT 0, reservedBytes INTEGER NOT NULL DEFAULT 0, reservedOutput INTEGER NOT NULL DEFAULT 0, inputTokens INTEGER NOT NULL DEFAULT 0, outputTokens INTEGER NOT NULL DEFAULT 0, measured INTEGER NOT NULL DEFAULT 0)')
  }
  private counter(key: string): Counter {
    return this.storage.sql.exec<Counter>('SELECT amount, last FROM quota WHERE key = ?', key).toArray()[0] ?? { amount: 0, last: 0 }
  }
  private reserve(input: Reservation) {
    return this.storage.transactionSync(() => {
      const now = Date.now()
      const { day, month } = periods(now)
      this.storage.sql.exec('DELETE FROM quota WHERE last < ?', now - 2 * 86_400_000)
      this.storage.sql.exec('DELETE FROM totals WHERE period < ?', periods(now - 92 * 86_400_000).month)
      const session = 's:' + day + ':' + input.sessionId
      const identity = 'i:' + day + ':' + input.identityId
      const identityWindow = 'r:' + input.identityId
      const keys = [session, identity, identityWindow]
      const [s, i, r] = keys.map(key => this.counter(key))
      const caps = this.total(day).admitted < input.daily && this.total(month).admitted < input.monthly
      if (!caps || s.amount >= input.session || i.amount >= input.identity || now - r.last < input.cooldown) return { allowed: false }
      for (const key of keys) this.storage.sql.exec(
        'INSERT INTO quota VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET amount = amount + 1, last = excluded.last', key, now,
      )
      for (const period of [day, month]) this.storage.sql.exec(
        'INSERT INTO totals (period, admitted, reservedBytes, reservedOutput) VALUES (?, 1, ?, ?) ON CONFLICT(period) DO UPDATE SET admitted = admitted + 1, reservedBytes = reservedBytes + excluded.reservedBytes, reservedOutput = reservedOutput + excluded.reservedOutput',
        period, input.bytes, input.maxTokens,
      )
      return { allowed: true, day, month }
    })
  }
  private total(period: string): Totals {
    return this.storage.sql.exec<Totals>('SELECT admitted, reservedBytes, reservedOutput, inputTokens, outputTokens, measured FROM totals WHERE period = ?', period).toArray()[0] ??
      { admitted: 0, reservedBytes: 0, reservedOutput: 0, inputTokens: 0, outputTokens: 0, measured: 0 }
  }
  async fetch(request: Request) {
    const path = new URL(request.url).pathname
    if (path === '/reserve' && request.method === 'POST') return Response.json(this.reserve(await request.json() as Reservation))
    if (path === '/record' && request.method === 'POST') {
      const report = await request.json() as Usage & { day: string; month: string }
      this.storage.transactionSync(() => {
        for (const period of [report.day, report.month]) this.storage.sql.exec(
          'UPDATE totals SET inputTokens = inputTokens + ?, outputTokens = outputTokens + ?, measured = measured + 1 WHERE period = ?',
          report.inputTokens, report.outputTokens, period,
        )
      })
      return Response.json({ recorded: true })
    }
    if (path === '/summary' && request.method === 'GET') {
      const { day, month } = periods(Date.now())
      return Response.json({ day: { period: day, ...this.total(day) }, month: { period: month, ...this.total(month) } })
    }
    return new Response(null, { status: 404 })
  }
}
