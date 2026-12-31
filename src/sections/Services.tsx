import { ArrowUpRight, BrainCircuit, Check, Code2, Compass, ShieldCheck, Workflow } from 'lucide-react'
import { useEffect, useState } from 'react'

import { mapServices, usePublicRows, type PublicServiceRow } from '../lib/publicData'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { services, type ContactRequest, type Service, type ServiceKey } from '../content'

const icons: Record<ServiceKey, typeof Compass> = {
  consulting: Compass,
  software: Code2,
  ai: BrainCircuit,
  automation: Workflow,
  quality: ShieldCheck,
}

const titleByKey = Object.fromEntries(services.items.map((item) => [item.key, item])) as Record<
  ServiceKey,
  (typeof services.items)[number]
>

export function Services({ onContact }: { onContact: (details: ContactRequest) => void }) {
  const { rows } = usePublicRows<PublicServiceRow>('/api/public/services', [])
  const [items, setItems] = useState<Service[]>(services.items)
  useEffect(() => { if (rows.length) setItems(mapServices(rows)) }, [rows])
  const liveTitleByKey = Object.fromEntries(items.map((item) => [item.key, item])) as Record<ServiceKey, Service>
  return (
    <section id="services" className="scroll-mt-24 py-14 sm:py-16">
      <Container>
        <SectionHeading
          eyebrow={services.eyebrow}
          title={services.title}
          description={services.description}
          align="left"
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <ServiceCard key={item.key} item={item} index={i} onContact={onContact} titles={liveTitleByKey} />
          ))}
        </div>

        <Reveal delay={0.08}>
          <div className="depth mt-6 flex flex-col gap-4 rounded-[18px] bg-surface px-5 py-4 shadow-glow sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-[15px] leading-relaxed text-muted">{services.helper.text}</p>
            <Button href="#contact" variant="secondary" size="md" className="w-full shrink-0 sm:w-auto">
              Discuss Your Challenge
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

function ServiceCard({
  item,
  index,
  onContact,
  titles,
}: {
  item: Service
  index: number
  onContact: (details: ContactRequest) => void
  titles: Record<ServiceKey, Service>
}) {
  const Icon = icons[item.key]

  return (
    <Reveal delay={index * 0.06} className="h-full">
      <article
        id={item.anchor}
        className="depth flex h-full scroll-mt-28 flex-col rounded-card bg-surface p-6 shadow-glow transition-transform duration-300 hover:-translate-y-1 sm:p-7"
      >
        <div className="flex items-center justify-between">
          <span className="grid size-11 place-items-center rounded-[13px] bg-accent/10 text-accent">
            <Icon className="size-5" />
          </span>
          <span className="text-[12px] font-semibold text-faint">{String(index + 1).padStart(2, '0')}</span>
        </div>

        <h3 className="mt-4 text-[21px] font-semibold tracking-[-0.02em]">{item.title}</h3>
        <p className="mt-1.5 text-[15px] font-medium text-accent">{item.outcome}</p>
        <p className="mt-3 text-[15px] leading-[1.7] text-muted">{item.description}</p>

        <ul className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5">
          {item.deliverables.slice(0, 3).map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-[14px] leading-snug text-fg/90">
              <Check className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={2.4} />
              {point}
            </li>
          ))}
        </ul>

        <p className="mt-4 text-[14px] leading-relaxed text-muted">
          <span className="font-medium text-fg">Good for:</span> {item.goodFor}
        </p>

        <div className="mt-auto pt-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-[12.5px] text-faint">
            <span>Related:</span>
            {item.related.map((key) => (
              <a
                key={key}
                href={`#${(titles[key] ?? titleByKey[key]).anchor}`}
                className="font-medium text-muted underline-offset-2 transition-colors hover:text-accent hover:underline"
              >
                {(titles[key] ?? titleByKey[key]).title}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              onContact({
                interest: item.interest,
                message: `Hi KARSIT AI,\n\nI would like to discuss: ${item.title}.\n\nOur challenge:\n\nWhat we want to achieve:\n\nTimeline or constraints:\n`,
              })
            }
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-control border border-accent/30 bg-accent/[0.06] px-4 text-[14px] font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
          >
            Discuss Your Challenge
            <ArrowUpRight className="size-4" />
          </button>
        </div>
      </article>
    </Reveal>
  )
}
