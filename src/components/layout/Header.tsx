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
    <header
      className="flex h-12 shrink-0 items-center justify-between bg-[var(--color-canvas)] px-3 sm:px-4"
      style={{ boxShadow: 'rgba(0,0,0,0.08) 0px -1px 0px 0px inset' }}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-pink-500">
          <Palette size={14} className="text-white" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight text-[var(--color-text-1)]">ChromaSys Pro</span>
          {paletteTotal > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full shadow-border px-2 py-0.5 text-xs text-[var(--color-text-3)]">
              {paletteTotal} colors
              {issueCount > 0 && (
                <span className="text-[#e00]">· {issueCount} issues</span>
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
          className="ml-2 flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
        >
          <Download size={14} />
          <span className="hidden sm:inline">Export</span>
        </button>
      </div>
    </header>
  )
}
