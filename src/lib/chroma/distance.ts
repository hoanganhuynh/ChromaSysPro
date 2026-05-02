import chroma from 'chroma-js'
import type { PaletteColor, HarmonyIssue } from '../../types/color'

export function getColorDistance(a: string, b: string): number {
  return chroma.deltaE(a, b)
}

export function buildDistanceMatrix(colors: PaletteColor[]): Record<string, number> {
  const matrix: Record<string, number> = {}
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const key = [colors[i].id, colors[j].id].sort().join(':')
      matrix[key] = getColorDistance(colors[i].hex, colors[j].hex)
    }
  }
  return matrix
}

export function detectHarmonyIssues(
  colors: PaletteColor[],
  matrix: Record<string, number>
): HarmonyIssue[] {
  const issues: HarmonyIssue[] = []

  for (const color of colors) {
    const l = chroma(color.hex).get('hsl.l')
    const s = chroma(color.hex).get('hsl.s')
    const safeS = isNaN(s) ? 0 : s

    if (l < 0.08) {
      issues.push({
        colorId: color.id,
        type: 'too-dark',
        severity: 'error',
        detail: `Lightness ${(l * 100).toFixed(0)}% is below 8% — too dark for most UI contexts.`,
      })
    }

    if (safeS > 0.95 && color.role !== 'accent') {
      issues.push({
        colorId: color.id,
        type: 'too-vibrant',
        severity: 'warning',
        detail: `Saturation ${(safeS * 100).toFixed(0)}% is extremely high — may cause eye strain.`,
      })
    }

    if (l >= 0.35 && l <= 0.55 && safeS < 0.20) {
      issues.push({
        colorId: color.id,
        type: 'muddy',
        severity: 'warning',
        detail: `Mid-lightness (${(l * 100).toFixed(0)}%) with low saturation (${(safeS * 100).toFixed(0)}%) creates a muddy, unclear tone.`,
      })
    }
  }

  // Clash detection: non-neutral brand colors too close on hue wheel
  const brandColors = colors.filter(
    c => !['background', 'surface', 'text-primary', 'text-secondary', 'unassigned'].includes(c.role)
  )

  for (let i = 0; i < brandColors.length; i++) {
    for (let j = i + 1; j < brandColors.length; j++) {
      const key = [brandColors[i].id, brandColors[j].id].sort().join(':')
      const dist = matrix[key] ?? 0
      if (dist < 15) {
        const alreadyFlagged = issues.some(
          iss => iss.type === 'clash' && iss.colorId === brandColors[i].id && iss.pairId === brandColors[j].id
        )
        if (!alreadyFlagged) {
          issues.push({
            colorId: brandColors[i].id,
            type: 'clash',
            severity: 'warning',
            detail: `Too similar to "${brandColors[j].label}" (ΔE ${dist.toFixed(1)}) — they will look the same in context.`,
            pairId: brandColors[j].id,
          })
        }
      }
    }
  }

  return issues
}
