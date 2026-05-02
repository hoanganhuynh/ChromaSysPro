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
                'flex items-center gap-2.5 rounded-lg px-3 py-2.5 transition-all focus-visible:outline-2 focus-visible:outline-[#0072f5]',
                isCurrent
                  ? 'bg-[var(--color-surface-3)] text-[var(--color-text-1)]'
                  : isComplete
                  ? 'text-[#0070f3] hover:bg-[var(--color-surface-2)]'
                  : isReachable
                  ? 'text-[var(--color-text-2)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-1)]'
                  : 'cursor-not-allowed text-[var(--color-text-3)]'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  isCurrent
                    ? 'bg-[var(--color-accent)] text-white'
                    : isComplete
                    ? 'bg-[#0070f3]/10 text-[#0070f3]'
                    : 'bg-[var(--color-surface-3)] text-[var(--color-text-3)]'
                )}
              >
                {isComplete ? <Check size={11} /> : step.n}
              </span>
              <span className="hidden sm:block">
                <span className="block text-xs font-medium leading-tight">{step.label}</span>
                <span className="hidden md:block text-[10px] opacity-60">{step.desc}</span>
              </span>
            </button>

            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'mx-1 h-px w-6',
                  completedSteps.includes(step.n) ? 'bg-[#0070f3]/30' : 'bg-[var(--color-border)]'
                )}
              />
            )}
          </div>
        )
      })}
    </nav>
  )
}
