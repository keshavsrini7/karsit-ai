import { ArrowRight } from 'lucide-react'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { process } from '../content'

export function Process() {
  return (
    <section id="process" className="scroll-mt-24 border-t border-line py-14 sm:py-16">
      <Container>
        <SectionHeading eyebrow={process.eyebrow} title={process.title} description={process.description} align="left" />

        <div className="relative mt-10">
          <div
            aria-hidden
            className="absolute left-10 right-10 top-[46px] hidden h-px bg-gradient-to-r from-transparent via-line-strong to-transparent lg:block"
          />
          <ol className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {process.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.07} className="h-full">
                <li className="depth relative flex h-full flex-col rounded-card bg-surface p-6 shadow-glow">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <span className="grid size-11 place-items-center rounded-[14px] bg-accent/10 text-[15px] font-semibold text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[12px] font-medium text-faint">Step {i + 1}</span>
                  </div>

                  <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.025em]">{step.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.7] text-muted">{step.description}</p>

                  <div className="mt-auto flex items-center gap-2 border-t border-line pt-5">
                    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-faint">You get</span>
                    <span className="text-[12.5px] font-medium text-fg">{step.deliverable}</span>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal delay={0.1}>
          <div className="depth mt-5 flex flex-col gap-4 rounded-[18px] bg-surface px-5 py-4 shadow-glow sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-[13.5px] leading-relaxed text-muted">{process.note}</p>
            <Button href="#contact" variant="secondary" size="sm" className="w-full sm:w-auto">
              {process.cta}
              <ArrowRight />
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
