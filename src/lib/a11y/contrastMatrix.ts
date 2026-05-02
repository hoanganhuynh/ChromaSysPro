import type { PaletteColor } from '../../types/color'
import type { ContrastResult, TextSize } from '../../types/a11y'
import { getWCAGRatio, getWCAGLevel, meetsWCAGAA, meetsWCAGAAA } from './wcag'
import { getAPCAContrast, apcaPasses } from './apca'

export function computeContrastMatrix(
  colors: PaletteColor[],
  textSize: TextSize = 'normal'
): ContrastResult[] {
  const results: ContrastResult[] = []

  for (const fg of colors) {
    for (const bg of colors) {
      if (fg.id === bg.id) continue
      const wcagRatio = getWCAGRatio(fg.hex, bg.hex)
      const apcaLc = getAPCAContrast(fg.hex, bg.hex)

      results.push({
        foregroundId: fg.id,
        backgroundId: bg.id,
        wcagRatio,
        wcagAA: meetsWCAGAA(wcagRatio, textSize),
        wcagAAA: meetsWCAGAAA(wcagRatio, textSize),
        apcaLc,
        apcaPass: apcaPasses(apcaLc, 'large'),
        wcagLevel: getWCAGLevel(wcagRatio, textSize),
      })
    }
  }

  return results
}
