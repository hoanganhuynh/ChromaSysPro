import { cn } from '../../lib/utils/cn'

type BadgeVariant = 'pass' | 'fail' | 'aa' | 'aaa' | 'warning' | 'neutral'

interface BadgeProps {
  variant: BadgeVariant
  label: string
  className?: string
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  pass: 'bg-[#f0fdf4] text-[#0070f3]',
  fail: 'bg-[#fff1f2] text-[#e00]',
  aa: 'bg-[#ebf5ff] text-[#0068d6]',
  aaa: 'bg-[#f5f3ff] text-[#7928ca]',
  warning: 'bg-[#fffbeb] text-[#d97706]',
  neutral: 'bg-[var(--color-surface-3)] text-[var(--color-text-2)]',
}

export function Badge({ variant, label, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
        VARIANT_STYLES[variant],
        className
      )}
    >
      {label}
    </span>
  )
}
