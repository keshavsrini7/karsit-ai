import type { ReactNode } from 'react'

// Plain wrapper. Content shows right away with no scroll animation.
export function Reveal({
  children,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
  once?: boolean
}) {
  return <div className={className}>{children}</div>
}
