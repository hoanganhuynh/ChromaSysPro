import { useEffect, useState } from 'react'
import { RefreshCw, ChevronRight, Eye } from 'lucide-react'
import { useColorStore } from '../../store/useColorStore'
import { Badge } from '../shared/Badge'
import type { ContrastResult } from '../../types/a11y'
import type { PaletteColor, VisionMode } from '../../types/color'
import { simulateColorBlindness } from '../../lib/colorBlindness/matrices'
import { injectSVGFilters } from '../../lib/colorBlindness/filters'
import { getAPCALabel } from '../../lib/a11y/apca'

const VISION_MODES: { value: VisionMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'protanopia', label: 'Protanopia' },
  { value: 'deuteranopia', label: 'Deuteranopia' },
  { value: 'tritanopia', label: 'Tritanopia' },
  { value: 'achromatopsia', label: 'Greyscale' },
]

function ContrastCell({
  result,
  fg,
  bg,
  mode,
  visionMode,
  onClick,
  isSelected,
}: {
  result: ContrastResult | undefined
  fg: PaletteColor
  bg: PaletteColor
  mode: 'wcag' | 'apca'
  visionMode: VisionMode
  onClick: () => void
  isSelected: boolean
}) {
  if (!result) {
    return (
      <td className="border border-[var(--color-border-subtle)] bg-[var(--color-surface-3)] p-1 text-center">
        <div className="h-12 w-12" />
      </td>
    )
  }

  const simFg = simulateColorBlindness(fg.hex, visionMode)
  const simBg = simulateColorBlindness(bg.hex, visionMode)
  const passes = mode === 'wcag' ? result.wcagAA : result.apcaPass
  const label = mode === 'wcag'
    ? result.wcagLevel === 'fail' ? 'fail' : result.wcagLevel
    : getAPCALabel(result.apcaLc)
  const value = mode === 'wcag'
    ? result.wcagRatio.toFixed(1) + ':1'
    : Math.abs(result.apcaLc).toFixed(0) + ' Lc'

  return (
    <td
      className={`cursor-pointer border border-[var(--color-border-subtle)] p-1 transition-all hover:scale-105 hover:z-10 relative ${
        isSelected ? 'ring-2 ring-[var(--color-accent)] z-20' : ''
      }`}
      onClick={onClick}
    >
      <div
        className="flex h-12 w-12 flex-col items-center justify-center rounded gap-0.5"
        style={{ backgroundColor: simBg, color: simFg }}
      >
        <span className="text-[9px] font-bold leading-none">
          {value}
        </span>
        <span
          className={`rounded px-1 text-[8px] font-semibold ${
            passes ? 'bg-green-500/30' : 'bg-red-500/30'
          }`}
        >
          {label}
        </span>
      </div>
    </td>
  )
}

export function Step3Panel() {
  const palette = useColorStore(s => s.palette)
  const contrastResults = useColorStore(s => s.contrastResults)
  const contrastMatrixDirty = useColorStore(s => s.contrastMatrixDirty)
  const contrastMode = useColorStore(s => s.contrastMode)
  const textSizeContext = useColorStore(s => s.textSizeContext)
  const visionMode = useColorStore(s => s.visionMode)
  const computeContrastMatrix = useColorStore(s => s.computeContrastMatrix)
  const setContrastMode = useColorStore(s => s.setContrastMode)
  const setTextSizeContext = useColorStore(s => s.setTextSizeContext)
  const setVisionMode = useColorStore(s => s.setVisionMode)
  const markStepComplete = useColorStore(s => s.markStepComplete)
  const setStep = useColorStore(s => s.setStep)

  const [selectedPair, setSelectedPair] = useState<{ fgId: string; bgId: string } | null>(null)

  useEffect(() => {
    injectSVGFilters()
    if (contrastMatrixDirty || contrastResults.length === 0) {
      computeContrastMatrix()
    }
  }, [])

  function handleContinue() {
    markStepComplete(3)
    setStep(4)
  }

  function getResult(fgId: string, bgId: string): ContrastResult | undefined {
    return contrastResults.find(r => r.foregroundId === fgId && r.backgroundId === bgId)
  }

  const failingCount = contrastResults.filter(r =>
    contrastMode === 'wcag' ? !r.wcagAA : !r.apcaPass
  ).length

  return (
    <div className="flex h-full flex-col gap-4 overflow-hidden p-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3" data-tour="contrast-controls">
        {/* Mode toggle */}
        <div className="flex rounded-lg border border-[var(--color-border)] overflow-hidden">
          {(['wcag', 'apca'] as const).map(m => (
            <button
              key={m}
              onClick={() => setContrastMode(m)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                contrastMode === m
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'text-[var(--color-text-2)] hover:bg-white/5'
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Text size */}
        <div className="flex rounded-lg border border-[var(--color-border)] overflow-hidden">
          {(['normal', 'large'] as const).map(s => (
            <button
              key={s}
              onClick={() => setTextSizeContext(s)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors capitalize ${
                textSizeContext === s
                  ? 'bg-[var(--color-surface-3)] text-[var(--color-text-1)]'
                  : 'text-[var(--color-text-2)] hover:bg-white/5'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Vision simulator */}
        <div className="flex items-center gap-1" data-tour="vision-mode">
          <Eye size={14} className="text-[var(--color-text-3)]" />
          <div className="flex rounded-lg border border-[var(--color-border)] overflow-hidden">
            {VISION_MODES.map(vm => (
              <button
                key={vm.value}
                onClick={() => setVisionMode(vm.value)}
                className={`px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  visionMode === vm.value
                    ? 'bg-[var(--color-surface-3)] text-[var(--color-text-1)]'
                    : 'text-[var(--color-text-3)] hover:bg-white/5'
                }`}
              >
                {vm.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={computeContrastMatrix}
          className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-2)] transition-colors hover:bg-white/5"
        >
          <RefreshCw size={12} />
          Refresh
        </button>

        <span className={`ml-auto text-xs ${failingCount > 0 ? 'text-red-400' : 'text-green-400'}`}>
          {failingCount > 0 ? `${failingCount} failing pairs` : 'All pairs pass'}
        </span>
      </div>

      {/* Contrast matrix */}
      <div data-tour="contrast-matrix" className="flex-1 overflow-auto rounded-xl border border-[var(--color-border)]">
        <table className="border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-20 bg-[var(--color-surface-2)] p-2 text-xs text-[var(--color-text-3)]">
                FG → BG
              </th>
              {palette.map(bg => (
                <th key={bg.id} className="sticky top-0 z-10 bg-[var(--color-surface-2)] p-1.5">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className="h-5 w-5 rounded"
                      style={{ backgroundColor: simulateColorBlindness(bg.hex, visionMode) }}
                    />
                    <span className="max-w-12 truncate text-[8px] text-[var(--color-text-3)]">
                      {bg.label}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {palette.map(fg => (
              <tr key={fg.id}>
                <td className="sticky left-0 z-10 bg-[var(--color-surface-1)] p-1.5">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="h-4 w-4 rounded-sm"
                      style={{ backgroundColor: simulateColorBlindness(fg.hex, visionMode) }}
                    />
                    <span className="max-w-14 truncate text-[10px] text-[var(--color-text-2)]">
                      {fg.label}
                    </span>
                  </div>
                </td>
                {palette.map(bg => (
                  <ContrastCell
                    key={bg.id}
                    result={fg.id === bg.id ? undefined : getResult(fg.id, bg.id)}
                    fg={fg}
                    bg={bg}
                    mode={contrastMode}
                    visionMode={visionMode}
                    onClick={() =>
                      setSelectedPair(
                        selectedPair?.fgId === fg.id && selectedPair?.bgId === bg.id
                          ? null
                          : { fgId: fg.id, bgId: bg.id }
                      )
                    }
                    isSelected={selectedPair?.fgId === fg.id && selectedPair?.bgId === bg.id}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected pair detail */}
      {selectedPair && (() => {
        const r = getResult(selectedPair.fgId, selectedPair.bgId)
        const fg = palette.find(c => c.id === selectedPair.fgId)
        const bg = palette.find(c => c.id === selectedPair.bgId)
        if (!r || !fg || !bg) return null
        return (
          <div className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] p-4">
            <div
              className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
              style={{ backgroundColor: bg.hex, color: fg.hex }}
            >
              Aa
            </div>
            <div className="flex-1 text-sm">
              <p className="font-semibold text-[var(--color-text-1)]">
                {fg.label} on {bg.label}
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                <Badge
                  variant={r.wcagAA ? 'aa' : 'fail'}
                  label={`WCAG ${r.wcagRatio.toFixed(1)}:1 · ${r.wcagLevel}`}
                />
                <Badge
                  variant={r.apcaPass ? 'pass' : 'fail'}
                  label={`APCA ${Math.abs(r.apcaLc).toFixed(0)} Lc · ${getAPCALabel(r.apcaLc)}`}
                />
              </div>
            </div>
          </div>
        )
      })()}

      <div className="flex justify-end">
        <button
          onClick={handleContinue}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-500"
        >
          Continue to Role Assignment
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
