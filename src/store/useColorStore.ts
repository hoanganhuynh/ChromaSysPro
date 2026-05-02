import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import chroma from 'chroma-js'
import type { AppStore, AppState } from '../types/store'
import type { ColorRole } from '../types/color'
import { expandToPalette } from '../lib/chroma/expand'
import { buildDistanceMatrix, detectHarmonyIssues } from '../lib/chroma/distance'
import { autoFixPalette } from '../lib/chroma/fix'
import { generateDarkModePalette } from '../lib/chroma/darkMode'
import { computeContrastMatrix } from '../lib/a11y/contrastMatrix'
import { ALL_ROLES } from '../types/color'

const DEFAULT_BASE_COLORS = ['#6366f1', '#f43f5e']

const initialRoleAssignments = Object.fromEntries(
  [...ALL_ROLES, 'unassigned'].map(r => [r, null])
) as Record<ColorRole, string | null>

function pushHistory(state: AppState) {
  const history = [...state.paletteHistory, state.palette]
  return history.slice(-20)
}

const initialState: AppState = {
  currentStep: 1,
  completedSteps: [],

  baseColors: DEFAULT_BASE_COLORS,
  harmonyRule: 'analogous',
  palette: [],
  paletteHistory: [],

  harmonyIssues: [],
  distanceMatrix: {},
  autoFixInProgress: false,

  contrastResults: [],
  contrastMatrixDirty: true,
  contrastMode: 'wcag',
  textSizeContext: 'normal',
  visionMode: 'normal',

  roleAssignments: initialRoleAssignments,

  darkMode: { colors: [], isActive: false },
  previewTheme: 'light',
  previewOpen: false,

  exportState: {
    modalOpen: false,
    activeTab: 'css',
    includeComments: true,
    tokenPrefix: 'color',
    tailwindVersion: 'v3',
  },

  tourActive: !localStorage.getItem('chromasys_tour_v1_seen'),
}

export const useColorStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ── Navigation ───────────────────────────────────────────────────────
      setStep: step => set({ currentStep: step }),
      markStepComplete: step =>
        set(s => ({
          completedSteps: s.completedSteps.includes(step)
            ? s.completedSteps
            : [...s.completedSteps, step],
        })),

      // ── Step 1: Base colors & palette ────────────────────────────────────
      setBaseColor: (index, hex) =>
        set(s => {
          const baseColors = [...s.baseColors]
          baseColors[index] = hex
          return { baseColors, contrastMatrixDirty: true }
        }),

      addBaseColor: () =>
        set(s => {
          if (s.baseColors.length >= 3) return s
          return { baseColors: [...s.baseColors, '#a855f7'] }
        }),

      removeBaseColor: index =>
        set(s => {
          if (s.baseColors.length <= 1) return s
          const baseColors = s.baseColors.filter((_, i) => i !== index)
          return { baseColors }
        }),

      setHarmonyRule: rule => set({ harmonyRule: rule }),

      generatePalette: () => {
        const { baseColors, harmonyRule } = get()
        const newPalette = expandToPalette(baseColors, harmonyRule)
        set(s => ({
          palette: newPalette,
          paletteHistory: pushHistory(s),
          harmonyIssues: [],
          distanceMatrix: {},
          contrastMatrixDirty: true,
        }))
      },

      shufflePalette: () => {
        const { baseColors, harmonyRule } = get()
        const seed = Date.now() % 1000
        const newPalette = expandToPalette(baseColors, harmonyRule, seed)
        set(s => ({
          palette: newPalette,
          paletteHistory: pushHistory(s),
          harmonyIssues: [],
          distanceMatrix: {},
          contrastMatrixDirty: true,
        }))
      },

      updateColor: (id, hex) =>
        set(s => ({
          palette: s.palette.map(c =>
            c.id === id ? { ...c, hex, lightness: chroma(hex).get('hsl.l') } : c
          ),
          paletteHistory: pushHistory(s),
          contrastMatrixDirty: true,
        })),

      setColorLabel: (id, label) =>
        set(s => ({
          palette: s.palette.map(c => (c.id === id ? { ...c, label } : c)),
        })),

      toggleColorLock: id =>
        set(s => ({
          palette: s.palette.map(c =>
            c.id === id ? { ...c, isLocked: !c.isLocked } : c
          ),
        })),

      removeColor: id =>
        set(s => ({
          palette: s.palette.filter(c => c.id !== id),
          paletteHistory: pushHistory(s),
          contrastMatrixDirty: true,
        })),

      undo: () =>
        set(s => {
          if (s.paletteHistory.length === 0) return s
          const history = [...s.paletteHistory]
          const previous = history.pop()!
          return { palette: previous, paletteHistory: history, contrastMatrixDirty: true }
        }),

      // ── Step 2: Harmony scan & fix ───────────────────────────────────────
      runHarmonyScan: () => {
        const { palette } = get()
        const matrix = buildDistanceMatrix(palette)
        const issues = detectHarmonyIssues(palette, matrix)
        set({ harmonyIssues: issues, distanceMatrix: matrix })
      },

      autoFixPalette: () => {
        const { palette, harmonyIssues } = get()
        set({ autoFixInProgress: true })
        const fixed = autoFixPalette(palette, harmonyIssues)
        const newMatrix = buildDistanceMatrix(fixed)
        const newIssues = detectHarmonyIssues(fixed, newMatrix)
        set(s => ({
          palette: fixed,
          paletteHistory: pushHistory(s),
          harmonyIssues: newIssues,
          distanceMatrix: newMatrix,
          autoFixInProgress: false,
          contrastMatrixDirty: true,
        }))
      },

      // ── Step 3: Accessibility ────────────────────────────────────────────
      computeContrastMatrix: () => {
        const { palette, textSizeContext } = get()
        const results = computeContrastMatrix(palette, textSizeContext)
        set({ contrastResults: results, contrastMatrixDirty: false })
      },

      setContrastMode: mode => set({ contrastMode: mode }),
      setTextSizeContext: ctx => set({ textSizeContext: ctx, contrastMatrixDirty: true }),
      setVisionMode: mode => set({ visionMode: mode }),

      // ── Step 4: Role assignment ──────────────────────────────────────────
      assignRole: (colorId, role) =>
        set(s => ({
          roleAssignments: { ...s.roleAssignments, [role]: colorId },
          palette: s.palette.map(c =>
            c.id === colorId ? { ...c, role } : c.role === role ? { ...c, role: 'unassigned' } : c
          ),
        })),

      unassignRole: role =>
        set(s => {
          const colorId = s.roleAssignments[role]
          return {
            roleAssignments: { ...s.roleAssignments, [role]: null },
            palette: colorId
              ? s.palette.map(c => (c.id === colorId ? { ...c, role: 'unassigned' } : c))
              : s.palette,
          }
        }),

      autoAssignRoles: () => {
        const { palette } = get()
        const sorted = [...palette].sort((a, b) => b.lightness - a.lightness)
        const newAssignments: Record<ColorRole, string | null> = { ...initialRoleAssignments }
        const newPalette = palette.map(c => ({ ...c, role: 'unassigned' as ColorRole }))

        const assign = (role: ColorRole, pred: (c: typeof sorted[0]) => boolean) => {
          const match = sorted.find(c => !Object.values(newAssignments).includes(c.id) && pred(c))
          if (match) {
            newAssignments[role] = match.id
            const idx = newPalette.findIndex(c => c.id === match.id)
            if (idx >= 0) newPalette[idx] = { ...newPalette[idx], role }
          }
        }

        assign('background', c => c.lightness > 0.88)
        assign('surface', c => c.lightness > 0.75)
        assign('text-primary', c => c.lightness < 0.20)
        assign('text-secondary', c => c.lightness < 0.45)
        assign('primary', c => c.isBase)
        assign('secondary', c => c.isBase)
        assign('error', c => c.hex.toLowerCase().startsWith('#ef') || c.role === 'error')
        assign('success', c => c.hex.toLowerCase().startsWith('#22') || c.role === 'success')

        set({ roleAssignments: newAssignments, palette: newPalette })
      },

      // ── Dark mode ────────────────────────────────────────────────────────
      generateDarkMode: () => {
        const { palette } = get()
        const darkColors = generateDarkModePalette(palette)
        set({ darkMode: { colors: darkColors, isActive: true } })
      },

      toggleDarkMode: () =>
        set(s => ({
          darkMode: { ...s.darkMode, isActive: !s.darkMode.isActive },
          previewTheme: s.darkMode.isActive ? 'light' : 'dark',
        })),

      setPreviewTheme: theme => set({ previewTheme: theme }),

      // ── Preview ──────────────────────────────────────────────────────────
      togglePreview: () => set(s => ({ previewOpen: !s.previewOpen })),

      // ── Export ───────────────────────────────────────────────────────────
      openExport: () => set(s => ({ exportState: { ...s.exportState, modalOpen: true } })),
      closeExport: () => set(s => ({ exportState: { ...s.exportState, modalOpen: false } })),
      setExportTab: tab => set(s => ({ exportState: { ...s.exportState, activeTab: tab } })),
      setTokenPrefix: prefix => set(s => ({ exportState: { ...s.exportState, tokenPrefix: prefix } })),
      setTailwindVersion: v => set(s => ({ exportState: { ...s.exportState, tailwindVersion: v } })),
      toggleExportComments: () =>
        set(s => ({ exportState: { ...s.exportState, includeComments: !s.exportState.includeComments } })),

      // ── Tour ─────────────────────────────────────────────────────────────
      setTourActive: (active) => {
        if (!active) localStorage.setItem('chromasys_tour_v1_seen', '1')
        set({ tourActive: active })
      },
    }),
    {
      name: 'chromasys-pro',
      partialize: state => ({
        baseColors: state.baseColors,
        harmonyRule: state.harmonyRule,
        palette: state.palette,
        roleAssignments: state.roleAssignments,
        exportState: state.exportState,
      }),
    }
  )
)
