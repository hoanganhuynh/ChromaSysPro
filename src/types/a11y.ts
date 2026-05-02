export type WCAGLevel = 'AA' | 'AAA' | 'fail'
export type TextSize = 'normal' | 'large'
export type ContrastMode = 'wcag' | 'apca'

export interface ContrastResult {
  foregroundId: string
  backgroundId: string
  wcagRatio: number
  wcagAA: boolean
  wcagAAA: boolean
  apcaLc: number
  apcaPass: boolean
  wcagLevel: WCAGLevel
}

export interface APCAThresholds {
  body: number
  large: number
  ui: number
  decorative: number
}

export const APCA_THRESHOLDS: APCAThresholds = {
  body: 75,
  large: 60,
  ui: 45,
  decorative: 15,
}
