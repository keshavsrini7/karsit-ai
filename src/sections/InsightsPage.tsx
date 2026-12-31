import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Container } from '../components/Container'
import { Logo } from '../components/Logo'
import { fetchJson } from '../lib/publicData'
import { brand, insights } from '../content'

type Article = {
  id: number
  title: string
  slug: string
  excerpt: string
  featured_image: string
  category: string
  author: string
  published_at: string | null
  created_at: string
}

function fmtDate(value: string | null, fallback: string) {
  const raw = value || fallback
  if (!raw) return ''
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return raw.slice(0, 10)
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function InsightsPage() {
  const [items, setItems] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const previousTitle = document.title
    document.title = `Insights — ${brand.name}`
    window.scrollTo(0, 0)
    fetchJson<{ items?: Article[] }>('/api/public/articles')
      .then((json) => {
        if (Array.isArray(json.items)) setItems(json.items)
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Logo href="/" />
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-[10px] px-3 py-2 text-[13.5px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <ArrowLeft className="size-4" />
            Back to website
          </a>
        </Container>
      </header>

      <main>
        <Container className="max-w-[980px] py-12 sm:py-16">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">{insights.eyebrow}</p>
          <h1 className="mt-3 text-balance text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-fg sm:text-[46px]">
            {insights.title}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[16px] leading-relaxed text-muted sm:text-[17px]">
            {insights.description}
          </p>

          <div className="mt-10">
            {loading ? (
              <p className="text-[14px] text-muted">Loading articles…</p>
            ) : items.length === 0 ? (
              <div className="depth rounded-card bg-surface p-8 shadow-glow">
                <p className="text-[15px] text-muted">{insights.empty}</p>
                <a
                  href={`mailto:${brand.email}`}
                  className="mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-accent transition-colors hover:text-fg"
                >
                  Email {brand.email}
                  <ArrowRight className="size-4" />
                </a>
              </div>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2">
                {items.map((article) => (
                  <li key={article.id}>
                    <a
                      href={`/insights/${article.slug}`}
                      className="depth flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-glow transition-transform duration-300 hover:-translate-y-1"
                    >
                      {article.featured_image ? (
                        <span className="block h-44 w-full overflow-hidden bg-surface-2">
                          <img src={article.featured_image} alt={article.title} loading="lazy" className="size-full object-cover" />
                        </span>
                      ) : null}
                      <span className="flex flex-1 flex-col p-6">
                        <span className="flex items-center gap-3 text-[12px] text-faint">
                          <span className="font-semibold uppercase tracking-[0.12em] text-accent">{article.category}</span>
                          <span>{fmtDate(article.published_at, article.created_at)}</span>
                        </span>
                        <span className="mt-2 block text-[19px] font-semibold leading-snug tracking-[-0.015em] text-fg">
                          {article.title}
                        </span>
                        {article.excerpt ? (
                          <span className="mt-2 block text-[14px] leading-relaxed text-muted">{article.excerpt}</span>
                        ) : null}
                        <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-accent">
                          {insights.readMore}
                          <ArrowRight className="size-4" />
                        </span>
                        <span className="mt-3 block text-[12.5px] text-faint">By {article.author}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Container>
      </main>

      <footer className="border-t border-line py-8">
        <Container className="flex flex-col gap-3 text-[13px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{`© ${new Date().getFullYear()} ${brand.name}. All rights reserved.`}</p>
          <a href="/#contact" className="font-medium text-accent transition-colors hover:text-fg">
            Discuss Your Challenge
          </a>
        </Container>
      </footer>
    </div>
  )
}
