export type ExportFormat = 'css' | 'tailwind' | 'tokens' | 'figma'
export type TailwindVersion = 'v3' | 'v4'

export interface ExportState {
  modalOpen: boolean
  activeTab: ExportFormat
  includeComments: boolean
  tokenPrefix: string
  tailwindVersion: TailwindVersion
}
