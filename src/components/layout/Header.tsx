import { Eye, Download, Moon, Sun, Undo2, Palette, HelpCircle } from 'lucide-react'
import { useColorStore } from '../../store/useColorStore'
import { IconButton } from '../shared/IconButton'
import { Tooltip } from '../shared/Tooltip'

export function Header() {
  const togglePreview = useColorStore(s => s.togglePreview)
  const openExport = useColorStore(s => s.openExport)
  const undo = useColorStore(s => s.undo)
  const toggleDarkMode = useColorStore(s => s.toggleDarkMode)
  const previewTheme = useColorStore(s => s.previewTheme)
  const historyLength = useColorStore(s => s.paletteHistory.length)
  const setTourActive = useColorStore(s => s.setTourActive)

  // Individual primitive selectors — safe for React useSyncExternalStore
  const paletteTotal = useColorStore(s => s.palette.length)
  const issueCount = useColorStore(s => s.harmonyIssues.length)

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--color-border)] px-4">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-pink-500">
          <Palette size={16} className="text-white" />
        </div>
        <div>
          <span className="text-sm font-bold text-[var(--color-text-1)]">ChromaSys Pro</span>
          {paletteTotal > 0 && (
            <span className="ml-2 text-xs text-[var(--color-text-3)]">
              {paletteTotal} colors
              {issueCount > 0 && (
                <span className="ml-1 text-red-400">· {issueCount} issues</span>
              )}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Tooltip content="Undo (⌘Z)">
          <IconButton label="Undo" onClick={undo} disabled={historyLength === 0}>
            <Undo2 size={16} />
          </IconButton>
        </Tooltip>

        <Tooltip content="Toggle dark mode">
          <IconButton label="Toggle dark mode" onClick={toggleDarkMode}>
            {previewTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </IconButton>
        </Tooltip>

        <Tooltip content="Live preview">
          <span data-tour="header-preview">
            <IconButton label="Toggle preview" onClick={togglePreview} variant="ghost">
              <Eye size={16} />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip content="Quick tour guide">
          <IconButton
            label="Start tour"
            onClick={() => setTourActive(true)}
            variant="ghost"
          >
            <HelpCircle size={16} />
          </IconButton>
        </Tooltip>

        <button
          data-tour="header-export"
          onClick={openExport}
          className="ml-2 flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          <Download size={14} />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>
    </header>
  )
}
