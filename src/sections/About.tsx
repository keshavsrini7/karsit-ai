import { Mail, MapPin, UserRound } from 'lucide-react'
import { useState } from 'react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { about, brand } from '../content'

function FounderPortrait() {
  const [photo, setPhoto] = useState(brand.founderPhoto || null)

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0d2138]">
      {photo ? (
        <img
          src={photo}
          alt={about.founderCard.photoAlt}
          className="size-full object-cover object-center"
          onError={() => setPhoto(null)}
        />
      ) : (
        <div
          role="img"
          aria-label={`${about.founderCard.photoAlt} — photograph placeholder`}
          className="relative flex size-full flex-col items-center justify-center bg-[radial-gradient(120%_90%_at_20%_0%,rgb(22_99_199/0.55),transparent_60%),linear-gradient(150deg,#0d2138_0%,#0a1a2f_60%,#102a48_100%)]"
        >
          <div aria-hidden className="grid-bg absolute inset-0 opacity-30" />
          <span className="relative grid size-28 place-items-center rounded-full border border-white/20 bg-white/[0.06] text-[38px] font-semibold tracking-[0.04em] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]">
            {about.founderCard.monogram}
          </span>
          <span className="relative mt-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/70">
            {about.founderCard.eyebrow}
          </span>
        </div>
      )}
      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
        <span className="size-1.5 rounded-full bg-signal" />
        {brand.name}
      </span>
    </div>
  )
}

export function About() {
  return (
    <section id="about" className="scroll-mt-24 border-t border-line py-14 sm:py-16">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
          <div className="min-w-0">
            {/* Founder profile card */}
            <Reveal>
              <figure className="depth relative mx-auto max-w-[340px] overflow-hidden rounded-card bg-surface shadow-glow lg:mx-0">
                <FounderPortrait />
                <figcaption className="p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                    {about.founderCard.eyebrow}
                  </p>
                  <p className="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-fg">{brand.founder}</p>
                  <p className="mt-1 text-[14px] font-medium text-accent">{brand.founderRole}</p>
                  <p className="mt-3 border-t border-line pt-3 text-[14px] leading-relaxed text-muted">
                    {about.founderCard.note}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
            <Reveal delay={0.08}>
              <dl className="mt-6 grid gap-4 text-[14px] sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-faint">
                      {about.facts.locationLabel}
                    </dt>
                    <dd className="mt-0.5 text-fg">{brand.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-accent" />
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-faint">
                      {about.facts.leadershipLabel}
                    </dt>
                    <dd className="mt-0.5 text-fg">
                      {brand.founder} · {brand.founderRole}
                    </dd>
                  </div>
                </div>
              </dl>
            </Reveal>
          </div>

          <div className="min-w-0">
            <SectionHeading eyebrow={about.eyebrow} title={about.title} align="left" />
            <Reveal delay={0.1} className="mt-5 space-y-4 text-pretty text-[16px] leading-[1.75] text-muted sm:text-[17px]">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 28)}>{paragraph}</p>
              ))}
            </Reveal>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {about.points.map((point, i) => (
                <Reveal key={point.title} delay={0.1 + i * 0.06} className="h-full">
                  <article className="depth flex h-full flex-col rounded-card bg-surface p-5 shadow-glow">
                    <span className="grid size-9 place-items-center rounded-[10px] bg-accent/10 text-[13px] font-semibold text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-4 text-[15.5px] font-semibold tracking-[-0.01em]">{point.title}</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{point.detail}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.16}>
              <div className="mt-7 flex flex-col gap-3 border-t border-line pt-6 text-[14px] sm:flex-row sm:flex-wrap sm:gap-x-8">
                <a
                  href={`mailto:${brand.email}`}
                  className="inline-flex items-center gap-2 font-medium text-fg transition-colors hover:text-accent"
                >
                  <Mail className="size-4 shrink-0 text-accent" />
                  {brand.email}
                </a>
                <span className="inline-flex items-center gap-2 text-muted">
                  <UserRound className="size-4 shrink-0 text-accent" />
                  {brand.founder} · {brand.founderRole}
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  )
}
