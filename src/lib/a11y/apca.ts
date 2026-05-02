import { APCAcontrast, sRGBtoY } from 'apca-w3'
import chroma from 'chroma-js'
import { APCA_THRESHOLDS } from '../../types/a11y'

export function getAPCAContrast(fgHex: string, bgHex: string): number {
  const [fgR, fgG, fgB] = chroma(fgHex).rgb()
  const [bgR, bgG, bgB] = chroma(bgHex).rgb()
  const fgY = sRGBtoY([Math.round(fgR), Math.round(fgG), Math.round(fgB)])
  const bgY = sRGBtoY([Math.round(bgR), Math.round(bgG), Math.round(bgB)])
  // APCAcontrast: text luminance first, background second
  return APCAcontrast(fgY, bgY) as number
}

export function apcaPasses(lc: number, context: 'body' | 'large' | 'ui' = 'large'): boolean {
  return Math.abs(lc) >= APCA_THRESHOLDS[context]
}

export function getAPCALabel(lc: number): string {
  const abs = Math.abs(lc)
  if (abs >= APCA_THRESHOLDS.body) return 'Body'
  if (abs >= APCA_THRESHOLDS.large) return 'Large'
  if (abs >= APCA_THRESHOLDS.ui) return 'UI'
  if (abs >= APCA_THRESHOLDS.decorative) return 'Decorative'
  return 'Fail'
}
