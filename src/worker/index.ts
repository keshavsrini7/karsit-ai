import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

// KARSIT AI full-stack Worker: serves the built site and provides the
// backend API for enquiries, dynamic content, and the admin dashboard.
// All admin data lives in Cloudflare D1. No secrets are exposed to the browser.
type Env = {
  ASSETS: Fetcher
  DB?: D1Database
  RESEND_API_KEY?: string
  CONTACT_TO_EMAIL?: string
  CONTACT_FROM_EMAIL?: string
  CONTACT_IP_SALT?: string
  ADMIN_SETUP_KEY?: string
}

type EnquiryInput = {
  name: string
  email: string
  company: string | null
  websiteUrl: string | null
  interest: string | null
  budget: string | null
  timeline: string | null
  message: string
}

const app = new Hono<{ Bindings: Env }>()

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_FORM_TIME_MS = 2500
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MINUTES = 15
const LEAD_STATUSES = ['New', 'Contacted', 'Meeting Scheduled', 'Proposal Sent', 'Won', 'Lost'] as const
const ARTICLE_STATUSES = ['Draft', 'Published', 'Archived'] as const
const PUBLICATION_TYPES = ['Technical Demonstration', 'Client Project', 'Internal Prototype'] as const
const SESSION_DAYS = 7

const tooLarge = (c: { json: (v: unknown, s: number) => Response }) => c.json({ error: 'Request is too large.' }, 413)
// Order matters: branch by path inside ONE handler. Two separate
// `app.use('/api/*')` layers would both run and the 16 KB public limit
// would reject valid admin saves (articles allow 100 k chars of text).
const limitPublic = bodyLimit({ maxSize: 16 * 1024, onError: tooLarge as never })
const limitAdmin = bodyLimit({ maxSize: 512 * 1024, onError: tooLarge as never })
const limitMedia = bodyLimit({ maxSize: 3 * 1024 * 1024, onError: tooLarge as never })
app.use('/api/*', (c, next) => {
  const path = c.req.path
  if (path.startsWith('/api/admin/media')) return limitMedia(c, next)
  if (path.startsWith('/api/admin/')) return limitAdmin(c, next)
  return limitPublic(c, next)
})

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function boolFlag(value: unknown): number {
  return value === true || value === 1 || value === '1' || value === 'true' ? 1 : 0
}

function jsonArray(value: unknown): string {
  if (Array.isArray(value)) return JSON.stringify(value.map((v) => String(v)).slice(0, 30))
  if (typeof value === 'string' && value.trim()) {
    const trimmed = value.trim()
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return JSON.stringify(parsed.map((v) => String(v)).slice(0, 30))
      } catch {
        /* fall through to comma split */
      }
    }
    return JSON.stringify(trimmed.split(',').map((v) => v.trim()).filter(Boolean).slice(0, 30))
  }
  return '[]'
}


async function sha256(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function randomToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function toHex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex) as unknown as BufferSource, iterations: 100000, hash: 'SHA-256' },
    key,
    256,
  )
  return toHex(bits)
}

async function verifyPassword(password: string, saltHex: string, expectedHex: string): Promise<boolean> {
  const actual = await hashPassword(password, saltHex)
  if (actual.length !== expectedHex.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ expectedHex.charCodeAt(i)
  return diff === 0
}

function sessionCookie(token: string, maxAgeSeconds: number): string {
  return `karsit_admin=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSeconds}`
}

function nowIso(): string {
  return new Date().toISOString()
}

function isoPlusDays(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 120)
}

function csvCell(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value)
  return `"${s.replace(/"/g, '""')}"`
}

async function requireDb(c: { env?: Env }) {
  const db = c.env?.DB
  if (!db) return null
  return db
}

function notConfigured() {
  return { error: 'The database is not configured. Please apply the D1 migrations and configure the database.' }
}

async function getAdminFromRequest(c: { req: { header(n: string): string | undefined }; env?: Env }) {
  const db = c.env?.DB
  if (!db) return null
  const cookieHeader = c.req.header('cookie') || ''
  const match = cookieHeader.match(/(?:^|;\s*)karsit_admin=([a-f0-9]+)/)
  if (!match) return null
  const tokenHash = await sha256(match[1])
  const row = await db
    .prepare(
      `SELECT a.id, a.email, a.display_name, a.role FROM admin_sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .bind(tokenHash, nowIso())
    .first<{ id: number; email: string; display_name: string; role: string }>()
  return row || null
}

async function adminGuard(c: { req: { header(n: string): string | undefined }; env?: Env }) {
  // Mutating requests must send the custom header (blocks simple cross-site form posts).
  const method = (c as unknown as { req: { method?: string } }).req?.method || 'GET'
  if (method !== 'GET') {
    // header check happens in callers that have access to raw request; here we just auth.
  }
  const admin = await getAdminFromRequest(c as never)
  return admin
}


// ---------- Health ----------
app.get('/api/health', (c) => c.json({ ok: true, service: 'karsit-ai' }))

// Newsletter / waitlist capture (legacy, kept for compatibility).
app.post('/api/subscribe', async (c) => {
  const body = await c.req.json<{ email?: unknown }>().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return c.json({ error: 'Enter a valid email address.' }, 400)
  }
  return c.json({ ok: true, demo: true })
})

// ---------- Email (Resend) ----------
async function sendEmail(
  env: Partial<Pick<Env, 'RESEND_API_KEY' | 'CONTACT_FROM_EMAIL'>>,
  message: { to: string[]; subject: string; text: string; replyTo?: string },
): Promise<boolean> {
  if (!env.RESEND_API_KEY) return false
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL || 'KARSIT AI <sales@karsitai.com>',
        to: message.to,
        reply_to: message.replyTo,
        subject: message.subject,
        text: message.text,
      }),
    })
    if (!response.ok) {
      console.error('email failed', response.status)
      return false
    }
    return true
  } catch (error) {
    console.error('email failed', error)
    return false
  }
}

async function notifyOwner(env: Env, enquiry: EnquiryInput, createdAt: string): Promise<boolean> {
  const to = env.CONTACT_TO_EMAIL || 'sales@karsitai.com'
  const lines = [
    'New Business Enquiry — KARSIT AI',
    '',
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
  ]
  if (enquiry.company) lines.push(`Company: ${enquiry.company}`)
  if (enquiry.interest) lines.push(`Requested service: ${enquiry.interest}`)
  if (enquiry.budget) lines.push(`Budget: ${enquiry.budget}`)
  if (enquiry.websiteUrl) lines.push(`Website: ${enquiry.websiteUrl}`)
  if (enquiry.timeline) lines.push(`Timeline: ${enquiry.timeline}`)
  lines.push('', `Submission date: ${createdAt}`, '', 'Description of the challenge:', enquiry.message)
  return sendEmail(env, { to: [to], subject: 'New Business Enquiry — KARSIT AI', text: lines.join('\n'), replyTo: enquiry.email })
}

async function sendAcknowledgement(env: Env, enquiry: EnquiryInput): Promise<boolean> {
  const text = [
    'Dear ' + enquiry.name + ',',
    '',
    'Thank you for contacting KARSIT AI. This email confirms that your enquiry has been received.',
    'Srinivasan G will review your message and reply within 2 business days.',
    '',
    'If you need to add anything, reply to this email or write to sales@karsitai.com.',
    '',
    '— KARSIT AI',
    'AI that ships. Software that scales.',
  ].join('\n')
  return sendEmail(env, { to: [enquiry.email], subject: 'We received your enquiry — KARSIT AI', text })
}

// ---------- Public contact form ----------
app.post('/api/contact', async (c) => {
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return c.json({ error: 'Invalid request.' }, 400)
  }
  // Honeypot: real users never see or fill this field. Bots get a quiet "ok".
  if (text(body.website)) {
    return c.json({ ok: true, notified: false })
  }
  // Time trap: forms submitted almost instantly are automated.
  const startedAt = typeof body.formStartedAt === 'number' ? body.formStartedAt : Number(body.formStartedAt)
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FORM_TIME_MS) {
    return c.json({ error: 'The form could not be verified. Please reload the page and try again.' }, 400)
  }

  const name = text(body.name ?? body.full_name)
  const email = text(body.email).toLowerCase()
  const company = text(body.company ?? body.company_name)
  const websiteUrl = text(body.websiteUrl ?? body.website_url)
  const interest = text(body.interest ?? body.service_required)
  const budget = text(body.budget ?? body.budget_range)
  const timeline = text(body.timeline)
  const message = text(body.message ?? body.challenge_description)

  if (name.length < 2 || name.length > 100) {
    return c.json({ error: 'Please enter your name (2–100 characters).', field: 'name' }, 400)
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    return c.json({ error: 'Please enter a valid email address.', field: 'email' }, 400)
  }
  if (message.length < 10 || message.length > 5000) {
    return c.json({ error: 'Please describe the challenge in at least 10 characters.', field: 'message' }, 400)
  }
  if (company.length > 120) {
    return c.json({ error: 'Company name is too long.', field: 'company' }, 400)
  }
  if (websiteUrl.length > 300) {
    return c.json({ error: 'Website address is too long.', field: 'websiteUrl' }, 400)
  }
  if (interest.length > 120) {
    return c.json({ error: 'Selected service is not valid.', field: 'interest' }, 400)
  }
  if (budget.length > 80) {
    return c.json({ error: 'Selected budget is not valid.', field: 'budget' }, 400)
  }
  if (timeline.length > 120) {
    return c.json({ error: 'Timeline is too long.', field: 'timeline' }, 400)
  }

  const db = c.env?.DB
  if (!db) {
    return c.json(
      { error: 'The online form is not available right now. Please email sales@karsitai.com directly.', code: 'not_configured' },
      503,
    )
  }

  const now = nowIso()
  const ip = c.req.header('CF-Connecting-IP') || 'unknown'
  const ipHash = await sha256(`${c.env?.CONTACT_IP_SALT || 'karsit-enquiries'}:${ip}`)
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000).toISOString()

  try {
    // Duplicate submission protection: same email + same message within 10 minutes.
    const duplicate = await db
      .prepare('SELECT id FROM enquiries WHERE email = ? AND message = ? AND created_at > ? LIMIT 1')
      .bind(email, message, new Date(Date.now() - 10 * 60 * 1000).toISOString())
      .first<{ id: number }>()
    if (duplicate?.id) {
      return c.json({ ok: true, notified: false, duplicate: true })
    }

    const recent = await db.prepare('SELECT COUNT(*) AS count FROM enquiries WHERE ip_hash = ? AND created_at > ?')
      .bind(ipHash, windowStart)
      .first<{ count: number }>()
    if ((recent?.count ?? 0) >= RATE_LIMIT_MAX) {
      return c.json({ error: 'Too many enquiries from this connection. Please try again a little later.' }, 429)
    }

    const enquiry: EnquiryInput = {
      name,
      email,
      company: company || null,
      websiteUrl: websiteUrl || null,
      interest: interest || null,
      budget: budget || null,
      timeline: timeline || null,
      message,
    }

    await db
      .prepare(
        `INSERT INTO enquiries
          (created_at, name, full_name, email, company, website_url, interest, budget, timeline, message, ip_hash, source, lead_status, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'website', 'New', ?)`,
      )
      .bind(now, enquiry.name, enquiry.name, enquiry.email, enquiry.company, enquiry.websiteUrl, enquiry.interest, enquiry.budget, enquiry.timeline, enquiry.message, ipHash, now)
      .run()

    const notified = await notifyOwner(c.env ?? {}, enquiry, now)
    if (notified) {
      try {
        await db.prepare('UPDATE enquiries SET email_notified = 1, updated_at = ? WHERE email = ? AND created_at = ?').bind(nowIso(), email, now).run()
      } catch (error) {
        console.error('notification flag update failed', error)
      }
      // Visitor acknowledgement (only when email delivery is configured).
      await sendAcknowledgement(c.env ?? {}, enquiry)
    }
    return c.json({ ok: true, notified })
  } catch (error) {
    console.error('contact storage failed', error)
    return c.json(
      { error: 'We could not save your enquiry right now. Please email sales@karsitai.com directly.', code: 'storage_error' },
      500,
    )
  }
})

// ---------- Public content API (published only) ----------
app.get('/api/public/services', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ items: [] })
  const rows = await db.prepare('SELECT * FROM services WHERE is_published = 1 ORDER BY display_order, id').all()
  return c.json({ items: rows.results || [] })
})

app.get('/api/public/portfolio', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ items: [] })
  const rows = await db.prepare('SELECT * FROM portfolio_projects WHERE is_published = 1 ORDER BY display_order, id').all()
  return c.json({ items: rows.results || [] })
})

app.get('/api/public/industries', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ items: [] })
  const rows = await db.prepare('SELECT * FROM industries WHERE is_published = 1 ORDER BY is_primary DESC, display_order, id').all()
  return c.json({ items: rows.results || [] })
})

app.get('/api/public/faqs', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ items: [] })
  const rows = await db.prepare('SELECT * FROM faqs WHERE is_published = 1 ORDER BY display_order, id').all()
  return c.json({ items: rows.results || [] })
})

app.get('/api/public/settings', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ settings: {} })
  const rows = await db.prepare('SELECT key, value FROM site_settings').all<{ key: string; value: string }>()
  const settings: Record<string, string> = {}
  for (const row of rows.results || []) settings[row.key] = row.value
  return c.json({ settings })
})

app.get('/api/public/articles', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ items: [] })
  const rows = await db
    .prepare(`SELECT id, title, slug, excerpt, featured_image, category, author, published_at, created_at
              FROM articles WHERE status = 'Published' ORDER BY published_at DESC, created_at DESC`)
    .all()
  return c.json({ items: rows.results || [] })
})

app.get('/api/public/articles/:slug', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ error: 'Not found.' }, 404)
  const row = await db.prepare(`SELECT * FROM articles WHERE slug = ? AND status = 'Published'`).bind(c.req.param('slug')).first()
  if (!row) return c.json({ error: 'Not found.' }, 404)
  return c.json({ item: row })
})

app.get('/api/media/:id', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json({ error: 'Not found.' }, 404)
  const row = await db.prepare('SELECT * FROM media_items WHERE id = ? AND is_public = 1').bind(c.req.param('id')).first<{ data_url: string; mime_type: string; filename: string }>()
  if (!row) return c.json({ error: 'Not found.' }, 404)
  const match = row.data_url.match(/^data:([^;]+);base64,(.*)$/s)
  if (!match) return c.json({ error: 'Invalid media.' }, 500)
  const bytes = Uint8Array.from(atob(match[2]), (ch) => ch.charCodeAt(0))
  return new Response(bytes, { headers: { 'Content-Type': row.mime_type, 'Cache-Control': 'public, max-age=86400' } })
})

// ---------- Admin auth ----------
app.post('/api/admin/setup', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const existing = await db.prepare('SELECT id FROM admins LIMIT 1').first()
  if (existing) return c.json({ error: 'An administrator already exists. Use the login form.' }, 409)
  const setupKey = c.env?.ADMIN_SETUP_KEY
  const provided = c.req.header('x-setup-key') || ''
  if (setupKey && provided !== setupKey) {
    return c.json({ error: 'Invalid setup key. Configure ADMIN_SETUP_KEY to create the first admin.' }, 403)
  }
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  const email = text(body?.email).toLowerCase()
  const displayName = text(body?.display_name) || 'Administrator'
  const password = typeof body?.password === 'string' ? body.password : ''
  if (!emailPattern.test(email) || email.length > 254) return c.json({ error: 'Enter a valid admin email.', field: 'email' }, 400)
  if (password.length < 12 || password.length > 200) {
    return c.json({ error: 'Password must be 12–200 characters.', field: 'password' }, 400)
  }
  const saltBytes = new Uint8Array(16)
  crypto.getRandomValues(saltBytes)
  const salt = toHex(saltBytes.buffer)
  const hash = await hashPassword(password, salt)
  const now = nowIso()
  await db.prepare('INSERT INTO admins (email, display_name, role, password_hash, salt, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(email, displayName.slice(0, 100), 'owner', hash, salt, now, now).run()
  const admin = await db.prepare('SELECT id, email, display_name, role FROM admins WHERE email = ?').bind(email).first()
  const token = randomToken()
  await db.prepare('INSERT INTO admin_sessions (admin_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .bind((admin as { id: number }).id, await sha256(token), now, isoPlusDays(SESSION_DAYS)).run()
  c.header('Set-Cookie', sessionCookie(token, SESSION_DAYS * 24 * 60 * 60), { append: true })
  return c.json({ ok: true, admin })
})

app.post('/api/admin/login', async (c) => {
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  const email = text(body?.email).toLowerCase()
  const password = typeof body?.password === 'string' ? body.password : ''
  const admin = await db.prepare('SELECT * FROM admins WHERE email = ?').bind(email).first<{ id: number; email: string; display_name: string; role: string; password_hash: string; salt: string }>()
  if (!admin || !(await verifyPassword(password, admin.salt, admin.password_hash))) {
    return c.json({ error: 'Invalid email or password.' }, 401)
  }
  const token = randomToken()
  await db.prepare('INSERT INTO admin_sessions (admin_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .bind(admin.id, await sha256(token), nowIso(), isoPlusDays(SESSION_DAYS)).run()
  c.header('Set-Cookie', sessionCookie(token, SESSION_DAYS * 24 * 60 * 60), { append: true })
  return c.json({ ok: true, admin: { id: admin.id, email: admin.email, display_name: admin.display_name, role: admin.role } })
})

app.post('/api/admin/logout', async (c) => {
  const db = await requireDb(c)
  if (db) {
    const cookieHeader = c.req.header('cookie') || ''
    const match = cookieHeader.match(/(?:^|;\s*)karsit_admin=([a-f0-9]+)/)
    if (match) {
      await db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await sha256(match[1])).run()
    }
  }
  c.header('Set-Cookie', 'karsit_admin=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0', { append: true })
  return c.json({ ok: true })
})

app.get('/api/admin/me', async (c) => {
  const admin = await adminGuard(c as never)
  // Return 200 with no admin when signed out so the login page does not log a console error.
  if (!admin) return c.json({ ok: true, admin: null })
  return c.json({ ok: true, admin })
})

app.post('/api/admin/change-password', async (c) => {
  const admin = await adminGuard(c as never)
  if (!admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  const current = typeof body?.current === 'string' ? body.current : ''
  const next = typeof body?.next === 'string' ? body.next : ''
  const row = await db.prepare('SELECT * FROM admins WHERE id = ?').bind(admin.id).first<{ password_hash: string; salt: string }>()
  if (!row || !(await verifyPassword(current, row.salt, row.password_hash))) {
    return c.json({ error: 'Current password is incorrect.' }, 401)
  }
  if (next.length < 12 || next.length > 200) return c.json({ error: 'New password must be 12–200 characters.' }, 400)
  const saltBytes = new Uint8Array(16)
  crypto.getRandomValues(saltBytes)
  const salt = toHex(saltBytes.buffer)
  const hash = await hashPassword(next, salt)
  await db.prepare('UPDATE admins SET password_hash = ?, salt = ?, updated_at = ? WHERE id = ?').bind(hash, salt, nowIso(), admin.id).run()
  await db.prepare('DELETE FROM admin_sessions WHERE admin_id = ?').bind(admin.id).run()
  return c.json({ ok: true })
})

// ---------- Admin: analytics & enquiries ----------
async function assertAdmin(c: any) {
  const admin = await getAdminFromRequest(c as never)
  if (!admin) return null
  if (c.req.method !== 'GET' && c.req.header('x-karsit-admin') !== '1') {
    return { csrfError: true }
  }
  return admin
}

app.get('/api/admin/analytics', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const summary = await db.prepare(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN lead_status = 'New' AND archived = 0 THEN 1 ELSE 0 END), 0) AS new_count,
       COALESCE(SUM(CASE WHEN lead_status = 'Meeting Scheduled' AND archived = 0 THEN 1 ELSE 0 END), 0) AS meetings,
       COALESCE(SUM(CASE WHEN lead_status = 'Proposal Sent' AND archived = 0 THEN 1 ELSE 0 END), 0) AS proposals,
       COALESCE(SUM(CASE WHEN lead_status = 'Won' AND archived = 0 THEN 1 ELSE 0 END), 0) AS won,
       COALESCE(SUM(CASE WHEN lead_status = 'Lost' AND archived = 0 THEN 1 ELSE 0 END), 0) AS lost,
       COALESCE(SUM(CASE WHEN lead_status = 'Contacted' AND archived = 0 THEN 1 ELSE 0 END), 0) AS contacted
     FROM enquiries WHERE archived = 0`,
  ).first()
  const byStatus = await db.prepare('SELECT lead_status, COUNT(*) AS count FROM enquiries WHERE archived = 0 GROUP BY lead_status ORDER BY count DESC').all()
  const byService = await db.prepare(`SELECT COALESCE(interest, '(unspecified)') AS service, COUNT(*) AS count FROM enquiries WHERE archived = 0 GROUP BY service ORDER BY count DESC`).all()
  const overTime = await db.prepare(
    `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS count
     FROM enquiries WHERE archived = 0 AND created_at > datetime('now', '-30 days')
     GROUP BY day ORDER BY day`,
  ).all()
  const recent = await db.prepare('SELECT * FROM enquiries WHERE archived = 0 ORDER BY created_at DESC LIMIT 8').all()
  const counts = await db.prepare(
    `SELECT (SELECT COUNT(*) FROM portfolio_projects WHERE is_published = 1) AS portfolio, (SELECT COUNT(*) FROM articles WHERE status = 'Published') AS articles`,
  ).first()
  return c.json({ summary, byStatus: byStatus.results || [], byService: byService.results || [], overTime: overTime.results || [], recent: recent.results || [], counts })
})

app.get('/api/admin/enquiries', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const url = new URL(c.req.url)
  const status = url.searchParams.get('status') || ''
  const service = url.searchParams.get('service') || ''
  const search = url.searchParams.get('search') || ''
  const archived = url.searchParams.get('archived') || ''
  const clauses: string[] = []
  const binds: unknown[] = []
  if (archived === '1') clauses.push('archived = 1')
  else if (archived !== 'all') clauses.push('archived = 0')
  if (status) { clauses.push('lead_status = ?'); binds.push(status) }
  if (service) { clauses.push('interest = ?'); binds.push(service) }
  if (search) {
    clauses.push('(full_name LIKE ? OR email LIKE ? OR company LIKE ? OR message LIKE ?)')
    binds.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`)
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
  const rows = await db.prepare(`SELECT * FROM enquiries ${where} ORDER BY created_at DESC LIMIT 500`).bind(...binds).all()
  const services = await db.prepare(`SELECT DISTINCT interest FROM enquiries WHERE interest IS NOT NULL AND interest != '' ORDER BY interest`).all<{ interest: string }>()
  return c.json({ items: rows.results || [], services: (services.results || []).map((r) => r.interest), statuses: LEAD_STATUSES })
})

app.get('/api/admin/enquiries/export.csv', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const rows = await db.prepare('SELECT * FROM enquiries WHERE archived = 0 ORDER BY created_at DESC').all<Record<string, unknown>>()
  const header = ['id', 'full_name', 'email', 'company', 'website_url', 'service_required', 'budget_range', 'challenge_description', 'timeline', 'lead_status', 'follow_up_date', 'source', 'email_notified', 'created_at', 'updated_at']
  const lines = [header.join(',')]
  for (const row of rows.results || []) {
    lines.push([
      row.id, row.full_name ?? row.name, row.email, row.company, row.website_url, row.interest, row.budget, row.message, row.timeline, row.lead_status, row.follow_up_date, row.source, row.email_notified ? 'yes' : 'no', row.created_at, row.updated_at,
    ].map(csvCell).join(','))
  }
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="karsit-enquiries.csv"' },
  })
})

app.get('/api/admin/enquiries/:id', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const row = await db.prepare('SELECT * FROM enquiries WHERE id = ?').bind(c.req.param('id')).first()
  if (!row) return c.json({ error: 'Not found.' }, 404)
  return c.json({ item: row })
})

app.patch('/api/admin/enquiries/:id', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const body = await c.req.json<Record<string, unknown>>().catch(() => null)
  if (!body) return c.json({ error: 'Invalid request.' }, 400)
  const status = text(body.lead_status ?? body.status)
  const notes = typeof body.internal_notes === 'string' ? body.internal_notes.slice(0, 5000) : null
  const followUp = text(body.follow_up_date).slice(0, 20)
  if (status && !(LEAD_STATUSES as readonly string[]).includes(status)) {
    return c.json({ error: 'Invalid lead status.' }, 400)
  }
  const sets: string[] = []
  const binds: unknown[] = []
  if (status) { sets.push('lead_status = ?'); binds.push(status) }
  if (notes !== null) { sets.push('internal_notes = ?'); binds.push(notes || null) }
  if (followUp) { sets.push('follow_up_date = ?'); binds.push(followUp) }
  if (body.archived !== undefined) { sets.push('archived = ?'); binds.push(boolFlag(body.archived)) }
  if (!sets.length) return c.json({ error: 'No changes provided.' }, 400)
  sets.push('updated_at = ?')
  binds.push(nowIso(), c.req.param('id'))
  const result = await db.prepare(`UPDATE enquiries SET ${sets.join(', ')} WHERE id = ?`).bind(...binds).run()
  return c.json({ ok: true, updated: result?.meta?.changes ?? 0 })
})

app.delete('/api/admin/enquiries/:id', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  await db.prepare('DELETE FROM enquiries WHERE id = ?').bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

// ---------- Admin: generic CMS helpers ----------
function adminList(table: string, order = 'display_order, id') {
  return async (c: any) => {
    const admin = await assertAdmin(c as never)
    if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
    const db = await requireDb(c as never)
    if (!db) return c.json(notConfigured(), 503)
    const rows = await (db as any).prepare(`SELECT * FROM ${table} ORDER BY ${order}`).all()
    return c.json({ items: rows.results || [] })
  }
}

function adminUpsert(
  table: string,
  fields: Array<[string, (body: Record<string, unknown>) => unknown]>,
  opts: { slugField?: string; publicCheck?: (row: Record<string, unknown>) => boolean } = {},
) {
  return async (c: any) => {
    const admin = await assertAdmin(c as never)
    if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
    const db = await requireDb(c as never)
    if (!db) return c.json(notConfigured(), 503)
    const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
    if (!body) return c.json({ error: 'Invalid request.' }, 400)
    const now = nowIso()
    const idParam = c.req.param('id')
    const values: Record<string, unknown> = {}
    for (const [col, fn] of fields) {
      if (body[col] !== undefined) values[col] = fn(body)
    }
    if (opts.slugField && values[opts.slugField] !== undefined) {
      const fallback = String(values.title ?? values.name ?? values.question ?? '')
      const s = slugify(String(values[opts.slugField] || '') || fallback)
      if (!s) return c.json({ error: 'Invalid title for slug.' }, 400)
      values[opts.slugField] = s
    }
    if (idParam) {
      const entries = Object.entries(values).filter(([, v]) => v !== undefined)
      if (!entries.length) return c.json({ error: 'No changes provided.' }, 400)
      const sets = entries.map(([k]) => `${k} = ?`).join(', ')
      const binds = [...entries.map(([, v]) => v), now, idParam]
      await db.prepare(`UPDATE ${table} SET ${sets}, updated_at = ? WHERE id = ?`).bind(...binds).run()
    } else {
      const cols = [...Object.keys(values), 'created_at', 'updated_at']
      const entries = Object.entries(values)
      const binds = [...entries.map(([, v]) => v), now, now]
      await db.prepare(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).bind(...binds).run()
    }
    return c.json({ ok: true })
  }
}

function adminDelete(table: string) {
  return async (c: any) => {
    const admin = await assertAdmin(c as never)
    if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
    const db = await requireDb(c as never)
    if (!db) return c.json(notConfigured(), 503)
    await db.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(c.req.param('id')).run()
    return c.json({ ok: true })
  }
}

// Services
app.get('/api/admin/services', adminList('services'))
app.post('/api/admin/services', adminUpsert('services', [
  ['title', (b) => text(b.title).slice(0, 200)],
  ['slug', (b) => text(b.slug || b.title).slice(0, 150)],
  ['short_description', (b) => text(b.short_description).slice(0, 500)],
  ['full_description', (b) => text(b.full_description).slice(0, 8000)],
  ['icon', (b) => text(b.icon).slice(0, 40) || 'code'],
  ['key_offerings', (b) => jsonArray(b.key_offerings)],
  ['suitable_for', (b) => text(b.suitable_for).slice(0, 1000)],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
], { slugField: 'slug' }))
app.patch('/api/admin/services/:id', adminUpsert('services', [
  ['title', (b) => text(b.title).slice(0, 200)],
  ['slug', (b) => text(b.slug || b.title).slice(0, 150)],
  ['short_description', (b) => text(b.short_description).slice(0, 500)],
  ['full_description', (b) => text(b.full_description).slice(0, 8000)],
  ['icon', (b) => text(b.icon).slice(0, 40) || 'code'],
  ['key_offerings', (b) => jsonArray(b.key_offerings)],
  ['suitable_for', (b) => text(b.suitable_for).slice(0, 1000)],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
], { slugField: 'slug' }))
app.delete('/api/admin/services/:id', adminDelete('services'))

// Portfolio
app.get('/api/admin/portfolio', adminList('portfolio_projects'))
app.post('/api/admin/portfolio', adminUpsert('portfolio_projects', [
  ['title', (b) => text(b.title).slice(0, 200)],
  ['slug', (b) => text(b.slug || b.title).slice(0, 150)],
  ['category', (b) => text(b.category).slice(0, 100)],
  ['summary', (b) => text(b.summary).slice(0, 1000)],
  ['business_problem', (b) => text(b.business_problem).slice(0, 8000)],
  ['technical_approach', (b) => text(b.technical_approach).slice(0, 8000)],
  ['technologies', (b) => jsonArray(b.technologies)],
  ['architecture_image', (b) => text(b.architecture_image).slice(0, 2000)],
  ['project_images', (b) => jsonArray(b.project_images)],
  ['demonstration_url', (b) => text(b.demonstration_url).slice(0, 2000)],
  ['publication_type', (b) => ((PUBLICATION_TYPES as readonly string[]).includes(text(b.publication_type)) ? text(b.publication_type) : 'Technical Demonstration')],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
], { slugField: 'slug' }))
app.patch('/api/admin/portfolio/:id', adminUpsert('portfolio_projects', [
  ['title', (b) => text(b.title).slice(0, 200)],
  ['slug', (b) => text(b.slug || b.title).slice(0, 150)],
  ['category', (b) => text(b.category).slice(0, 100)],
  ['summary', (b) => text(b.summary).slice(0, 1000)],
  ['business_problem', (b) => text(b.business_problem).slice(0, 8000)],
  ['technical_approach', (b) => text(b.technical_approach).slice(0, 8000)],
  ['technologies', (b) => jsonArray(b.technologies)],
  ['architecture_image', (b) => text(b.architecture_image).slice(0, 2000)],
  ['project_images', (b) => jsonArray(b.project_images)],
  ['demonstration_url', (b) => text(b.demonstration_url).slice(0, 2000)],
  ['publication_type', (b) => ((PUBLICATION_TYPES as readonly string[]).includes(text(b.publication_type)) ? text(b.publication_type) : 'Technical Demonstration')],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
], { slugField: 'slug' }))
app.delete('/api/admin/portfolio/:id', adminDelete('portfolio_projects'))

// Industries
app.get('/api/admin/industries', adminList('industries'))
app.post('/api/admin/industries', adminUpsert('industries', [
  ['name', (b) => text(b.name).slice(0, 200)],
  ['slug', (b) => text(b.slug || b.name).slice(0, 150)],
  ['description', (b) => text(b.description).slice(0, 2000)],
  ['capabilities', (b) => jsonArray(b.capabilities)],
  ['service_slugs', (b) => jsonArray(b.service_slugs)],
  ['is_primary', (b) => boolFlag(b.is_primary)],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
], { slugField: 'slug' }))
app.patch('/api/admin/industries/:id', adminUpsert('industries', [
  ['name', (b) => text(b.name).slice(0, 200)],
  ['slug', (b) => text(b.slug || b.name).slice(0, 150)],
  ['description', (b) => text(b.description).slice(0, 2000)],
  ['capabilities', (b) => jsonArray(b.capabilities)],
  ['service_slugs', (b) => jsonArray(b.service_slugs)],
  ['is_primary', (b) => boolFlag(b.is_primary)],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
], { slugField: 'slug' }))
app.delete('/api/admin/industries/:id', adminDelete('industries'))

// Articles
app.get('/api/admin/articles', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const rows = await db.prepare('SELECT * FROM articles ORDER BY created_at DESC').all()
  return c.json({ items: rows.results || [] })
})
app.post('/api/admin/articles', adminUpsert('articles', [
  ['title', (b) => text(b.title).slice(0, 300)],
  ['slug', (b) => text(b.slug || b.title).slice(0, 180)],
  ['excerpt', (b) => text(b.excerpt).slice(0, 1000)],
  ['content', (b) => text(b.content).slice(0, 100000)],
  ['featured_image', (b) => text(b.featured_image).slice(0, 2000)],
  ['category', (b) => text(b.category).slice(0, 120) || 'Insights'],
  ['author', (b) => text(b.author).slice(0, 120) || 'Srinivasan G'],
  ['seo_title', (b) => text(b.seo_title).slice(0, 300)],
  ['seo_description', (b) => text(b.seo_description).slice(0, 1000)],
  ['status', (b) => ((ARTICLE_STATUSES as readonly string[]).includes(text(b.status)) ? text(b.status) : 'Draft')],
  ['published_at', (b) => (text(b.status) === 'Published' ? (text(b.published_at) || nowIso()) : null)],
], { slugField: 'slug' }))
app.patch('/api/admin/articles/:id', adminUpsert('articles', [
  ['title', (b) => text(b.title).slice(0, 300)],
  ['slug', (b) => text(b.slug || b.title).slice(0, 180)],
  ['excerpt', (b) => text(b.excerpt).slice(0, 1000)],
  ['content', (b) => text(b.content).slice(0, 100000)],
  ['featured_image', (b) => text(b.featured_image).slice(0, 2000)],
  ['category', (b) => text(b.category).slice(0, 120) || 'Insights'],
  ['author', (b) => text(b.author).slice(0, 120) || 'Srinivasan G'],
  ['seo_title', (b) => text(b.seo_title).slice(0, 300)],
  ['seo_description', (b) => text(b.seo_description).slice(0, 1000)],
  ['status', (b) => ((ARTICLE_STATUSES as readonly string[]).includes(text(b.status)) ? text(b.status) : 'Draft')],
  ['published_at', (b) => (text(b.status) === 'Published' ? (text(b.published_at) || nowIso()) : null)],
], { slugField: 'slug' }))
app.delete('/api/admin/articles/:id', adminDelete('articles'))

// FAQs
app.get('/api/admin/faqs', adminList('faqs'))
app.post('/api/admin/faqs', adminUpsert('faqs', [
  ['question', (b) => text(b.question).slice(0, 1000)],
  ['answer', (b) => text(b.answer).slice(0, 10000)],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
]))
app.patch('/api/admin/faqs/:id', adminUpsert('faqs', [
  ['question', (b) => text(b.question).slice(0, 1000)],
  ['answer', (b) => text(b.answer).slice(0, 10000)],
  ['display_order', (b) => Number(b.display_order) || 0],
  ['is_published', (b) => boolFlag(b.is_published)],
]))
app.delete('/api/admin/faqs/:id', adminDelete('faqs'))

// Settings
app.get('/api/admin/settings', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const rows = await db.prepare('SELECT key, value FROM site_settings').all<{ key: string; value: string }>()
  const settings: Record<string, string> = {}
  for (const row of rows.results || []) settings[row.key] = row.value
  return c.json({ settings })
})
app.patch('/api/admin/settings', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const body = (await c.req.json<Record<string, unknown>>().catch(() => null)) as Record<string, unknown> | null
  if (!body) return c.json({ error: 'Invalid request.' }, 400)
  const allowed = ['company_name', 'founder_name', 'founder_role', 'primary_email', 'domain', 'tagline', 'footer_description', 'social_linkedin', 'social_x', 'social_github', 'seo_title_default', 'seo_description_default']
  const now = nowIso()
  for (const key of allowed) {
    if (body[key] !== undefined) {
      const value = String(body[key] ?? '').slice(0, 2000)
      if (key === 'primary_email' && value && !emailPattern.test(value)) {
        return c.json({ error: 'Invalid primary email.', field: key }, 400)
      }
      await db.prepare('INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at')
        .bind(key, value, now).run()
    }
  }
  return c.json({ ok: true })
})

// Media library
const ALLOWED_MEDIA = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']
app.get('/api/admin/media', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const rows = await db.prepare('SELECT id, filename, mime_type, size_bytes, alt_text, is_public, created_at FROM media_items ORDER BY created_at DESC').all()
  return c.json({ items: rows.results || [] })
})
app.post('/api/admin/media', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  const body = (await c.req.json<Record<string, unknown>>().catch(() => null)) as Record<string, unknown> | null
  if (!body) return c.json({ error: 'Invalid request.' }, 400)
  const mime = text(body.mime_type || body.mimeType)
  const dataUrl = text(body.data_url || body.dataUrl)
  if (!ALLOWED_MEDIA.includes(mime)) return c.json({ error: 'Only PNG, JPEG, WebP, GIF or SVG images are allowed.' }, 400)
  if (!dataUrl.startsWith(`data:${mime};base64,`)) return c.json({ error: 'Invalid image data.' }, 400)
  const sizeBytes = Math.floor((dataUrl.length * 3) / 4)
  if (sizeBytes > 2 * 1024 * 1024) return c.json({ error: 'Image must be under 2 MB.' }, 400)
  const filename = (text(body.filename) || 'image').slice(0, 200)
  const alt = text(body.alt_text || body.altText).slice(0, 500)
  const isPublic = boolFlag(body.is_public ?? body.isPublic ?? true)
  await db.prepare('INSERT INTO media_items (filename, mime_type, size_bytes, data_url, alt_text, is_public, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(filename, mime, sizeBytes, dataUrl, alt, isPublic, nowIso()).run()
  const row = await db.prepare('SELECT id FROM media_items ORDER BY id DESC LIMIT 1').first<{ id: number }>()
  return c.json({ ok: true, id: row?.id, url: `/api/media/${row?.id}` })
})
app.delete('/api/admin/media/:id', async (c) => {
  const admin = await assertAdmin(c as never)
  if (!admin || 'csrfError' in admin) return c.json({ error: 'Not signed in.' }, 401)
  const db = await requireDb(c)
  if (!db) return c.json(notConfigured(), 503)
  await db.prepare('DELETE FROM media_items WHERE id = ?').bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
