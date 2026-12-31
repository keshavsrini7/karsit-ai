import { brand } from '../content'
import { cx } from '../lib/cx'

export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src="/logo-mark.png"
      alt=""
      aria-hidden
      width={44}
      height={35}
      className={cx('h-9 w-auto shrink-0', className)}
    />
  )
}

export function Logo({ className, onClick, href = '#top' }: { className?: string; onClick?: () => void; href?: string }) {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-label={`${brand.name} — home`}
      className={cx('inline-flex items-center gap-2.5 text-fg', className)}
    >
      <LogoMark />
      <span className="flex items-baseline text-[18px] font-semibold tracking-[0.01em]">
        KARSIT
        <span className="ml-1.5 text-[13px] font-semibold tracking-[0.16em] text-accent">AI</span>
      </span>
    </a>
  )
}
