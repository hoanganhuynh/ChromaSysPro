import type { PaletteColor, HarmonyRule, HarmonyIssue, ColorRole, VisionMode } from './color'
import type { ContrastResult, ContrastMode, TextSize } from './a11y'
import type { ExportState } from './export'

export interface DarkModePalette {
  colors: PaletteColor[]
  isActive: boolean
}

export interface AppState {
  currentStep: 1 | 2 | 3 | 4
  completedSteps: number[]

  baseColors: string[]
  harmonyRule: HarmonyRule
  palette: PaletteColor[]
  paletteHistory: PaletteColor[][]

  harmonyIssues: HarmonyIssue[]
  distanceMatrix: Record<string, number>
  autoFixInProgress: boolean

  contrastResults: ContrastResult[]
  contrastMatrixDirty: boolean
  contrastMode: ContrastMode
  textSizeContext: TextSize
  visionMode: VisionMode

  roleAssignments: Record<ColorRole, string | null>

  darkMode: DarkModePalette
  previewTheme: 'light' | 'dark'
  previewOpen: boolean

  exportState: ExportState

  tourActive: boolean
}

export interface AppActions {
  setStep: (step: 1 | 2 | 3 | 4) => void
  markStepComplete: (step: number) => void

  setBaseColor: (index: number, hex: string) => void
  addBaseColor: () => void
  removeBaseColor: (index: number) => void
  setHarmonyRule: (rule: HarmonyRule) => void
  generatePalette: () => void
  shufflePalette: () => void
  updateColor: (id: string, hex: string) => void
  setColorLabel: (id: string, label: string) => void
  toggleColorLock: (id: string) => void
  removeColor: (id: string) => void
  undo: () => void

  runHarmonyScan: () => void
  autoFixPalette: () => void

  computeContrastMatrix: () => void
  setContrastMode: (mode: ContrastMode) => void
  setTextSizeContext: (ctx: TextSize) => void
  setVisionMode: (mode: VisionMode) => void

  assignRole: (colorId: string, role: ColorRole) => void
  unassignRole: (role: ColorRole) => void
  autoAssignRoles: () => void

  generateDarkMode: () => void
  toggleDarkMode: () => void
  setPreviewTheme: (theme: 'light' | 'dark') => void

  togglePreview: () => void

  openExport: () => void
  closeExport: () => void
  setExportTab: (tab: ExportState['activeTab']) => void
  setTokenPrefix: (prefix: string) => void
  setTailwindVersion: (v: ExportState['tailwindVersion']) => void
  toggleExportComments: () => void

  setTourActive: (active: boolean) => void
}

export type AppStore = AppState & AppActions
