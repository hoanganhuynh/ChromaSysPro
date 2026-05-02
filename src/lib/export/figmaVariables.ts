import chroma from 'chroma-js'
import type { PaletteColor } from '../../types/color'

interface FigmaColor {
  r: number; g: number; b: number; a: number
}

function hexToFigmaColor(hex: string): FigmaColor {
  // Figma uses sRGB 0-1 (not gamma-linearized)
  const [r, g, b] = chroma(hex).rgb()
  return { r: r / 255, g: g / 255, b: b / 255, a: 1 }
}

function slug(label: string): string {
  return label.toLowerCase().replace(/\s+/g, '/').replace(/[^a-z0-9/]/g, '')
}

export function generateFigmaVariables(
  lightPalette: PaletteColor[],
  darkPalette: PaletteColor[]
): string {
  const hasDark = darkPalette.length > 0

  const payload = {
    variableCollections: [
      {
        action: 'CREATE',
        id: 'chromasys-collection',
        name: 'ChromaSys Pro',
        initialModeId: 'light-mode',
        modes: [
          { action: 'CREATE', id: 'light-mode', name: 'Light' },
          ...(hasDark ? [{ action: 'CREATE', id: 'dark-mode', name: 'Dark' }] : []),
        ],
      },
    ],
    variables: lightPalette.map((c, i) => {
      const darkEquiv = darkPalette[i]
      return {
        action: 'CREATE',
        id: `var-${c.id}`,
        name: `color/${slug(c.label)}`,
        variableCollectionId: 'chromasys-collection',
        resolvedType: 'COLOR',
        valuesByMode: {
          'light-mode': hexToFigmaColor(c.hex),
          ...(hasDark && darkEquiv
            ? { 'dark-mode': hexToFigmaColor(darkEquiv.hex) }
            : {}),
        },
      }
    }),
  }

  return JSON.stringify(payload, null, 2)
}
