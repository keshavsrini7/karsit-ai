import { useEffect, useState } from 'react'

import {
  capabilities as staticCapabilities,
  faq as staticFaq,
  industries as staticIndustries,
  services as staticServices,
  type Capability,
  type CapabilityKey,
  type Industry,
  type Service,
  type ServiceKey,
} from '../content'

export async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: 'same-origin' })
  if (!res.ok) throw new Error(`Request failed (${res.status}): ${url}`)
  return (await res.json()) as T
}

/** Load public rows; fall back to static content on any error or empty result. */
export function usePublicRows<T>(url: string, fallback: T[]): { rows: T[]; loading: boolean } {
  const [rows, setRows] = useState<T[]>(fallback)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let alive = true
    fetchJson<{ items?: T[] }>(url)
      .then((json) => {
        if (!alive) return
        if (Array.isArray(json.items) && json.items.length > 0) setRows(json.items)
      })
      .catch(() => {
        // keep static fallback
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [url])
  return { rows, loading }
}

function parseList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v)).filter(Boolean)
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) return parsed.map((v) => String(v)).filter(Boolean)
    } catch {
      return value.split(',').map((v) => v.trim()).filter(Boolean)
    }
  }
  return []
}

const SLUG_TO_KEY: Record<string, ServiceKey> = {
  'technology-consulting': 'consulting',
  'software-engineering': 'software',
  'ai-machine-learning': 'ai',
  'workflow-automation': 'automation',
  'software-quality-security': 'quality',
}

export type PublicServiceRow = {
  id: number
  title: string
  slug: string
  short_description: string
  full_description: string
  icon: string
  key_offerings: string
  suitable_for: string
  display_order: number
  is_published: number
}

export function toService(row: PublicServiceRow): Service {
  const key: ServiceKey = SLUG_TO_KEY[row.slug] || 'software'
  const relatedStatic = staticServices.items.find((s) => s.key === key)
  const anchor = relatedStatic?.anchor || `service-${row.slug}`
  return {
    key,
    anchor,
    title: row.title,
    outcome: row.short_description || relatedStatic?.outcome || '',
    description: row.full_description || row.short_description || '',
    deliverables: parseList(row.key_offerings).length ? parseList(row.key_offerings) : relatedStatic?.deliverables || [],
    goodFor: row.suitable_for || relatedStatic?.goodFor || '',
    related: relatedStatic?.related || [],
    interest: row.title,
  }
}

export function mapServices(rows: PublicServiceRow[]): Service[] {
  return rows.map(toService)
}

export type PublicPortfolioRow = {
  id: number
  title: string
  slug: string
  summary: string
  business_problem: string
  technical_approach: string
  technologies: string
}

const SLUG_TO_KIND: Record<string, CapabilityKey> = {
  'security-finding-intelligence': 'security',
  'private-offline-ai-systems': 'offline',
  'document-intelligence': 'documents',
  'computer-vision-image-processing': 'vision',
}

export function toCapability(row: PublicPortfolioRow): Capability {
  return {
    key: SLUG_TO_KIND[row.slug] || 'security',
    title: row.title,
    problem: row.business_problem || row.summary || '',
    approach: row.technical_approach || '',
    areas: parseList(row.technologies),
  }
}

export function mapCapabilities(rows: PublicPortfolioRow[]): Capability[] {
  return rows.map(toCapability)
}

export type PublicIndustryRow = {
  id: number
  name: string
  slug: string
  description: string
  capabilities: string
  service_slugs: string
  is_primary: number
}

export function splitIndustries(rows: PublicIndustryRow[]): { primary: Industry[]; secondary: Industry[] } {
  const primary: Industry[] = []
  const secondary: Industry[] = []
  for (const row of rows) {
    const slugs = parseList(row.service_slugs)
    const firstSlug = slugs[0] || 'software-engineering'
    const related: ServiceKey = SLUG_TO_KEY[firstSlug] || 'software'
    const item: Industry = {
      name: row.name,
      detail: row.description,
      uses: parseList(row.capabilities),
      related,
    }
    if (Number(row.is_primary) === 1) primary.push(item)
    else secondary.push(item)
  }
  return { primary, secondary }
}

export type PublicFaqRow = {
  id: number
  question: string
  answer: string
}

export function mapFaqs(rows: PublicFaqRow[]): Array<{ q: string; a: string }> {
  return rows.map((r) => ({ q: r.question, a: r.answer }))
}

export const staticFallbacks = {
  services: staticServices.items,
  capabilities: staticCapabilities.items,
  primaryIndustries: staticIndustries.items,
  secondaryIndustries: staticIndustries.secondaryItems,
  faqs: staticFaq.items,
}
