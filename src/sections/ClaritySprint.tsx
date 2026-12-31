import { ArrowUpRight, Check } from 'lucide-react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { sprint, type ContactRequest } from '../content'

export function ClaritySprint({ onContact }: { onContact: (details: ContactRequest) => void }) {
  return (
    <section id="sprint" className="scroll-mt-24 border-t border-line py-14 sm:py-16">
      <Container>
        <Reveal>
          <div className="depth relative overflow-hidden rounded-[28px] bg-[#0a1a2f] p-6 text-white shadow-glow sm:p-10 lg:p-12">
            {/* Backdrop */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute -right-24 -top-28 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.5),transparent)] blur-2xl" />
              <div className="absolute -bottom-36 -left-24 size-[360px] rounded-full bg-[radial-gradient(closest-side,rgb(22_99_199/0.35),transparent)] blur-2xl" />
              <div className="grid-bg absolute inset-0 opacity-[0.14]" />
            </div>

            <div className="relative">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
                  <span className="size-1.5 rounded-full bg-[#6db3ff]" />
                  {sprint.eyebrow}
                </span>
              </div>

              <h2 className="mt-5 text-balance text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[40px]">
                {sprint.title}
              </h2>
              <p className="mt-3 max-w-2xl text-balance text-[20px] font-medium leading-snug tracking-[-0.015em] text-[#a9cdff] sm:text-[26px]">
                {sprint.headline}
              </p>
              <p className="mt-4 max-w-3xl text-pretty text-[16px] leading-[1.75] text-white/72 sm:text-[17px]">
                {sprint.description}
              </p>

              <div className="mt-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
                  {sprint.deliverablesTitle}
                </p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {sprint.deliverables.map((item, i) => (
                    <li
                      key={item.title}
                      className="rounded-[16px] border border-white/12 bg-white/[0.045] p-4 sm:p-5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#6db3ff]/15 text-[#a9cdff]">
                          <Check className="size-3.5" strokeWidth={2.6} />
                        </span>
                        <span className="text-[11px] font-semibold tracking-[0.14em] text-white/45">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="mt-3 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-white">
                        {item.title}.
                      </p>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/65">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-col gap-4 border-t border-white/12 pt-7 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => onContact({ interest: sprint.interest, message: sprint.message })}
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-control bg-white px-6 text-[15px] font-semibold text-[#0a1a2f] shadow-[0_12px_28px_-14px_rgb(0_0_0/0.6)] transition-[background-color,transform] duration-200 hover:bg-[#dbeafe] active:scale-[0.985]"
                >
                  {sprint.cta}
                  <ArrowUpRight className="size-4" />
                </button>
                <p className="max-w-md text-[13px] leading-relaxed text-white/55">{sprint.note}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
