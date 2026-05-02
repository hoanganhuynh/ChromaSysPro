import { useEffect } from 'react'
import { Scan, Wand2, ChevronRight, AlertTriangle, AlertCircle, Check } from 'lucide-react'
import { useColorStore } from '../../store/useColorStore'
import { ColorSwatch } from '../shared/ColorSwatch'
import { Badge } from '../shared/Badge'
import type { HarmonyIssue } from '../../types/color'

const ISSUE_LABELS: Record<HarmonyIssue['type'], string> = {
  'too-dark': 'Too Dark',
  'too-vibrant': 'Too Vibrant',
  muddy: 'Muddy',
  clash: 'Clashing',
  'low-contrast-pair': 'Low Contrast',
}

function IssueRow({ issue, colorHex, colorLabel }: {
  issue: HarmonyIssue
  colorHex: string
  colorLabel: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg shadow-border border-0 bg-white p-3">
      <div
        className="mt-0.5 h-4 w-4 shrink-0 rounded"
        style={{ backgroundColor: colorHex }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[var(--color-text-1)]">{colorLabel}</span>
          <Badge
            variant={issue.severity === 'error' ? 'fail' : 'warning'}
            label={ISSUE_LABELS[issue.type]}
          />
        </div>
        <p className="mt-0.5 text-xs text-[var(--color-text-2)]">{issue.detail}</p>
      </div>
      {issue.severity === 'error' ? (
        <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#e00]" />
      ) : (
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#d97706]" />
      )}
    </div>
  )
}

export function Step2Panel() {
  const palette = useColorStore(s => s.palette)
  const harmonyIssues = useColorStore(s => s.harmonyIssues)
  const distanceMatrix = useColorStore(s => s.distanceMatrix)
  const autoFixInProgress = useColorStore(s => s.autoFixInProgress)
  const runHarmonyScan = useColorStore(s => s.runHarmonyScan)
  const autoFixPalette = useColorStore(s => s.autoFixPalette)
  const markStepComplete = useColorStore(s => s.markStepComplete)
  const setStep = useColorStore(s => s.setStep)

  useEffect(() => {
    if (palette.length > 0 && harmonyIssues.length === 0 && Object.keys(distanceMatrix).length === 0) {
      runHarmonyScan()
    }
  }, [])

  function handleContinue() {
    markStepComplete(2)
    setStep(3)
  }

  const errors = harmonyIssues.filter(i => i.severity === 'error')
  const warnings = harmonyIssues.filter(i => i.severity === 'warning')

  return (
    <div className="flex h-full flex-col gap-4 overflow-hidden p-4 sm:p-6 md:flex-row">
      {/* Left: Palette mini-grid with issue highlights */}
      <div className="w-full shrink-0 md:w-56">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">Palette</h3>
        <div className="grid grid-cols-4 gap-2 md:grid-cols-2">
          {palette.map(color => {
            const issues = harmonyIssues.filter(i => i.colorId === color.id)
            return (
              <ColorSwatch
                key={color.id}
                color={color}
                size="sm"
                showLabel
                hasIssue={issues.length > 0}
              />
            )
          })}
        </div>
      </div>

      {/* Right: Scan results */}
      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto">
        <div className="flex flex-wrap items-center gap-2.5" data-tour="harmony-actions">
          <button
            data-tour="scan-btn"
            onClick={runHarmonyScan}
            className="flex items-center gap-2 rounded-lg border-0 shadow-border bg-white px-3.5 py-2 text-sm font-semibold text-[var(--color-text-1)] transition-colors hover:bg-[var(--color-surface-2)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
          >
            <Scan size={15} />
            Re-scan
          </button>

          {harmonyIssues.length > 0 && (
            <button
              data-tour="autofix-btn"
              onClick={autoFixPalette}
              disabled={autoFixInProgress}
              className="flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#0072f5]"
            >
              <Wand2 size={15} />
              {autoFixInProgress ? 'Fixing…' : 'Auto-Fix All'}
            </button>
          )}

          <div className="ml-auto flex items-center gap-3 text-xs text-[var(--color-text-2)]">
            {errors.length > 0 && (
              <span className="flex items-center gap-1 text-[#e00]">
                <AlertCircle size={12} /> {errors.length} error{errors.length > 1 ? 's' : ''}
              </span>
            )}
            {warnings.length > 0 && (
              <span className="flex items-center gap-1 text-[#d97706]">
                <AlertTriangle size={12} /> {warnings.length} warning{warnings.length > 1 ? 's' : ''}
              </span>
            )}
            {harmonyIssues.length === 0 && Object.keys(distanceMatrix).length > 0 && (
              <span className="flex items-center gap-1 text-[#0070f3]">
                <Check size={12} /> No issues found
              </span>
            )}
          </div>
        </div>

        {/* Distance heatmap */}
        {Object.keys(distanceMatrix).length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">Color Distance Matrix</h3>
            <div
              className="overflow-auto rounded-lg shadow-border border-0"
              style={{ maxHeight: 280 }}
            >
              <table className="min-w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="sticky left-0 top-0 z-10 bg-[var(--color-surface-2)] px-3 py-2 text-left text-[var(--color-text-3)]" />
                    {palette.map(c => (
                      <th
                        key={c.id}
                        className="sticky top-0 bg-[var(--color-surface-2)] px-2 py-2"
                      >
                        <div
                          className="mx-auto h-4 w-4 rounded-sm"
                          style={{ backgroundColor: c.hex }}
                          title={c.label}
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {palette.map(rowColor => (
                    <tr key={rowColor.id}>
                      <td className="sticky left-0 bg-[var(--color-surface-1)] px-3 py-1">
                        <div className="flex items-center gap-1.5">
                          <div
                            className="h-3 w-3 rounded-sm"
                            style={{ backgroundColor: rowColor.hex }}
                          />
                          <span className="max-w-16 truncate text-[var(--color-text-2)]">
                            {rowColor.label}
                          </span>
                        </div>
                      </td>
                      {palette.map(colColor => {
                        if (rowColor.id === colColor.id) {
                          return (
                            <td key={colColor.id} className="bg-[var(--color-surface-3)] px-2 py-1 text-center text-[var(--color-text-3)]">
                              —
                            </td>
                          )
                        }
                        const key = [rowColor.id, colColor.id].sort().join(':')
                        const dist = distanceMatrix[key] ?? 0
                        const intensity = Math.min(1, dist / 50)
                        const isClash = dist < 15
                        return (
                          <td
                            key={colColor.id}
                            className={`px-2 py-1 text-center font-mono ${isClash ? 'text-[#e00]' : 'text-[var(--color-text-2)]'}`}
                            style={{
                              backgroundColor: `rgba(0, 112, 243, ${(intensity * 0.08).toFixed(2)})`,
                            }}
                          >
                            {dist.toFixed(0)}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-1 text-xs text-[var(--color-text-3)]">ΔE values · red = clash (&lt;15)</p>
          </div>
        )}

        {/* Issues list */}
        {harmonyIssues.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">Issues</h3>
            <div className="flex flex-col gap-2">
              {harmonyIssues.map((issue, i) => {
                const color = palette.find(c => c.id === issue.colorId)
                if (!color) return null
                return (
                  <IssueRow
                    key={i}
                    issue={issue}
                    colorHex={color.hex}
                    colorLabel={color.label}
                  />
                )
              })}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            onClick={handleContinue}
            className="flex items-center gap-2 rounded-lg bg-[#0070f3] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0065d9] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
          >
            Continue to Accessibility
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
