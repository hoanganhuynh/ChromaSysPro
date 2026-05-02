import { Check } from 'lucide-react'
import { cn } from '../../lib/utils/cn'
import { useColorStore } from '../../store/useColorStore'

const STEPS = [
  { n: 1, label: 'Expand', desc: 'Build palette' },
  { n: 2, label: 'Harmonize', desc: 'Fix conflicts' },
  { n: 3, label: 'Accessibility', desc: 'Contrast check' },
  { n: 4, label: 'Roles', desc: 'Assign tokens' },
] as const

export function StepNav() {
  const currentStep = useColorStore(s => s.currentStep)
  const completedSteps = useColorStore(s => s.completedSteps)
  const palette = useColorStore(s => s.palette)
  const setStep = useColorStore(s => s.setStep)

  return (
    <nav className="flex items-center gap-0" aria-label="Progress steps" data-tour="step-nav">
      {STEPS.map((step, i) => {
        const isComplete = completedSteps.includes(step.n)
        const isCurrent = currentStep === step.n
        const isReachable = step.n === 1 || palette.length > 0

        return (
          <div key={step.n} className="flex items-center">
            <button
              onClick={() => isReachable && setStep(step.n)}
              disabled={!isReachable}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 transition-all',
                isCurrent
                  ? 'bg-[var(--color-accent-muted)] text-[var(--color-accent)]'
                  : isComplete
                  ? 'text-green-400 hover:bg-white/5'
                  : isReachable
                  ? 'text-[var(--color-text-2)] hover:bg-white/5 hover:text-[var(--color-text-1)]'
                  : 'cursor-not-allowed text-[var(--color-text-3)]'
              )}
            >
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  isCurrent
                    ? 'bg-[var(--color-accent)] text-white'
                    : isComplete
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-[var(--color-surface-3)] text-[var(--color-text-2)]'
                )}
              >
                {isComplete ? <Check size={12} /> : step.n}
              </span>
              <span className="hidden sm:block">
                <span className="block text-sm font-semibold leading-tight">{step.label}</span>
                <span className="block text-xs opacity-60">{step.desc}</span>
              </span>
            </button>

            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'mx-1 h-px w-8',
                  completedSteps.includes(step.n) ? 'bg-green-500/40' : 'bg-[var(--color-border)]'
                )}
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}
