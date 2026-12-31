import { expect, test } from 'bun:test'
import app from '../src/worker/index'

const base = {
  name: 'Test Founder',
  email: 'founder@example.com',
  company: 'Test Startup',
  interest: 'Software consulting',
  budget: '₹1–3 lakh',
  message: 'We need help building a small MVP for our startup.',
  formStartedAt: Date.now() - 10_000,
}

function post(payload: unknown, env?: Record<string, unknown>) {
  return app.request(
    'https://example.test/api/contact',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    env as never,
  )
}

test('contact endpoint rejects malformed payloads with JSON errors', async () => {
  for (const body of ['null', '[]', '{', '{"name": {}}']) {
    const response = await app.request('https://example.test/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    expect(response.status).toBe(400)
    expect((await response.json()).error).toBeString()
  }
})

test('contact endpoint validates required fields and email format', async () => {
  const cases: Array<[Record<string, unknown>, string]> = [
    [{ ...base, name: '' }, 'name'],
    [{ ...base, email: 'not-an-email' }, 'email'],
    [{ ...base, message: 'short' }, 'message'],
  ]
  for (const [payload, field] of cases) {
    const response = await post(payload)
    expect(response.status).toBe(400)
    const json = await response.json()
    expect(json.field).toBe(field)
    expect(json.error).toBeString()
  }
})

test('contact endpoint drops honeypot and too-fast submissions without storing', async () => {
  const honeypot = await post({ ...base, website: 'https://spam.example' })
  expect(honeypot.status).toBe(200)
  expect((await honeypot.json()).ok).toBe(true)

  const tooFast = await post({ ...base, formStartedAt: Date.now() })
  expect(tooFast.status).toBe(400)
})

test('contact endpoint reports missing storage honestly instead of faking success', async () => {
  const response = await post(base)
  expect(response.status).toBe(503)
  const json = await response.json()
  expect(json.code).toBe('not_configured')
  expect(json.error).toContain('sales@karsitai.com')
})

test('contact endpoint stores a valid enquiry in D1 and returns success', async () => {
  const runs: unknown[][] = []
  const fakeDb = {
    prepare(sql: string) {
      return {
        bind(...values: unknown[]) {
          return {
            async first() {
              return { count: sql.includes('COUNT') ? 0 : null }
            },
            async run() {
              runs.push(values)
              return { success: true }
            },
          }
        },
      }
    },
  }
  const response = await post(base, { DB: fakeDb, CONTACT_IP_SALT: 'test-salt' })
  expect(response.status).toBe(200)
  const json = await response.json()
  expect(json.ok).toBe(true)
  expect(json.notified).toBe(false)
  expect(runs.length).toBe(1)
  expect(runs[0]).toContain('Test Founder')
  expect(runs[0]).toContain('founder@example.com')
})

test('contact endpoint rate limits repeated submissions from the same connection', async () => {
  const fakeDb = {
    prepare() {
      return {
        bind() {
          return {
            async first() {
              return { count: 5 }
            },
            async run() {
              return { success: true }
            },
          }
        },
      }
    },
  }
  const response = await post(base, { DB: fakeDb })
  expect(response.status).toBe(429)
})
