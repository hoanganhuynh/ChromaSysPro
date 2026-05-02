import chroma from 'chroma-js'
import type { PaletteColor, HarmonyIssue } from '../../types/color'
import { getColorDistance } from './distance'

export function autoFixColor(
  hex: string,
  issues: HarmonyIssue[],
  palette: PaletteColor[]
): string {
  let fixed = chroma(hex)

  for (const issue of issues) {
    const l = fixed.get('hsl.l')
    const s = fixed.get('hsl.s')
    const safeS = isNaN(s) ? 0 : s

    switch (issue.type) {
      case 'too-dark':
        fixed = fixed.set('hsl.l', Math.max(l, 0.15))
        break

      case 'too-vibrant':
        fixed = fixed.set('hsl.s', Math.min(safeS, 0.82))
        break

      case 'muddy': {
        const newL = l > 0.45 ? 0.72 : 0.28
        fixed = fixed
          .set('hsl.l', newL)
          .set('hsl.s', Math.max(safeS, 0.35))
        break
      }

      case 'clash': {
        const other = palette.find(c => c.id === issue.pairId)
        if (!other) break
        const h = fixed.get('hsl.h')
        const safeH = isNaN(h) ? 0 : h
        const opt1 = fixed.set('hsl.h', (safeH + 20) % 360)
        const opt2 = fixed.set('hsl.h', (safeH - 20 + 360) % 360)
        fixed =
          getColorDistance(opt1.hex(), other.hex) >
          getColorDistance(opt2.hex(), other.hex)
            ? opt1
            : opt2
        break
      }
    }
  }

  return fixed.hex()
}

export function autoFixPalette(
  palette: PaletteColor[],
  issues: HarmonyIssue[]
): PaletteColor[] {
  const issuesByColor = new Map<string, HarmonyIssue[]>()
  for (const issue of issues) {
    const list = issuesByColor.get(issue.colorId) ?? []
    list.push(issue)
    issuesByColor.set(issue.colorId, list)
  }

  // Two passes to catch secondary clashes introduced by first pass
  let result = [...palette]
  for (let pass = 0; pass < 2; pass++) {
    result = result.map(color => {
      if (color.isLocked) return color
      const colorIssues = issuesByColor.get(color.id)
      if (!colorIssues || colorIssues.length === 0) return color
      const fixedHex = autoFixColor(color.hex, colorIssues, result)
      return { ...color, hex: fixedHex, lightness: chroma(fixedHex).get('hsl.l') }
    })
  }

  return result
}
