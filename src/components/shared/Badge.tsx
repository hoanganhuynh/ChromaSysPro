import { cn } from '../../lib/utils/cn'

type BadgeVariant = 'pass' | 'fail' | 'aa' | 'aaa' | 'warning' | 'neutral'

interface BadgeProps {
  variant: BadgeVariant
  label: string
  className?: string
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  pass: 'bg-green-500/15 text-green-400 border-green-500/30',
  fail: 'bg-red-500/15 text-red-400 border-red-500/30',
  aa: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  aaa: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  warning: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  neutral: 'bg-white/8 text-[var(--color-text-2)] border-white/10',
}

export function Badge({ variant, label, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider',
        VARIANT_STYLES[variant],
        className
      )}
    >
      {label}
    </span>
  )
}
