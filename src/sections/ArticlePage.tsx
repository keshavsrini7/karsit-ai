import { ArrowLeft } from 'lucide-react'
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
  content: string
  featured_image: string
  category: string
  author: string
  seo_title: string
  seo_description: string
  published_at: string | null
  created_at: string
}

function fmtDate(value: string | null, fallback: string) {
  const raw = value || fallback
  if (!raw) return ''
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return raw.slice(0, 10)
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
}

export function ArticlePage({ slug }: { slug: string }) {
  const [article, setArticle] = useState<Article | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const previousTitle = document.title
    window.scrollTo(0, 0)
    fetchJson<{ item?: Article }>(`/api/public/articles/${encodeURIComponent(slug)}`)
      .then((json) => {
        if (json.item) {
          setArticle(json.item)
          document.title = `${json.item.seo_title || json.item.title} — ${brand.name}`
        } else {
          setNotFound(true)
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
    return () => {
      document.title = previousTitle
    }
  }, [slug])

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Logo href="/" />
          <a
            href="/insights"
            className="inline-flex items-center gap-2 rounded-[10px] px-3 py-2 text-[13.5px] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <ArrowLeft className="size-4" />
            {insights.back}
          </a>
        </Container>
      </header>

      <main>
        <Container className="max-w-[820px] py-12 sm:py-16">
          {loading ? (
            <p className="text-[14px] text-muted">Loading article…</p>
          ) : notFound || !article ? (
            <div className="depth rounded-card bg-surface p-8 shadow-glow">
              <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-fg">Article not found.</h1>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                This article may have been moved or unpublished. Email{' '}
                <a href={`mailto:${brand.email}`} className="font-medium text-accent hover:text-fg">
                  {brand.email}
                </a>{' '}
                if you were expecting to see it.
              </p>
              <a
                href="/insights"
                className="mt-5 inline-flex items-center gap-2 text-[14px] font-medium text-accent transition-colors hover:text-fg"
              >
                <ArrowLeft className="size-4" />
                {insights.back}
              </a>
            </div>
          ) : (
            <article>
              <p className="flex flex-wrap items-center gap-3 text-[12.5px] text-faint">
                <span className="font-semibold uppercase tracking-[0.14em] text-accent">{article.category}</span>
                <span>{fmtDate(article.published_at, article.created_at)}</span>
                <span>By {article.author}</span>
              </p>
              <h1 className="mt-3 text-balance text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-fg sm:text-[44px]">
                {article.title}
              </h1>
              {article.excerpt ? (
                <p className="mt-4 text-pretty text-[17px] leading-relaxed text-muted">{article.excerpt}</p>
              ) : null}
              {article.featured_image ? (
                <div className="depth mt-8 overflow-hidden rounded-card bg-surface shadow-glow">
                  <img src={article.featured_image} alt={article.title} className="w-full object-cover" loading="lazy" />
                </div>
              ) : null}
              <div className="depth mt-8 space-y-5 rounded-card bg-surface p-6 shadow-glow sm:p-9">
                {article.content
                  .replace(/\\n/g, '\n')
                  .split(/\n\s*\n/)
                  .map(
                  (paragraph, i) =>
                    paragraph.trim() && (
                      <p key={i} className="whitespace-pre-wrap text-[15.5px] leading-[1.8] text-muted">
                        {paragraph.trim()}
                      </p>
                    ),
                )}
              </div>
              <div className="mt-8">
                <a
                  href="/#contact"
                  className="inline-flex h-11 items-center justify-center rounded-control bg-accent px-5 text-[14px] font-semibold text-white transition-colors hover:bg-accent/90"
                >
                  Discuss Your Challenge
                </a>
              </div>
            </article>
          )}
        </Container>
      </main>

      <footer className="border-t border-line py-8">
        <Container className="flex flex-col gap-3 text-[13px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{`© ${new Date().getFullYear()} ${brand.name}. All rights reserved.`}</p>
          <a href="/insights" className="font-medium text-accent transition-colors hover:text-fg">
            {insights.back}
          </a>
        </Container>
      </footer>
    </div>
  )
}
