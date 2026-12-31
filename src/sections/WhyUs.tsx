import { Compass, FileCheck, KeyRound, Target, UserCheck } from 'lucide-react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { why } from '../content'

const icons = [UserCheck, Compass, FileCheck, Target, KeyRound]

export function WhyUs() {
  return (
    <section id="why" className="scroll-mt-24 border-t border-line py-14 sm:py-16">
      <Container>
        <SectionHeading eyebrow={why.eyebrow} title={why.title} description={why.description} align="left" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {why.items.map((item, i) => {
            const Icon = icons[i]
            return (
              <Reveal key={item.title} delay={i * 0.06} className="h-full">
                <article className="depth flex h-full flex-col rounded-card bg-surface p-6 shadow-glow">
                  <span className="grid size-11 place-items-center rounded-[13px] bg-accent/10 text-accent">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.015em]">{item.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.7] text-muted">{item.detail}</p>
                </article>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
