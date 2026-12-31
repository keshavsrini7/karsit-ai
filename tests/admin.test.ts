import { expect, test } from 'bun:test'
import app from '../src/worker/index'

test('admin routes reject unauthenticated access', async () => {
  // /api/admin/me returns 200 with admin null when signed out (no console noise).
  const me = await app.request('https://example.test/api/admin/me')
  expect(me.status).toBe(200)
  expect(await me.json()).toEqual({ ok: true, admin: null })
  for (const route of ['/api/admin/analytics', '/api/admin/enquiries', '/api/admin/services', '/api/admin/settings', '/api/admin/media']) {
    const response = await app.request(`https://example.test${route}`)
    expect([401, 503]).toContain(response.status)
  }
})

test('admin mutation without session is rejected', async () => {
  const response = await app.request('https://example.test/api/admin/enquiries/1', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-karsit-admin': '1' },
    body: JSON.stringify({ lead_status: 'Won' }),
  })
  expect([401, 503]).toContain(response.status)
})

test('public content endpoints return safe empty results without database', async () => {
  for (const route of ['/api/public/services', '/api/public/portfolio', '/api/public/industries', '/api/public/faqs', '/api/public/articles', '/api/public/settings']) {
    const response = await app.request(`https://example.test${route}`)
    expect(response.status).toBe(200)
    const json = await response.json()
    expect(json).toBeObject()
  }
})

test('admin login without database is honestly not configured', async () => {
  const response = await app.request('https://example.test/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'owner@example.com', password: 'test-password-123' }),
  })
  expect(response.status).toBe(503)
  expect((await response.json()).error).toBeString()
})
