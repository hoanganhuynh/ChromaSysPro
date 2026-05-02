import chroma from 'chroma-js'
import type { WCAGLevel, TextSize } from '../../types/a11y'

export function getWCAGRatio(fg: string, bg: string): number {
  return chroma.contrast(fg, bg)
}

export function getWCAGLevel(ratio: number, textSize: TextSize = 'normal'): WCAGLevel {
  const aaThreshold = textSize === 'large' ? 3.0 : 4.5
  const aaaThreshold = textSize === 'large' ? 4.5 : 7.0

  if (ratio >= aaaThreshold) return 'AAA'
  if (ratio >= aaThreshold) return 'AA'
  return 'fail'
}

export function meetsWCAGAA(ratio: number, textSize: TextSize = 'normal'): boolean {
  return ratio >= (textSize === 'large' ? 3.0 : 4.5)
}

export function meetsWCAGAAA(ratio: number, textSize: TextSize = 'normal'): boolean {
  return ratio >= (textSize === 'large' ? 4.5 : 7.0)
}

export function suggestContrastFix(fgHex: string, bgHex: string, textSize: TextSize = 'normal'): string {
  const bgL = chroma(bgHex).get('hsl.l')
  const isLightBg = bgL > 0.5

  // Try darkening/lightening the fg color to meet AA
  let candidate = chroma(fgHex)
  for (let i = 0; i < 20; i++) {
    const l = candidate.get('hsl.l')
    candidate = isLightBg
      ? candidate.set('hsl.l', Math.max(0, l - 0.05))
      : candidate.set('hsl.l', Math.min(1, l + 0.05))

    if (meetsWCAGAA(chroma.contrast(candidate.hex(), bgHex), textSize)) {
      return candidate.hex()
    }
  }
  return fgHex
}
