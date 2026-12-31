import { ArrowLeft, Mail } from 'lucide-react'
import { useEffect } from 'react'

import { Container } from '../components/Container'
import { Logo } from '../components/Logo'
import { brand, privacy } from '../content'

function setMeta(name: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('name', name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

export function PrivacyPage() {
  useEffect(() => {
    const previousTitle = document.title
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.getAttribute('content')
    document.title = `${privacy.title} — KARSIT AI`
    setMeta('description', 'How KARSIT AI collects, uses, stores and protects information shared through this website.')
    window.scrollTo(0, 0)
    return () => {
      document.title = previousTitle
      if (description) setMeta('description', description)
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
        <Container className="max-w-[860px] py-12 sm:py-16">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">{privacy.eyebrow}</p>
          <h1 className="mt-3 text-balance text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-fg sm:text-[46px]">
            {privacy.title}
          </h1>
          <p className="mt-4 max-w-3xl text-pretty text-[16px] leading-relaxed text-muted sm:text-[17px]">
            {privacy.intro}
          </p>
          <p className="mt-3 text-[13px] text-faint">Effective date: {privacy.lastUpdated}</p>

          <div className="depth mt-8 rounded-card bg-surface p-6 shadow-glow sm:p-9">
            <div className="space-y-9">
              {privacy.sections.map((section) => (
                <section key={section.title} aria-labelledby={`privacy-${section.title}`}>
                  <h2
                    id={`privacy-${section.title}`}
                    className="text-[19px] font-semibold tracking-[-0.015em] text-fg sm:text-[21px]"
                  >
                    {section.title}
                  </h2>
                  <div className="mt-3 space-y-3 text-[15px] leading-[1.75] text-muted">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                    {'bullets' in section && section.bullets && (
                      <ul className="list-disc space-y-2 pl-5 marker:text-accent">
                        {section.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                    {'closing' in section && section.closing && <p>{section.closing}</p>}
                  </div>
                </section>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-card bg-surface-2 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-semibold text-fg">Questions about this policy?</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
                Email us and mention “Privacy Request” in the subject.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <a
                href={`mailto:${brand.email}`}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-accent transition-colors hover:text-fg"
              >
                <Mail className="size-4" />
                {brand.email}
              </a>
              <p className="text-[13.5px] text-muted">
                Founder: {brand.founder} · {brand.founderRole}
              </p>
            </div>
          </div>
        </Container>
      </main>

      <footer className="border-t border-line py-8">
        <Container className="flex flex-col gap-3 text-[13px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{`© ${new Date().getFullYear()} KARSIT AI. All rights reserved.`}</p>
          <a href="/#contact" className="font-medium text-accent transition-colors hover:text-fg">
            Discuss Your Challenge
          </a>
        </Container>
      </footer>
    </div>
  )
}
