import { ArrowRight, Check, Mail, MapPin } from 'lucide-react'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { brand, hero, services } from '../content'

function FadeIn({ delay = 0, children, className }: { delay?: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={`soft-in ${className ?? ''}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-line bg-surface-2/60">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_420px_at_85%_-10%,rgb(22_99_199/0.1),transparent)]"
      />
      <Container className="relative pb-16 pt-32 sm:pb-24 sm:pt-44">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <FadeIn>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12.5px] font-medium text-fg">
                <span className="size-2 rounded-full bg-signal" />
                {hero.badge}
              </p>
            </FadeIn>

            <FadeIn delay={80}>
              <h1 className="mt-6 text-balance text-[42px] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-[58px] lg:text-[64px]">
                {hero.title}
              </h1>
            </FadeIn>

            <FadeIn delay={160}>
              <p className="mt-5 max-w-xl text-pretty text-[17px] leading-relaxed text-muted sm:text-[18px]">
                {hero.description}
              </p>
            </FadeIn>

            <FadeIn delay={240}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href={hero.primary.href} size="lg" className="w-full sm:w-auto">
                  {hero.primary.label}
                  <ArrowRight />
                </Button>
                <Button href={hero.secondary.href} size="lg" variant="secondary" className="w-full sm:w-auto">
                  {hero.secondary.label}
                </Button>
              </div>
            </FadeIn>

            <FadeIn delay={320}>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                {hero.points.map((point) => (
                  <li key={point} className="flex items-center gap-1.5 text-[13.5px] text-muted">
                    <Check className="size-4 shrink-0 text-accent" strokeWidth={2.4} />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-5 text-[13.5px] text-muted">
                <a href={`mailto:${brand.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-fg">
                  <Mail className="size-4 text-accent" />
                  {brand.email}
                </a>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="size-4 text-accent" />
                  {brand.location}
                </span>
              </div>
            </FadeIn>
          </div>

          {/* Services summary card */}
          <FadeIn delay={200} className="min-w-0">
            <div className="depth relative overflow-hidden rounded-card bg-surface p-6 shadow-glow sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[15px] font-semibold tracking-[-0.01em]">{hero.card.title}</p>
                <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-medium text-accent">
                  {hero.card.badge}
                </span>
              </div>
              <ul className="mt-5 divide-y divide-line">
                {services.items.map((item, i) => (
                  <li key={item.key}>
                    <a href={`#${item.anchor}`} className="group flex items-center gap-3.5 py-3.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-surface-2 text-[13px] font-semibold text-accent">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="block min-w-0 flex-1">
                        <span className="block text-[14.5px] font-medium text-fg">{item.title}</span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">{item.outcome}</span>
                      </span>
                      <ArrowRight className="ml-auto size-4 shrink-0 text-faint transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-[12px] bg-surface-2 px-4 py-3 text-[12.5px] leading-relaxed text-muted">
                {hero.card.footnote}
              </p>
            </div>
          </FadeIn>
        </div>
      </Container>
    </section>
  )
}
