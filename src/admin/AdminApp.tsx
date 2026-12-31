import { useCallback, useEffect, useState } from 'react'

import { Container } from '../components/Container'
import { Logo } from '../components/Logo'

type Json = Record<string, unknown>

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string> | undefined) }
  if (init.method && init.method !== 'GET') headers['x-karsit-admin'] = '1'
  if (init.body) headers['Content-Type'] = 'application/json'
  const res = await fetch(path, { credentials: 'same-origin', ...init, headers })
  const text = await res.text()
  let json: unknown = null
  if (text) {
    try {
      json = JSON.parse(text)
    } catch {
      json = { error: text }
    }
  }
  if (!res.ok) {
    const err = (json as Json | null)?.error
    throw new Error(typeof err === 'string' ? err : `Request failed (${res.status})`)
  }
  return json as T
}

function rowsFrom<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]
  if (data && typeof data === 'object') {
    for (const value of Object.values(data as Json)) {
      if (Array.isArray(value)) return value as T[]
    }
  }
  return []
}

function fmtDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value.slice(0, 10)
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function listText(value: unknown): string {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) return (parsed as unknown[]).join(', ')
    } catch {
      /* keep raw */
    }
    return value
  }
  return ''
}



const inputCls = 'w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent'
const labelCls = 'mb-1 block text-xs font-medium text-muted'
const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-[10px] bg-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-50'
const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-3 py-2 text-sm text-fg hover:bg-surface-2 disabled:opacity-50'
const btnDanger =
  'inline-flex items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-3 py-2 text-sm text-red-600 hover:bg-surface-2 disabled:opacity-50'
const cardCls = 'rounded-[14px] border border-line bg-surface p-4'
const thCls = 'px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-faint'
const tdCls = 'px-3 py-2 text-sm text-fg'

type Me = { id: number; email: string; display_name: string; role: string }

function LoginView({ onAuthed }: { onAuthed: () => void }) {
  const [mode, setMode] = useState<'login' | 'setup'>('login')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'login') {
        await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      } else {
        await api('/api/admin/setup', { method: 'POST', body: JSON.stringify({ email, display_name: displayName, password }) })
      }
      onAuthed()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className={cardCls}>
          <h1 className="text-lg font-semibold text-fg">Admin</h1>
          <p className="mt-1 text-sm text-muted">
            {mode === 'login' ? 'Sign in to manage website content.' : 'Create the first admin account.'}
          </p>
          <form className="mt-5 space-y-3" onSubmit={submit}>
            {mode === 'setup' && (
              <div>
                <label className={labelCls} htmlFor="admin-display">
                  Display name
                </label>
                <input id="admin-display" className={inputCls} value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" />
              </div>
            )}
            <div>
              <label className={labelCls} htmlFor="admin-email">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                className={inputCls}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="admin-password">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>
            {error && <p className="rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-red-600">{error}</p>}
            <button type="submit" className={`${btnPrimary} w-full`} disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create admin account'}
            </button>
          </form>
          <button
            type="button"
            className="mt-4 w-full text-center text-xs text-muted hover:text-accent"
            onClick={() => {
              setMode(mode === 'login' ? 'setup' : 'login')
              setError(null)
            }}
          >
            {mode === 'login' ? 'First time here? Run setup' : 'Back to sign in'}
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-faint">
          <a href="/" className="hover:text-accent">
            Back to website
          </a>
        </p>
      </div>
    </div>
  )
}

function OverviewPanel() {
  const [data, setData] = useState<Json | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await api<Json>('/api/admin/analytics'))
    } catch (err) {
      setData(null)
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) return <p className="text-sm text-muted">Loading overview…</p>
  if (error || !data) {
    return (
      <div className={cardCls}>
        <p className="text-sm font-medium text-fg">Could not load overview</p>
        <p className="mt-1 text-sm text-muted">{error || 'Unknown error.'}</p>
        <p className="mt-2 text-xs text-faint">If the database is not configured, apply the D1 migrations first.</p>
        <button type="button" className={`${btnGhost} mt-4`} onClick={() => void load()}>
          Retry
        </button>
      </div>
    )
  }

  const summary = (data.summary ?? {}) as Json
  const cards = [
    { label: 'Total enquiries', value: Number(summary.total ?? 0) },
    { label: 'New', value: Number(summary.new_count ?? 0) },
    { label: 'Meetings scheduled', value: Number(summary.meetings ?? 0) },
    { label: 'Proposals sent', value: Number(summary.proposals ?? 0) },
    { label: 'Won', value: Number(summary.won ?? 0) },
    { label: 'Lost', value: Number(summary.lost ?? 0) },
  ]
  const byStatus = rowsFrom<{ lead_status: string; count: number }>(data.byStatus ?? data.by_status)
  const byService = rowsFrom<{ service: string; count: number }>(data.byService ?? data.by_service)
  const overTime = rowsFrom<{ day: string; count: number }>(data.overTime ?? data.over_time)
  const recent = rowsFrom<Json>(data.recent)
  const counts = (data.counts ?? {}) as Json

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-fg">Overview</h2>
        <button type="button" className={btnGhost} onClick={() => void load()}>
          Refresh
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <div key={card.label} className={cardCls}>
            <p className="text-xs uppercase tracking-wide text-faint">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold text-fg">{card.value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cardCls}>
          <h3 className="text-sm font-semibold text-fg">Enquiries by status</h3>
          {byStatus.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No data.</p>
          ) : (
            <table className="mt-2 w-full">
              <tbody>
                {byStatus.map((row) => (
                  <tr key={row.lead_status} className="border-b border-line last:border-0">
                    <td className={tdCls}>{row.lead_status}</td>
                    <td className={`${tdCls} text-right`}>{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className={cardCls}>
          <h3 className="text-sm font-semibold text-fg">Enquiries by service</h3>
          {byService.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No data.</p>
          ) : (
            <table className="mt-2 w-full">
              <tbody>
                {byService.map((row) => (
                  <tr key={row.service} className="border-b border-line last:border-0">
                    <td className={tdCls}>{row.service}</td>
                    <td className={`${tdCls} text-right`}>{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cardCls}>
          <h3 className="text-sm font-semibold text-fg">Enquiries over time (30 days)</h3>
          {overTime.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No enquiries in the last 30 days.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {overTime.map((row) => (
                <li key={row.day} className="flex justify-between text-sm">
                  <span className="text-muted">{row.day}</span>
                  <span className="font-medium text-fg">{row.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={cardCls}>
          <h3 className="text-sm font-semibold text-fg">Recently submitted enquiries</h3>
          {recent.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No enquiries yet.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {recent.map((row) => (
                <li key={String(row.id)} className="flex justify-between gap-4 text-sm">
                  <span>
                    {String(row.full_name ?? row.name ?? '—')} · {String(row.email ?? '')}
                  </span>
                  <span className="shrink-0 text-muted">{fmtDate(row.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted">
            Published portfolio: {String(counts.portfolio ?? 0)} · Published articles: {String(counts.articles ?? 0)}
          </p>
        </div>
      </div>
    </div>
  )
}

type Enquiry = {
  id: number
  full_name: string
  name: string
  email: string
  company: string | null
  website_url: string | null
  interest: string | null
  budget: string | null
  timeline: string | null
  message: string
  lead_status: string
  internal_notes: string | null
  follow_up_date: string | null
  archived: number
  email_notified: number
  created_at: string
}

function EnquiriesPanel() {
  const [items, setItems] = useState<Enquiry[]>([])
  const [services, setServices] = useState<string[]>([])
  const [statuses, setStatuses] = useState<string[]>(['New', 'Contacted', 'Meeting Scheduled', 'Proposal Sent', 'Won', 'Lost'])
  const [status, setStatus] = useState('')
  const [service, setService] = useState('')
  const [search, setSearch] = useState('')
  const [archived, setArchived] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (service) params.set('service', service)
    if (search.trim()) params.set('search', search.trim())
    if (archived) params.set('archived', archived)
    const q = params.toString()
    try {
      const data = await api<{ items?: Enquiry[]; services?: string[]; statuses?: string[] }>(`/api/admin/enquiries${q ? `?${q}` : ''}`)
      setItems(data.items || [])
      if (data.services?.length) setServices(data.services)
      if (data.statuses?.length) setStatuses(data.statuses)
      setError(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }, [status, service, search, archived])

  useEffect(() => {
    void load()
  }, [load])

  if (selected !== null) return <EnquiryDetail id={selected} statuses={statuses} onBack={() => setSelected(null)} />

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-fg">Enquiries</h2>
        <div className="flex gap-2">
          <button type="button" className={btnGhost} onClick={() => void load()}>
            Refresh
          </button>
          <a className={btnGhost} href="/api/admin/enquiries/export.csv" download>
            Export CSV
          </a>
        </div>
      </div>
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
        <div>
          <label className={labelCls} htmlFor="eq-status">
            Status
          </label>
          <select id="eq-status" className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="eq-service">
            Service
          </label>
          <select id="eq-service" className={inputCls} value={service} onChange={(e) => setService(e.target.value)}>
            <option value="">All</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="eq-archived">
            Archived
          </label>
          <select id="eq-archived" className={inputCls} value={archived} onChange={(e) => setArchived(e.target.value)}>
            <option value="">Active</option>
            <option value="1">Archived</option>
            <option value="all">All</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="eq-search">
            Search
          </label>
          <input id="eq-search" className={inputCls} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email, company, message…" />
        </div>
      </div>
      {error && <p className="rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-red-600">{error}</p>}
      <div className={`${cardCls} overflow-x-auto`}>
        {items.length === 0 ? (
          <p className="text-sm text-muted">No enquiries match these filters.</p>
        ) : (
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-line">
              <tr>
                <th className={thCls}>Name</th>
                <th className={thCls}>Email</th>
                <th className={thCls}>Service</th>
                <th className={thCls}>Status</th>
                <th className={thCls}>Date</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-surface-2" onClick={() => setSelected(row.id)}>
                  <td className={tdCls}>{row.full_name ?? row.name ?? '—'}</td>
                  <td className={tdCls}>{row.email}</td>
                  <td className={tdCls}>{row.interest ?? '—'}</td>
                  <td className={tdCls}>{row.lead_status}</td>
                  <td className={tdCls}>{fmtDate(row.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function EnquiryDetail({ id, statuses, onBack }: { id: number; statuses: string[]; onBack: () => void }) {
  const [item, setItem] = useState<Enquiry | null>(null)
  const [leadStatus, setLeadStatus] = useState('New')
  const [notes, setNotes] = useState('')
  const [followUp, setFollowUp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await api<{ item?: Enquiry }>(`/api/admin/enquiries/${id}`)
      const row = data.item
      if (!row) {
        setError('Enquiry not found.')
        return
      }
      setItem(row)
      setLeadStatus(row.lead_status || 'New')
      setNotes(row.internal_notes || '')
      setFollowUp(typeof row.follow_up_date === 'string' ? row.follow_up_date.slice(0, 10) : '')
    } catch (err) {
      setError((err as Error).message)
    }
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  async function patch(body: Json) {
    try {
      await api(`/api/admin/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
      setSaved(true)
      setError(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function remove() {
    if (!window.confirm('Delete this enquiry permanently?')) return
    try {
      await api(`/api/admin/enquiries/${id}`, { method: 'DELETE' })
      onBack()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (!item) {
    return (
      <div className={cardCls}>
        <p className="text-sm text-muted">{error || 'Loading…'}</p>
        <button type="button" className={`${btnGhost} mt-3`} onClick={onBack}>
          Back to enquiries
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <button type="button" className={btnGhost} onClick={onBack}>
        Back to enquiries
      </button>
      <div className={cardCls}>
        <h2 className="text-lg font-semibold text-fg">{item.full_name ?? item.name}</h2>
        <p className="mt-1 text-sm text-muted">
          {item.email} · {item.company || 'No company'} · {item.interest || 'No service'} · {fmtDate(item.created_at)}
        </p>
        {item.website_url && <p className="text-sm text-muted">Website: {item.website_url}</p>}
        <p className="text-sm text-muted">Budget: {item.budget || '—'} · Timeline: {item.timeline || '—'}</p>
        <p className="text-sm text-muted">Email notified: {Number(item.email_notified) === 1 ? 'Yes' : 'No'}</p>
        <div className="mt-4 rounded-[10px] border border-line bg-surface-2 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-faint">Challenge</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-fg">{item.message}</p>
        </div>
      </div>
      <div className={`${cardCls} space-y-3`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="d-status">
              Lead status
            </label>
            <select id="d-status" className={inputCls} value={leadStatus} onChange={(e) => setLeadStatus(e.target.value)}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="d-follow">
              Follow-up date
            </label>
            <input id="d-follow" type="date" className={inputCls} value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="d-notes">
            Internal notes
          </label>
          <textarea id="d-notes" rows={5} className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        {error && <p className="rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-red-600">{error}</p>}
        {saved && !error && <p className="text-sm text-accent">Saved.</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnPrimary} onClick={() => void patch({ lead_status: leadStatus, internal_notes: notes, follow_up_date: followUp || null })}>
            Save changes
          </button>
          <button type="button" className={btnGhost} onClick={() => void patch({ archived: Number(item.archived) === 1 ? 0 : 1 })}>
            {Number(item.archived) === 1 ? 'Unarchive' : 'Archive'}
          </button>
          <button type="button" className={btnDanger} onClick={() => void remove()}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

function GenericCmsPanel({ title, listPath, fields, boolFields }: { title: string; listPath: string; fields: Array<{ key: string; label: string; type: 'text' | 'textarea' | 'number' | 'select'; options?: string[] }>; boolFields?: string[] }) {
  const [items, setItems] = useState<Json[]>([])
  const [editing, setEditing] = useState<Json | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await api<{ items?: Json[] }>(listPath)
      setItems(data.items || [])
      setError(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }, [listPath])

  useEffect(() => {
    void load()
  }, [load])

  async function save() {
    if (!editing) return
    try {
      if (isNew) await api(listPath, { method: 'POST', body: JSON.stringify(editing) })
      else await api(`${listPath}/${String(editing.id)}`, { method: 'PATCH', body: JSON.stringify(editing) })
      setEditing(null)
      setIsNew(false)
      await load()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function toggle(row: Json) {
    const key = boolFields?.[0] || 'is_published'
    const next = Number(row[key] ?? 0) === 1 ? 0 : 1
    try {
      await api(`${listPath}/${String(row.id)}`, { method: 'PATCH', body: JSON.stringify({ [key]: next }) })
      await load()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function remove(row: Json) {
    if (!window.confirm(`Delete "${String(row.title ?? row.name ?? row.question ?? row.id)}"?`)) return
    try {
      await api(`${listPath}/${String(row.id)}`, { method: 'DELETE' })
      await load()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const nameOf = (row: Json) => String(row.title ?? row.name ?? row.question ?? `#${String(row.id)}`)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-fg">{title}</h2>
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            const blank: Json = {}
            for (const field of fields) blank[field.key] = field.type === 'number' ? 0 : ''
            if (boolFields?.length) for (const b of boolFields) blank[b] = 1
            setEditing(blank)
            setIsNew(true)
          }}
        >
          New
        </button>
      </div>
      {error && <p className="rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-red-600">{error}</p>}
      {editing ? (
        <div className={`${cardCls} space-y-3`}>
          <h3 className="text-sm font-semibold text-fg">{isNew ? 'Create' : 'Edit'}</h3>
          {fields.map((field) => (
            <div key={field.key}>
              <label className={labelCls} htmlFor={`edit-${field.key}`}>
                {field.label}
              </label>
              {field.type === 'select' ? (
                <select
                  id={`edit-${field.key}`}
                  className={inputCls}
                  value={String(editing[field.key] ?? '')}
                  onChange={(e) => setEditing({ ...editing, [field.key]: e.target.value })}
                >
                  {(field.options || []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  id={`edit-${field.key}`}
                  rows={4}
                  className={inputCls}
                  value={String(listText(editing[field.key]))}
                  onChange={(e) => setEditing({ ...editing, [field.key]: e.target.value })}
                />
              ) : (
                <input
                  id={`edit-${field.key}`}
                  type={field.type === 'number' ? 'number' : 'text'}
                  className={inputCls}
                  value={String(editing[field.key] ?? '')}
                  onChange={(e) =>
                    setEditing({ ...editing, [field.key]: field.type === 'number' ? Number(e.target.value) || 0 : e.target.value })
                  }
                />
              )}
            </div>
          ))}
          {boolFields?.map((key) => (
            <label key={key} className="flex items-center gap-2 text-sm text-fg">
              <input type="checkbox" checked={Number(editing[key] ?? 0) === 1} onChange={(e) => setEditing({ ...editing, [key]: e.target.checked ? 1 : 0 })} />
              {key}
            </label>
          ))}
          <div className="flex gap-2">
            <button type="button" className={btnPrimary} onClick={() => void save()}>
              Save
            </button>
            <button type="button" className={btnGhost} onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className={`${cardCls} overflow-x-auto`}>
          {items.length === 0 ? (
            <p className="text-sm text-muted">No records yet.</p>
          ) : (
            <table className="w-full min-w-[560px]">
              <tbody>
                {items.map((row) => (
                  <tr key={String(row.id)} className="border-b border-line last:border-0">
                    <td className={tdCls}>{nameOf(row)}</td>
                    <td className={`${tdCls} whitespace-nowrap text-right`}>
                      {boolFields && boolFields.length > 0 ? (
                        <>
                          <button type="button" className={btnGhost} onClick={() => void toggle(row)}>
                            {(() => {
                              const key = boolFields[0]
                              return Number(row[key] ?? 0) === 1 ? 'Unpublish' : 'Publish'
                            })()}
                          </button>{' '}
                        </>
                      ) : null}
                      <button type="button" className={btnGhost} onClick={() => { setEditing(row); setIsNew(false) }}>
                        Edit
                      </button>{' '}
                      <button type="button" className={btnDanger} onClick={() => void remove(row)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}

function MediaPanel() {
  const [items, setItems] = useState<Json[]>([])
  const [filename, setFilename] = useState('')
  const [dataUrl, setDataUrl] = useState('')
  const [mime, setMime] = useState('')
  const [alt, setAlt] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await api<{ items?: Json[] }>('/api/admin/media')
      setItems(data.items || [])
    } catch (err) {
      setError((err as Error).message)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function onFile(file: File | undefined) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setDataUrl(String(reader.result || ''))
      setFilename(file.name)
      setMime(file.type)
    }
    reader.readAsDataURL(file)
  }

  async function upload() {
    try {
      await api('/api/admin/media', {
        method: 'POST',
        body: JSON.stringify({ filename, mime_type: mime, data_url: dataUrl, alt_text: alt, is_public: isPublic ? 1 : 0 }),
      })
      setDataUrl('')
      setFilename('')
      setAlt('')
      await load()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function remove(id: unknown) {
    if (!window.confirm('Delete this media item?')) return
    await api(`/api/admin/media/${String(id)}`, { method: 'DELETE' })
    await load()
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-fg">Media Library</h2>
      <div className={`${cardCls} space-y-3`}>
        <div>
          <label className={labelCls} htmlFor="media-file">
            Image (PNG, JPEG, WebP, GIF, SVG — max 2 MB)
          </label>
          <input id="media-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className={inputCls} onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
        <div>
          <label className={labelCls} htmlFor="media-alt">
            Alt text
          </label>
          <input id="media-alt" className={inputCls} value={alt} onChange={(e) => setAlt(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm text-fg">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          Public (uncheck to keep private — private files are not served)
        </label>
        <button type="button" className={btnPrimary} disabled={!dataUrl} onClick={() => void upload()}>
          Upload
        </button>
      </div>
      {error && <p className="rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-red-600">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((row) => (
          <div key={String(row.id)} className={cardCls}>
            <p className="truncate text-sm font-medium text-fg">{String(row.filename ?? '')}</p>
            <p className="text-xs text-muted">
              {String(row.mime_type ?? '')} · {String(row.size_bytes ?? 0)} bytes · {Number(row.is_public ?? 0) === 1 ? 'Public' : 'Private'}
            </p>
            <p className="mt-2 text-xs text-faint">Public URL: /api/media/{String(row.id)}</p>
            <button type="button" className={`${btnDanger} mt-3`} onClick={() => void remove(row.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsPanel() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const fields: Array<[string, string]> = [
    ['company_name', 'Company name'],
    ['founder_name', 'Founder name'],
    ['founder_role', 'Founder designation'],
    ['primary_email', 'Primary email'],
    ['domain', 'Website domain'],
    ['tagline', 'Tagline'],
    ['footer_description', 'Footer description'],
    ['social_linkedin', 'LinkedIn URL'],
    ['social_x', 'X URL'],
    ['social_github', 'GitHub URL'],
    ['seo_title_default', 'SEO title (default)'],
    ['seo_description_default', 'SEO description (default)'],
  ]

  const load = useCallback(async () => {
    try {
      const data = await api<{ settings?: Record<string, string> }>('/api/admin/settings')
      setSettings(data.settings || {})
    } catch (err) {
      setError((err as Error).message)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function save() {
    try {
      await api('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(settings) })
      setSaved(true)
      setError(null)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-fg">Website Settings</h2>
      <div className={`${cardCls} space-y-3`}>
        {fields.map(([key, label]) => (
          <div key={key}>
            <label className={labelCls} htmlFor={`setting-${key}`}>
              {label}
            </label>
            <input
              id={`setting-${key}`}
              className={inputCls}
              value={settings[key] ?? ''}
              onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            />
          </div>
        ))}
        {error && <p className="rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-accent">Saved.</p>}
        <button type="button" className={btnPrimary} onClick={() => void save()}>
          Save settings
        </button>
      </div>
    </div>
  )
}

function ChangePassword({ onDone }: { onDone: (msg: string) => void }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  async function submit() {
    try {
      await api('/api/admin/change-password', { method: 'POST', body: JSON.stringify({ current, next }) })
      setCurrent('')
      setNext('')
      onDone('Password changed. Please sign in again.')
    } catch (err) {
      onDone((err as Error).message)
    }
  }
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div>
        <label className={labelCls} htmlFor="pw-current">
          Current password
        </label>
        <input id="pw-current" type="password" className={inputCls} value={current} onChange={(e) => setCurrent(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} htmlFor="pw-next">
          New password (12+ characters)
        </label>
        <input id="pw-next" type="password" className={inputCls} value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <button type="button" className={btnGhost} onClick={() => void submit()}>
        Change password
      </button>
    </div>
  )
}

type TabKey = 'overview' | 'enquiries' | 'services' | 'industries' | 'portfolio' | 'articles' | 'faqs' | 'media' | 'settings'

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'enquiries', label: 'Enquiries' },
  { key: 'services', label: 'Services' },
  { key: 'industries', label: 'Industries' },
  { key: 'portfolio', label: 'Portfolio' },
  { key: 'articles', label: 'Articles' },
  { key: 'faqs', label: 'FAQs' },
  { key: 'media', label: 'Media Library' },
  { key: 'settings', label: 'Website Settings' },
]

export function AdminApp() {
  const [admin, setAdmin] = useState<Me | null>(null)
  const [checked, setChecked] = useState(false)
  const [tab, setTab] = useState<TabKey>('overview')
  const [notice, setNotice] = useState('')

  const refreshMe = useCallback(async () => {
    try {
      const data = await api<{ admin?: Me }>('/api/admin/me')
      setAdmin(data.admin || null)
    } catch {
      setAdmin(null)
    } finally {
      setChecked(true)
    }
  }, [])

  useEffect(() => {
    void refreshMe()
  }, [refreshMe])

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Admin — KARSIT AI'
    return () => {
      document.title = previousTitle
    }
  }, [])

  async function logout() {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => null)
    setAdmin(null)
  }

  if (!checked) return <div className="flex min-h-screen items-center justify-center bg-bg"><p className="text-sm text-muted">Loading…</p></div>
  if (!admin) return <LoginView onAuthed={() => void refreshMe()} />

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-3">
          <Logo href="/" />
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted">{admin.email}</span>
            <a href="/" className={btnGhost}>
              Back to website
            </a>
            <button type="button" className={btnGhost} onClick={() => void logout()}>
              Sign out
            </button>
          </div>
        </Container>
      </header>

      <Container className="grid gap-6 py-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Admin sections" className="h-fit rounded-[14px] border border-line bg-surface p-2">
          <ul className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {TABS.map((item) => (
              <li key={item.key} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`w-full whitespace-nowrap rounded-[10px] px-3 py-2 text-left text-sm ${tab === item.key ? 'bg-accent font-medium text-white' : 'text-fg hover:bg-surface-2'}`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main>
          {notice && (
            <p className="mb-4 rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-sm text-fg">
              {notice}
              <button type="button" className="ml-3 text-accent hover:text-fg" onClick={() => setNotice('')}>
                Dismiss
              </button>
            </p>
          )}
          {tab === 'overview' && <OverviewPanel />}
          {tab === 'enquiries' && <EnquiriesPanel />}
          {tab === 'services' && (
            <GenericCmsPanel
              title="Services"
              listPath="/api/admin/services"
              boolFields={['is_published']}
              fields={[
                { key: 'title', label: 'Title', type: 'text' },
                { key: 'slug', label: 'Slug', type: 'text' },
                { key: 'short_description', label: 'Short description', type: 'textarea' },
                { key: 'full_description', label: 'Full description', type: 'textarea' },
                { key: 'icon', label: 'Icon', type: 'text' },
                { key: 'key_offerings', label: 'Key offerings (comma separated)', type: 'textarea' },
                { key: 'suitable_for', label: 'Suitable for', type: 'textarea' },
                { key: 'display_order', label: 'Display order', type: 'number' },
              ]}
            />
          )}
          {tab === 'industries' && (
            <GenericCmsPanel
              title="Industries"
              listPath="/api/admin/industries"
              boolFields={['is_published']}
              fields={[
                { key: 'name', label: 'Name', type: 'text' },
                { key: 'slug', label: 'Slug', type: 'text' },
                { key: 'description', label: 'Description', type: 'textarea' },
                { key: 'capabilities', label: 'Capabilities (comma separated)', type: 'textarea' },
                { key: 'service_slugs', label: 'Service slugs (comma separated)', type: 'textarea' },
                { key: 'display_order', label: 'Display order', type: 'number' },
              ]}
            />
          )}
          {tab === 'portfolio' && (
            <GenericCmsPanel
              title="Portfolio"
              listPath="/api/admin/portfolio"
              boolFields={['is_published']}
              fields={[
                { key: 'title', label: 'Title', type: 'text' },
                { key: 'slug', label: 'Slug', type: 'text' },
                { key: 'category', label: 'Category', type: 'text' },
                { key: 'summary', label: 'Summary', type: 'textarea' },
                { key: 'business_problem', label: 'Business problem', type: 'textarea' },
                { key: 'technical_approach', label: 'Technical approach', type: 'textarea' },
                { key: 'technologies', label: 'Technologies (comma separated)', type: 'textarea' },
                { key: 'architecture_image', label: 'Architecture image URL', type: 'text' },
                { key: 'demonstration_url', label: 'Demonstration URL', type: 'text' },
                {
                  key: 'publication_type',
                  label: 'Publication type',
                  type: 'select',
                  options: ['Technical Demonstration', 'Client Project', 'Internal Prototype'],
                },
                { key: 'display_order', label: 'Display order', type: 'number' },
              ]}
            />
          )}
          {tab === 'articles' && (
            <GenericCmsPanel
              title="Articles"
              listPath="/api/admin/articles"
              boolFields={[]}
              fields={[
                { key: 'title', label: 'Title', type: 'text' },
                { key: 'slug', label: 'Slug', type: 'text' },
                { key: 'excerpt', label: 'Excerpt', type: 'textarea' },
                { key: 'content', label: 'Content (blank line = new paragraph)', type: 'textarea' },
                { key: 'featured_image', label: 'Featured image URL', type: 'text' },
                { key: 'category', label: 'Category', type: 'text' },
                { key: 'author', label: 'Author', type: 'text' },
                { key: 'seo_title', label: 'SEO title', type: 'text' },
                { key: 'seo_description', label: 'SEO description', type: 'textarea' },
                { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Published', 'Archived'] },
              ]}
            />
          )}
          {tab === 'faqs' && (
            <GenericCmsPanel
              title="FAQs"
              listPath="/api/admin/faqs"
              boolFields={['is_published']}
              fields={[
                { key: 'question', label: 'Question', type: 'text' },
                { key: 'answer', label: 'Answer', type: 'textarea' },
                { key: 'display_order', label: 'Display order', type: 'number' },
              ]}
            />
          )}
          {tab === 'media' && <MediaPanel />}
          {tab === 'settings' && (
            <div className="space-y-4">
              <SettingsPanel />
              <div className={cardCls}>
                <h3 className="text-sm font-semibold text-fg">Change password</h3>
                <div className="mt-3">
                  <ChangePassword onDone={setNotice} />
                </div>
              </div>
            </div>
          )}
        </main>
      </Container>
    </div>
  )
}
