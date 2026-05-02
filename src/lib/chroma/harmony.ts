import chroma from 'chroma-js'
import type { HarmonyRule } from '../../types/color'

function safeHue(hex: string): number {
  const h = chroma(hex).get('hsl.h')
  return isNaN(h) ? 0 : h
}

function rotateHue(hex: string, degrees: number): string {
  const h = safeHue(hex)
  const s = chroma(hex).get('hsl.s')
  const l = chroma(hex).get('hsl.l')
  return chroma.hsl((h + degrees + 360) % 360, s, l).hex()
}

export function getAnalogousColors(hex: string, spread = 30): [string, string] {
  return [rotateHue(hex, spread), rotateHue(hex, -spread)]
}

export function getComplementaryColor(hex: string): string {
  return rotateHue(hex, 180)
}

export function getTriadicColors(hex: string): [string, string] {
  return [rotateHue(hex, 120), rotateHue(hex, 240)]
}

export function getSplitComplementaryColors(hex: string): [string, string] {
  return [rotateHue(hex, 150), rotateHue(hex, 210)]
}

export function getHarmonyCompanions(
  hex: string,
  rule: HarmonyRule,
  seed = 0
): string[] {
  const spreadVariation = ((seed * 7) % 11) - 5
  const spread = 30 + spreadVariation

  switch (rule) {
    case 'analogous':
      return getAnalogousColors(hex, spread)
    case 'complementary':
      return [getComplementaryColor(hex)]
    case 'triadic':
      return getTriadicColors(hex)
    case 'split-complementary':
      return getSplitComplementaryColors(hex)
    case 'custom':
      return getAnalogousColors(hex, spread)
  }
}
