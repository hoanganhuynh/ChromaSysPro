import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '../../lib/utils/cn'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'ghost' | 'surface' | 'accent'
  label: string
}

const SIZE_STYLES = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
}

const VARIANT_STYLES = {
  ghost: 'hover:bg-white/8 text-[var(--color-text-2)] hover:text-[var(--color-text-1)]',
  surface: 'bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-1)] border border-[var(--color-border)]',
  accent: 'bg-[var(--color-accent-muted)] hover:bg-[var(--color-accent)] text-[var(--color-accent)] hover:text-white',
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ size = 'md', variant = 'ghost', label, className, children, ...props }, ref) => (
    <button
      ref={ref}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] disabled:opacity-40',
        SIZE_STYLES[size],
        VARIANT_STYLES[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
)
IconButton.displayName = 'IconButton'
