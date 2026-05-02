import type { AppState } from '../types/store'

export const selectActivePalette = (state: AppState) =>
  state.previewTheme === 'dark' && state.darkMode.isActive
    ? state.darkMode.colors
    : state.palette

export const selectFailingPairs = (state: AppState) =>
  state.contrastResults.filter(
    r => (state.contrastMode === 'wcag' ? !r.wcagAA : !r.apcaPass)
  )

export const selectUnassignedColors = (state: AppState) =>
  state.palette.filter(c => c.role === 'unassigned')

export const selectColorById = (state: AppState, id: string) =>
  state.palette.find(c => c.id === id) ?? state.darkMode.colors.find(c => c.id === id)

export const selectIssuesForColor = (state: AppState, id: string) =>
  state.harmonyIssues.filter(i => i.colorId === id)

export const selectHasIssues = (state: AppState) => state.harmonyIssues.length > 0

export const selectPaletteStats = (state: AppState) => ({
  total: state.palette.length,
  issues: state.harmonyIssues.length,
  failingContrast: selectFailingPairs(state).length,
  assigned: Object.values(state.roleAssignments).filter(Boolean).length,
})
