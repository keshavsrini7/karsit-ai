import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { splitIndustries, usePublicRows, type PublicIndustryRow } from '../lib/publicData'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { industries, services, type ContactRequest, type Industry, type ServiceKey } from '../content'

const serviceByKey = Object.fromEntries(services.items.map((item) => [item.key, item])) as Record<
  ServiceKey,
  (typeof services.items)[number]
>

function IndustryCard({
  item,
  index,
  primary,
  onContact,
}: {
  item: Industry
  index: number
  primary?: boolean
  onContact: (details: ContactRequest) => void
}) {
  const related = serviceByKey[item.related]
  return (
    <article
      className={
        primary
          ? 'depth flex h-full flex-col rounded-card bg-surface p-6 shadow-glow sm:p-7'
          : 'depth flex h-full flex-col rounded-card bg-surface p-5 shadow-glow sm:p-6'
      }
    >
      <div className="flex items-center justify-between gap-3">
        <span className="grid size-8 place-items-center rounded-[9px] bg-accent/10 text-[12px] font-semibold text-accent">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span
          className={
            primary
              ? 'rounded-full bg-accent/10 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent'
              : 'text-[10.5px] font-semibold uppercase tracking-[0.14em] text-faint'
          }
        >
          {primary ? industries.primaryLabel : 'Additional'}
        </span>
      </div>
      <h3
        className={
          primary
            ? 'mt-4 text-[21px] font-semibold tracking-[-0.02em]'
            : 'mt-3 text-[17px] font-semibold tracking-[-0.015em]'
        }
      >
        {item.name}
      </h3>
      <p className={primary ? 'mt-2 text-[15px] leading-relaxed text-muted' : 'mt-2 text-[14px] leading-relaxed text-muted'}>
        {item.detail}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {item.uses.map((use) => (
          <span
            key={use}
            className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12px] text-muted"
          >
            {use}
          </span>
        ))}
      </div>

      <div className={`mt-auto border-t border-line ${primary ? 'pt-5' : 'pt-4'}`}>
        <div className={primary ? 'flex flex-wrap items-center justify-between gap-3' : 'flex flex-col gap-3'}>
          <p className="text-[12.5px] text-muted">
            <span className="text-faint">{industries.relatedLabel}: </span>
            <a
              href={`#${related.anchor}`}
              className="font-medium text-accent underline-offset-2 transition-colors hover:text-fg hover:underline"
            >
              {related.title}
            </a>
          </p>
          <button
            type="button"
            onClick={() =>
              onContact({
                interest: related.interest,
                message: `Hi KARSIT AI,\n\nWe run a business in ${item.name.toLowerCase()}. We would like to discuss a challenge.\n\nOur challenge:\n\nWhat we want to achieve:\n\nTimeline or constraints:\n`,
              })
            }
            className={
              primary
                ? 'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-4 text-[13.5px] font-semibold text-fg transition-colors hover:border-accent/50 hover:text-accent'
                : 'inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent transition-colors hover:text-fg'
            }
          >
            Discuss Your Challenge
            <ArrowUpRight className="size-4" />
          </button>
        </div>
      </div>
    </article>
  )
}

export function Industries({ onContact }: { onContact: (details: ContactRequest) => void }) {
  const { rows } = usePublicRows<PublicIndustryRow>('/api/public/industries', [])
  const [primary, setPrimary] = useState<Industry[]>(industries.items)
  const [secondary, setSecondary] = useState<Industry[]>(industries.secondaryItems)
  useEffect(() => { if (rows.length) { const split = splitIndustries(rows); if (split.primary.length) setPrimary(split.primary); if (split.secondary.length) setSecondary(split.secondary) } }, [rows])
  return (
    <section id="industries" className="scroll-mt-24 border-t border-line py-14 sm:py-16">
      <Container>
        <SectionHeading
          eyebrow={industries.eyebrow}
          title={industries.title}
          description={industries.description}
          align="left"
        />

        {/* Primary focus sectors */}
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {primary.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.05} className="h-full">
              <IndustryCard item={item} index={i} primary onContact={onContact} />
            </Reveal>
          ))}
        </div>

        {/* Secondary sectors */}
        <div className="mt-10">
          <div className="flex items-center gap-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-faint">{industries.secondaryLabel}</p>
            <span aria-hidden className="h-px flex-1 bg-line" />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {secondary.map((item, i) => (
              <Reveal key={item.name} delay={i * 0.04} className="h-full">
                <IndustryCard item={item} index={i} onContact={onContact} />
              </Reveal>
            ))}
          </div>
          <p className="mt-4 max-w-3xl text-[13px] leading-relaxed text-muted">{industries.secondaryNote}</p>
        </div>

        <Reveal delay={0.08}>
          <div className="depth mt-8 flex flex-col gap-4 rounded-[18px] bg-surface px-5 py-4 shadow-glow sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-[15px] leading-relaxed text-muted">{industries.note}</p>
            <Button href="#contact" variant="secondary" size="sm" className="w-full sm:w-auto">
              Discuss Your Challenge
              <ArrowRight />
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
