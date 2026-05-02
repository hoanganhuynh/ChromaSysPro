import chroma from 'chroma-js'
import type { VisionMode } from '../../types/color'

type Matrix3x3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
]

const MATRICES: Record<Exclude<VisionMode, 'normal'>, Matrix3x3> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.700, 0.300, 0],
    [0, 0.300, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
}

export function simulateColorBlindness(hex: string, mode: VisionMode): string {
  if (mode === 'normal') return hex
  const [r, g, b] = chroma(hex).rgb()
  const m = MATRICES[mode]
  const nr = Math.round(Math.max(0, Math.min(255, m[0][0] * r + m[0][1] * g + m[0][2] * b)))
  const ng = Math.round(Math.max(0, Math.min(255, m[1][0] * r + m[1][1] * g + m[1][2] * b)))
  const nb = Math.round(Math.max(0, Math.min(255, m[2][0] * r + m[2][1] * g + m[2][2] * b)))
  return chroma(nr, ng, nb).hex()
}
