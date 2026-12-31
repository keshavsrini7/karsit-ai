import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { mapCapabilities, usePublicRows, type PublicPortfolioRow } from '../lib/publicData'

import { CapabilityDiagram } from '../components/CapabilityDiagram'
import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { capabilities, type ContactRequest } from '../content'

export function Capabilities({ onContact }: { onContact: (details: ContactRequest) => void }) {
  const { rows } = usePublicRows<PublicPortfolioRow>('/api/public/portfolio', [])
  const [items, setItems] = useState(capabilities.items)
  useEffect(() => { if (rows.length) setItems(mapCapabilities(rows)) }, [rows])
  return (
    <section id="capabilities" className="scroll-mt-24 border-t border-line bg-surface-2/60 py-14 sm:py-16">
      <Container>
        <SectionHeading
          eyebrow={capabilities.eyebrow}
          title={capabilities.title}
          description={capabilities.description}
          align="left"
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {items.map((item, i) => (
            <Reveal key={item.key} delay={i * 0.06} className="h-full">
              <article className="depth flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-glow">
                {/* Sample architecture illustration */}
                <div className="relative shrink-0 border-b border-line bg-[#f7f9fc] p-4 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                      Sample architecture
                    </span>
                    <span className="rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent">
                      {capabilities.badge}
                    </span>
                  </div>
                  <div className="mt-3 h-[170px] w-full sm:h-[190px]">
                    <CapabilityDiagram kind={item.key} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="text-[21px] font-semibold tracking-[-0.025em]">{item.title}</h3>

                  <dl className="mt-4 space-y-4">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                        {capabilities.labels.problem}
                      </dt>
                      <dd className="mt-1.5 text-[15px] leading-relaxed text-muted">{item.problem}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                        {capabilities.labels.approach}
                      </dt>
                      <dd className="mt-1.5 text-[15px] leading-relaxed text-muted">{item.approach}</dd>
                    </div>
                  </dl>

                  <div className="mt-auto border-t border-line pt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                      {capabilities.labels.areas}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.areas.map((area) => (
                        <span
                          key={area}
                          className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[12.5px] text-fg/90"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.08}>
          <div className="mt-6 flex flex-col gap-4">
            <p className="max-w-3xl text-[13.5px] leading-relaxed text-muted">{capabilities.note}</p>
            <div className="depth flex flex-col gap-4 rounded-[18px] bg-surface px-5 py-4 shadow-glow sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[15px] leading-relaxed text-muted">
                {capabilities.helper} <span className="text-fg">Tell us the problem, not the technology.</span>
              </p>
              <Button
                size="md"
                className="w-full sm:w-auto"
                onClick={() =>
                  onContact({
                    interest: 'Not sure yet',
                    message:
                      'Hi KARSIT AI,\n\nI would like to discuss a technical problem.\n\nOur challenge:\n\nWhat we want to achieve:\n\nTimeline:\n',
                  })
                }
              >
                {capabilities.cta}
                <ArrowUpRight />
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
