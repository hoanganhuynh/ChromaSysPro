import chroma from 'chroma-js'
import { nanoid } from 'nanoid'
import type { PaletteColor, HarmonyRule, ColorRole } from '../../types/color'
import { getHarmonyCompanions } from './harmony'

function makeLightNeutral(hex: string): string {
  const s = chroma(hex).get('hsl.s')
  const h = chroma(hex).get('hsl.h')
  const safeH = isNaN(h) ? 0 : h
  return chroma.hsl(safeH, s * 0.10, 0.97).hex()
}

function makeDarkNeutral(hex: string): string {
  const s = chroma(hex).get('hsl.s')
  const h = chroma(hex).get('hsl.h')
  const safeH = isNaN(h) ? 0 : h
  return chroma.hsl(safeH, s * 0.18, 0.09).hex()
}

function makeColorEntry(
  hex: string,
  label: string,
  role: ColorRole,
  isBase: boolean,
  source: 'user' | 'generated'
): PaletteColor {
  return {
    id: nanoid(),
    hex: hex.toLowerCase(),
    label,
    role,
    isBase,
    lightness: chroma(hex).get('hsl.l'),
    isLocked: false,
    source,
  }
}

export function expandToPalette(
  baseColors: string[],
  rule: HarmonyRule,
  seed = 0
): PaletteColor[] {
  if (baseColors.length === 0) return []

  const primaryHex = baseColors[0]
  const colors: PaletteColor[] = []

  // User-provided base colors
  colors.push(makeColorEntry(primaryHex, 'Primary', 'primary', true, 'user'))

  if (baseColors[1]) {
    colors.push(makeColorEntry(baseColors[1], 'Secondary', 'secondary', true, 'user'))
  }

  if (baseColors[2]) {
    colors.push(makeColorEntry(baseColors[2], 'Accent', 'accent', true, 'user'))
  }

  // Harmony companions from primary (fill unoccupied roles)
  const companions = getHarmonyCompanions(primaryHex, rule, seed)
  const companionRoles: ColorRole[] = ['secondary', 'accent', 'unassigned']

  for (let i = 0; i < companions.length; i++) {
    const role = baseColors[i + 1] ? 'unassigned' : companionRoles[i] ?? 'unassigned'
    if (!baseColors[i + 1]) {
      colors.push(makeColorEntry(companions[i], `Harmony ${i + 1}`, role, false, 'generated'))
    }
  }

  // Light neutral scale (2 steps)
  const lightBase = makeLightNeutral(primaryHex)
  const darkBase = makeDarkNeutral(primaryHex)

  // 9-stop neutral scale using Lab interpolation
  const neutralScale = chroma.scale([lightBase, primaryHex, darkBase]).mode('lab').colors(9)
  const neutralLabels = ['50', '100', '200', '300', '400', '500', '600', '700', '800']
  const neutralRoles: ColorRole[] = [
    'background', 'surface', 'unassigned', 'unassigned',
    'unassigned', 'unassigned', 'unassigned', 'text-secondary', 'text-primary',
  ]

  for (let i = 0; i < neutralScale.length; i++) {
    colors.push(makeColorEntry(neutralScale[i], `Neutral ${neutralLabels[i]}`, neutralRoles[i], false, 'generated'))
  }

  // Semantic colors
  colors.push(makeColorEntry('#ef4444', 'Error', 'error', false, 'generated'))
  colors.push(makeColorEntry('#22c55e', 'Success', 'success', false, 'generated'))

  return colors
}
