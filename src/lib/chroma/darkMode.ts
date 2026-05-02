import chroma from 'chroma-js'
import { nanoid } from 'nanoid'
import type { PaletteColor, ColorRole } from '../../types/color'

function darkTransform(hex: string, role: ColorRole): string {
  const c = chroma(hex)
  const l = c.get('hsl.l')
  const s = c.get('hsl.s')
  const safeS = isNaN(s) ? 0 : s

  switch (role) {
    case 'background':
      return c.set('hsl.l', Math.max(0.06, 1 - l * 0.93)).hex()
    case 'surface':
      return c.set('hsl.l', 0.14).set('hsl.s', safeS * 0.6).hex()
    case 'text-primary':
      return c.set('hsl.l', 0.93).set('hsl.s', safeS * 0.5).hex()
    case 'text-secondary':
      return c.set('hsl.l', 0.65).set('hsl.s', safeS * 0.4).hex()
    case 'error':
    case 'success':
    case 'warning':
      return c.set('hsl.l', Math.min(0.70, l + 0.12)).hex()
    default:
      // Brand colors (primary, secondary, accent): increase lightness for dark bg visibility
      return c
        .set('hsl.l', Math.min(0.75, l + 0.18))
        .set('hsl.s', Math.min(0.88, safeS * 1.15))
        .hex()
  }
}

export function generateDarkModePalette(lightPalette: PaletteColor[]): PaletteColor[] {
  const dark = lightPalette.map(color => {
    const darkHex = darkTransform(color.hex, color.role)
    return {
      ...color,
      id: `dark-${color.id}`,
      hex: darkHex,
      lightness: chroma(darkHex).get('hsl.l'),
      source: 'generated' as const,
    }
  })

  // Verify text-primary vs background and fix if failing
  const textPrimary = dark.find(c => c.role === 'text-primary')
  const bg = dark.find(c => c.role === 'background')

  if (textPrimary && bg) {
    let tries = 0
    let textHex = textPrimary.hex
    while (tries < 10) {
      const ratio = chroma.contrast(textHex, bg.hex)
      if (ratio >= 4.5) break
      textHex = chroma(textHex).set('hsl.l', Math.min(1, chroma(textHex).get('hsl.l') + 0.05)).hex()
      tries++
    }
    const idx = dark.findIndex(c => c.id === textPrimary.id)
    if (idx >= 0) {
      dark[idx] = { ...dark[idx], hex: textHex, lightness: chroma(textHex).get('hsl.l') }
    }
  }

  return dark
}

export function createNewDarkId(): string {
  return nanoid()
}
