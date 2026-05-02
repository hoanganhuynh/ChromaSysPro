import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useColorStore } from '../../store/useColorStore'
import { TOUR_STEPS } from './tourSteps'

interface SpotRect {
  x: number
  y: number
  w: number
  h: number
}

const PAD = 10
const TOOLTIP_WIDTH = 340
const TOOLTIP_GAP = 14

function getTooltipStyle(spot: SpotRect | null, placement: string): CSSProperties {
  const centered: CSSProperties = {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: TOOLTIP_WIDTH,
  }

  if (!spot || placement === 'center') return centered

  const vp = { w: window.innerWidth, h: window.innerHeight }
  const clampX = (x: number) => Math.max(8, Math.min(vp.w - TOOLTIP_WIDTH - 8, x))
  const centeredX = clampX(spot.x + spot.w / 2 - TOOLTIP_WIDTH / 2)

  // Estimated tooltip height for overflow checks
  const EST_H = 200

  switch (placement) {
    case 'bottom': {
      const top = spot.y + spot.h + TOOLTIP_GAP
      // Not enough space below → flip to top
      if (top + EST_H > vp.h - 8) {
        const bottom = vp.h - spot.y + TOOLTIP_GAP
        return { position: 'fixed', bottom, left: centeredX, width: TOOLTIP_WIDTH }
      }
      return { position: 'fixed', top, left: centeredX, width: TOOLTIP_WIDTH }
    }
    case 'top': {
      const bottom = vp.h - spot.y + TOOLTIP_GAP
      // Not enough space above → flip to bottom
      if (spot.y - TOOLTIP_GAP - EST_H < 8) {
        const top = spot.y + spot.h + TOOLTIP_GAP
        // No room below either (element fills viewport) → center
        if (top + EST_H > vp.h - 8) return centered
        return { position: 'fixed', top, left: centeredX, width: TOOLTIP_WIDTH }
      }
      return { position: 'fixed', bottom, left: centeredX, width: TOOLTIP_WIDTH }
    }
    case 'right': {
      const left = spot.x + spot.w + TOOLTIP_GAP
      // Not enough space right → flip to bottom
      if (left + TOOLTIP_WIDTH > vp.w - 8) {
        return { position: 'fixed', top: spot.y + spot.h + TOOLTIP_GAP, left: centeredX, width: TOOLTIP_WIDTH }
      }
      return { position: 'fixed', top: Math.max(8, spot.y + spot.h / 2 - 90), left, width: TOOLTIP_WIDTH }
    }
    case 'left': {
      const left = spot.x - TOOLTIP_WIDTH - TOOLTIP_GAP
      // Not enough space left → flip to bottom (centered)
      if (left < 8) {
        const top = spot.y + spot.h + TOOLTIP_GAP
        if (top + EST_H > vp.h - 8) {
          // No room below either → center
          return centered
        }
        return { position: 'fixed', top, left: centeredX, width: TOOLTIP_WIDTH }
      }
      return { position: 'fixed', top: Math.max(8, spot.y + spot.h / 2 - 90), left, width: TOOLTIP_WIDTH }
    }
    default:
      return centered
  }
}

export function TourOverlay() {
  const tourActive = useColorStore(s => s.tourActive)
  const setTourActive = useColorStore(s => s.setTourActive)
  const setAppStep = useColorStore(s => s.setStep)
  const currentAppStep = useColorStore(s => s.currentStep)

  const [stepIndex, setStepIndex] = useState(0)
  const [spotRect, setSpotRect] = useState<SpotRect | null>(null)
  const prevAppStep = useRef<number>(currentAppStep)
  const pendingNav = useRef(false)

  const step = TOUR_STEPS[stepIndex]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === TOUR_STEPS.length - 1

  // When step changes: navigate app step, then find target element
  useEffect(() => {
    if (!tourActive) return

    const targetAppStep = step.appStep
    if (targetAppStep && targetAppStep !== prevAppStep.current) {
      prevAppStep.current = targetAppStep
      setAppStep(targetAppStep)
      pendingNav.current = true
    }

    // Delay lookup to let React re-render after navigation
    const delay = pendingNav.current ? 200 : 60
    pendingNav.current = false

    const timer = setTimeout(() => {
      if (!step.target) {
        setSpotRect(null)
        return
      }

      const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`)
      if (!el) {
        setSpotRect(null)
        return
      }

      // Scroll into view if needed
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })

      // Small additional delay for scroll to settle
      setTimeout(() => {
        const r = el.getBoundingClientRect()
        setSpotRect({
          x: r.left - PAD,
          y: r.top - PAD,
          w: r.width + PAD * 2,
          h: r.height + PAD * 2,
        })
      }, 80)
    }, delay)

    return () => clearTimeout(timer)
  }, [stepIndex, tourActive]) // eslint-disable-line react-hooks/exhaustive-deps

  // Recalculate on window resize
  useEffect(() => {
    if (!tourActive || !step.target) return
    const onResize = () => {
      const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`)
      if (!el) return
      const r = el.getBoundingClientRect()
      setSpotRect({
        x: r.left - PAD,
        y: r.top - PAD,
        w: r.width + PAD * 2,
        h: r.height + PAD * 2,
      })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [stepIndex, tourActive, step.target])

  if (!tourActive) return null

  function handleNext() {
    if (isLast) {
      handleDone()
    } else {
      setStepIndex(i => i + 1)
    }
  }

  function handleBack() {
    setStepIndex(i => Math.max(0, i - 1))
  }

  function handleSkip() {
    handleDone()
  }

  function handleDone() {
    setTourActive(false)
  }

  const tooltipStyle = getTooltipStyle(spotRect, step.placement)
  const svgW = typeof window !== 'undefined' ? window.innerWidth : 1440
  const svgH = typeof window !== 'undefined' ? window.innerHeight : 900

  return (
    <>
      {/* Dark overlay with spotlight cutout */}
      <svg
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 9990,
          pointerEvents: 'none',
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id="tour-mask">
            <rect width={svgW} height={svgH} fill="white" />
            {spotRect && (
              <rect
                x={spotRect.x}
                y={spotRect.y}
                width={spotRect.w}
                height={spotRect.h}
                rx={10}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width={svgW}
          height={svgH}
          fill="rgba(0, 0, 0, 0.5)"
          mask="url(#tour-mask)"
        />
      </svg>

      {/* Spotlight border ring with pulse */}
      {spotRect && (
        <div
          className="tour-spotlight-ring"
          style={{
            position: 'fixed',
            left: spotRect.x,
            top: spotRect.y,
            width: spotRect.w,
            height: spotRect.h,
            borderRadius: 10,
            border: '2px solid rgba(23, 23, 23, 0.8)',
            zIndex: 9991,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Transparent click-blocker so user can't interact outside tour */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9992,
          cursor: 'default',
        }}
        onClick={e => e.stopPropagation()}
      />

      {/* Tooltip card */}
      <div
        style={{ ...tooltipStyle, zIndex: 9999 }}
        className="rounded-xl bg-white card-shadow"
      >
        {/* Progress bar */}
        <div className="relative h-1 w-full overflow-hidden rounded-t-xl bg-[var(--color-border)]">
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-[var(--color-accent)] transition-all duration-500"
            style={{ width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%` }}
          />
        </div>

        <div className="p-5">
          {/* Header row */}
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-accent)] text-[10px] font-bold text-white">
                {stepIndex + 1}
              </span>
              <span className="text-[10px] text-[var(--color-text-3)]">
                / {TOUR_STEPS.length}
              </span>
            </div>
            <button
              onClick={handleSkip}
              className="shrink-0 text-[var(--color-text-3)] transition-colors hover:text-[var(--color-text-1)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
              title="Skip tour"
            >
              <X size={14} />
            </button>
          </div>

          {/* Content */}
          <h3 className="mb-2 text-sm font-semibold leading-snug text-[var(--color-text-1)]">
            {step.title}
          </h3>
          <p className="text-xs leading-relaxed text-[var(--color-text-2)]">
            {step.description}
          </p>

          {/* Navigation */}
          <div className="mt-4 flex items-center justify-between">
            {!isFirst ? (
              <button
                onClick={handleBack}
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--color-text-2)] transition-colors hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-1)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
              >
                <ChevronLeft size={14} />
                Back
              </button>
            ) : (
              <button
                onClick={handleSkip}
                className="text-xs text-[var(--color-text-3)] transition-colors hover:text-[var(--color-text-2)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
              >
                Skip
              </button>
            )}

            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
            >
              {isLast ? (
                'Done'
              ) : (
                <>
                  Next
                  <ChevronRight size={14} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
