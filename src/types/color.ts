export type HarmonyRule =
  | 'analogous'
  | 'complementary'
  | 'triadic'
  | 'split-complementary'
  | 'custom'

export type ColorRole =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'background'
  | 'surface'
  | 'text-primary'
  | 'text-secondary'
  | 'error'
  | 'success'
  | 'warning'
  | 'unassigned'

export type VisionMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia'

export type IssueType =
  | 'too-dark'
  | 'too-vibrant'
  | 'muddy'
  | 'clash'
  | 'low-contrast-pair'

export interface PaletteColor {
  id: string
  hex: string
  label: string
  role: ColorRole
  isBase: boolean
  lightness: number
  isLocked: boolean
  source: 'user' | 'generated'
}

export interface HarmonyIssue {
  colorId: string
  type: IssueType
  severity: 'warning' | 'error'
  detail: string
  pairId?: string
}

export const ALL_ROLES: ColorRole[] = [
  'primary',
  'secondary',
  'accent',
  'background',
  'surface',
  'text-primary',
  'text-secondary',
  'error',
  'success',
  'warning',
]

export const ROLE_LABELS: Record<ColorRole, string> = {
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  background: 'Background',
  surface: 'Surface',
  'text-primary': 'Text Primary',
  'text-secondary': 'Text Secondary',
  error: 'Error',
  success: 'Success',
  warning: 'Warning',
  unassigned: 'Unassigned',
}
