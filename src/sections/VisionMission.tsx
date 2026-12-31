import { Check } from 'lucide-react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { vision } from '../content'

export function VisionMission() {
  return (
    <section id="vision" className="scroll-mt-24 border-t border-line bg-surface-2/60 py-14 sm:py-16">
      <Container>
        <SectionHeading eyebrow={vision.eyebrow} title={vision.title} description={vision.description} align="left" />

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <Reveal className="h-full">
            <article className="depth flex h-full flex-col rounded-card bg-surface p-7 shadow-glow sm:p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">{vision.visionTitle}</p>
              <p className="mt-4 text-pretty text-[20px] font-medium leading-relaxed tracking-[-0.015em] sm:text-[22px]">
                {vision.visionText}
              </p>
            </article>
          </Reveal>

          <Reveal delay={0.08} className="h-full">
            <article className="depth flex h-full flex-col rounded-card bg-surface p-7 shadow-glow sm:p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">{vision.missionTitle}</p>
              <ul className="mt-5 flex flex-col gap-5">
                {vision.missionPoints.map((point) => (
                  <li key={point.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                      <Check className="size-3.5" strokeWidth={2.6} />
                    </span>
                    <span>
                      <span className="block text-[15px] font-medium text-fg">{point.title}</span>
                      <span className="mt-1 block text-[14px] leading-relaxed text-muted">{point.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
