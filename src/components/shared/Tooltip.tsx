import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils/cn'

interface TooltipProps {
  content: string
  children: ReactNode
  placement?: 'top' | 'bottom'
  className?: string
}

export function Tooltip({ content, children, placement = 'top', className }: TooltipProps) {
  const [visible, setVisible] = useState(false)

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          className={cn(
            'pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[var(--color-surface-3)] px-2.5 py-1 text-xs text-[var(--color-text-1)] shadow-lg',
            placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}
