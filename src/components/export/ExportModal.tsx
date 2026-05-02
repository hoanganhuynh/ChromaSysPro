import { useMemo } from 'react'
import { Copy, Download, Check, Info } from 'lucide-react'
import { useColorStore } from '../../store/useColorStore'
import { Modal } from '../shared/Modal'
import { Tooltip } from '../shared/Tooltip'
import { useClipboard } from '../../hooks/useClipboard'
import { downloadTextFile } from '../../lib/utils/download'
import { generateCSSVariables } from '../../lib/export/cssVariables'
import { generateTailwindV3, generateTailwindV4 } from '../../lib/export/tailwindConfig'
import { generateDesignTokens } from '../../lib/export/designTokens'
import { generateFigmaVariables } from '../../lib/export/figmaVariables'
import type { ExportFormat } from '../../types/export'
import { cn } from '../../lib/utils/cn'

const TABS: { id: ExportFormat; label: string; ext: string }[] = [
  { id: 'css', label: 'CSS Variables', ext: 'css' },
  { id: 'tailwind', label: 'Tailwind', ext: 'js' },
  { id: 'tokens', label: 'Design Tokens', ext: 'json' },
  { id: 'figma', label: 'Figma Variables', ext: 'json' },
]

export function ExportModal() {
  const isOpen = useColorStore(s => s.exportState.modalOpen)
  const activeTab = useColorStore(s => s.exportState.activeTab)
  const tokenPrefix = useColorStore(s => s.exportState.tokenPrefix)
  const tailwindVersion = useColorStore(s => s.exportState.tailwindVersion)
  const includeComments = useColorStore(s => s.exportState.includeComments)
  const palette = useColorStore(s => s.palette)
  const darkColors = useColorStore(s => s.darkMode.colors)
  const closeExport = useColorStore(s => s.closeExport)
  const setExportTab = useColorStore(s => s.setExportTab)
  const setTokenPrefix = useColorStore(s => s.setTokenPrefix)
  const setTailwindVersion = useColorStore(s => s.setTailwindVersion)
  const toggleExportComments = useColorStore(s => s.toggleExportComments)

  const { copy, copied } = useClipboard()

  const code = useMemo(() => {
    switch (activeTab) {
      case 'css':
        return generateCSSVariables(palette, darkColors, tokenPrefix, includeComments)
      case 'tailwind':
        return tailwindVersion === 'v3'
          ? generateTailwindV3(palette, tokenPrefix)
          : generateTailwindV4(palette, tokenPrefix)
      case 'tokens':
        return generateDesignTokens(palette)
      case 'figma':
        return generateFigmaVariables(palette, darkColors)
    }
  }, [activeTab, palette, darkColors, tokenPrefix, tailwindVersion, includeComments])

  function handleDownload() {
    const tab = TABS.find(t => t.id === activeTab)!
    const name = `chromasys-palette.${tab.ext}`
    const mime = tab.ext === 'json' ? 'application/json' : 'text/plain'
    downloadTextFile(code, name, mime)
  }

  return (
    <Modal isOpen={isOpen} onClose={closeExport} title="Export Palette" size="xl">
      <div className="flex flex-col gap-0">
        {/* Tabs */}
        <div className="flex border-b border-[var(--color-border)] px-6 pt-4">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setExportTab(tab.id)}
              className={cn(
                '-mb-px border-b-2 px-4 pb-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#0072f5]',
                activeTab === tab.id
                  ? 'border-[var(--color-accent)] text-[var(--color-text-1)]'
                  : 'border-transparent text-[var(--color-text-2)] hover:text-[var(--color-text-1)]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Options */}
        <div className="flex flex-wrap items-center gap-4 border-b border-[var(--color-border)] px-6 py-3">
          <div className="flex items-center gap-2">
            <label className="text-xs text-[var(--color-text-2)]">Prefix</label>
            <input
              type="text"
              value={tokenPrefix}
              onChange={e => setTokenPrefix(e.target.value)}
              className="h-7 w-24 rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2 font-mono text-xs text-[var(--color-text-1)] outline-none focus:border-[var(--color-text-2)]"
            />
          </div>

          {activeTab === 'tailwind' && (
            <div className="flex items-center gap-2">
              <label className="text-xs text-[var(--color-text-2)]">Version</label>
              <div className="flex rounded border-0 shadow-border overflow-hidden">
                {(['v3', 'v4'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => setTailwindVersion(v)}
                    className={cn(
                      'px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#0072f5]',
                      tailwindVersion === v
                        ? 'bg-[var(--color-surface-3)] text-[var(--color-text-1)]'
                        : 'text-[var(--color-text-3)] hover:bg-[var(--color-surface-2)]'
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'css' && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-text-2)]">
              <input
                type="checkbox"
                checked={includeComments}
                onChange={toggleExportComments}
                className="h-3.5 w-3.5 accent-[var(--color-text-1)]"
              />
              Include comments
            </label>
          )}

          {activeTab === 'figma' && (
            <Tooltip content="Figma Variables JSON must be imported via Figma Plugin API or REST API — it cannot be imported directly as a file." placement="bottom">
              <span className="flex cursor-help items-center gap-1 text-xs text-[#d97706]">
                <Info size={12} />
                Requires Figma API
              </span>
            </Tooltip>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => copy(code)}
              className="flex items-center gap-1.5 rounded-lg border-0 shadow-border bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-text-1)] transition-colors hover:bg-[var(--color-surface-2)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
            >
              {copied ? <Check size={12} className="text-[#0070f3]" /> : <Copy size={12} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
            >
              <Download size={12} />
              Download
            </button>
          </div>
        </div>

        {/* Code block */}
        <div className="max-h-96 overflow-auto p-6">
          <pre className="rounded-lg bg-[var(--color-surface-2)] p-4 text-xs leading-relaxed text-[var(--color-text-1)]">
            <code className="font-mono">{code}</code>
          </pre>
        </div>
      </div>
    </Modal>
  )
}
