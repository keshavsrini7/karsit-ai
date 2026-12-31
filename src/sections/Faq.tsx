import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Mail, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'

import { mapFaqs, usePublicRows, type PublicFaqRow } from '../lib/publicData'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { brand, faq } from '../content'
import { cx } from '../lib/cx'

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const { rows } = usePublicRows<PublicFaqRow>('/api/public/faqs', [])
  const [items, setItems] = useState(faq.items)
  useEffect(() => { if (rows.length) setItems(mapFaqs(rows)) }, [rows])

  return (
    <section id="faq" className="scroll-mt-24 border-t border-line py-14 sm:py-16">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <SectionHeading eyebrow={faq.eyebrow} title={faq.title} description={faq.description} align="left" />
            <Reveal delay={0.12}>
              <a
                href={`mailto:${brand.email}`}
                className="mt-6 inline-flex items-center gap-2.5 text-[14px] font-medium text-accent transition-colors hover:text-fg"
              >
                <span className="grid size-9 place-items-center rounded-[11px] bg-accent/10 text-accent">
                  <Mail className="size-4" />
                </span>
                <span className="link-draw">{brand.email}</span>
              </a>
              <Button href={faq.cta.href} className="mt-6 w-full sm:w-auto">
                {faq.cta.label}
                <ArrowRight />
              </Button>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <ul className="depth relative divide-y divide-line rounded-card bg-surface shadow-glow">
              {items.map((item, i) => {
                const isOpen = open === i
                return (
                  <li key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="group flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-6"
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span className="shrink-0 text-[12px] font-semibold text-accent">{String(i + 1).padStart(2, '0')}</span>
                        <span className="text-[15px] font-medium leading-snug tracking-[-0.01em] text-fg sm:text-[16px]">
                          {item.q}
                        </span>
                      </span>
                      <span
                        className={cx(
                          'depth relative grid size-7 shrink-0 place-items-center rounded-[9px] text-muted transition-transform duration-300',
                          isOpen && 'rotate-45 text-accent',
                        )}
                      >
                        <Plus className="size-3.5" />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="body"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-6 pl-[3.15rem] text-[15px] leading-[1.75] text-muted sm:px-6 sm:pl-[3.65rem]">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                )
              })}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
