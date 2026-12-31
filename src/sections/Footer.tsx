import { ArrowUp, Check, Copy, Mail, MapPin, UserRound } from 'lucide-react'
import { useState } from 'react'

import { Container } from '../components/Container'
import { brand, footer } from '../content'

export function Footer() {
  const [copied, setCopied] = useState(false)

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(brand.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <footer className="border-t border-line bg-surface-2/60 pb-10 pt-14">
      <Container>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.85fr_0.95fr_1.15fr]">
          <div>
            <a href="#top" aria-label="KARSIT AI — home" className="inline-block">
              <img src="/logo-full.png" alt="KARSIT AI" width={160} height={134} className="h-[72px] w-auto sm:h-[104px]" />
            </a>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-muted">{footer.blurb}</p>
            <p className="mt-2 text-[13px] text-muted">{brand.tagline}</p>
          </div>

          {footer.columns.map((column) => (
            <div key={column.title}>
              <p className="text-[13px] font-semibold text-fg">{column.title}</p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-[14px] leading-snug text-muted transition-colors hover:text-fg">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-[13px] font-semibold text-fg">{footer.emailLabel}</p>
            <ul className="mt-4 flex flex-col gap-3 text-[14px]">
              <li>
                <a
                  href={`mailto:${brand.email}`}
                  className="inline-flex items-center gap-2 text-muted transition-colors hover:text-fg"
                >
                  <Mail className="size-4 shrink-0 text-accent" />
                  {brand.email}
                </a>
              </li>
              <li className="flex items-start gap-2 text-muted">
                <UserRound className="mt-0.5 size-4 shrink-0 text-accent" />
                {brand.founder} · {brand.founderRole}
              </li>
              <li>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 rounded-[9px] border border-line bg-surface px-3 py-2 text-[12.5px] font-medium text-fg transition-colors hover:bg-raised"
                >
                  {copied ? <Check className="size-3.5 text-signal" /> : <Copy className="size-3.5" />}
                  {copied ? 'Copied' : `Copy ${brand.email}`}
                </button>
              </li>
              <li className="flex items-start gap-2 text-muted">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                {brand.location}
              </li>
            </ul>
            <p className="mt-5 text-[12px] leading-relaxed text-faint">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em]">{footer.founderLabel}</span>
              <span className="mt-1 block text-[13px] font-medium text-fg">{brand.founder}</span>
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-[12.5px] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="text-faint">{footer.legal}</p>
          <p className="text-muted">{footer.note}</p>
          <div className="flex items-center gap-5">
            <a href={footer.privacyHref} className="font-medium text-muted transition-colors hover:text-fg">
              {footer.privacyLabel}
            </a>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 font-medium text-muted transition-colors hover:text-fg"
            >
              Back to top
              <ArrowUp className="size-3.5" />
            </a>
          </div>
        </div>
      </Container>
    </footer>
  )
}
