import { cx } from '../lib/cx'
import { Reveal } from './Reveal'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
}: {
  eyebrow?: string
  title: string
  description?: string
  align?: 'center' | 'left'
  className?: string
}) {
  return (
    <Reveal className={cx('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-accent">{eyebrow}</p>
      )}
      <h2 className="text-balance text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[42px] lg:text-[46px]">
        {title}
      </h2>
      {description && (
        <p className={cx('mt-4 text-pretty text-[16px] leading-relaxed text-muted sm:text-[17px]', align === 'center' && 'mx-auto max-w-2xl')}>
          {description}
        </p>
      )}
    </Reveal>
  )
}
