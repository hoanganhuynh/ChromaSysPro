import { X } from 'lucide-react'
import { useShallow } from 'zustand/shallow'
import { useColorStore } from '../../store/useColorStore'
import { FILTER_CSS } from '../../lib/colorBlindness/filters'
import type { ColorRole, PaletteColor } from '../../types/color'

function buildCSSVars(
  palette: PaletteColor[],
  assignments: Record<ColorRole, string | null>
): Record<string, string> {
  const vars: Record<string, string> = {}
  const entries: [string, string][] = [
    ['--preview-primary', 'primary'],
    ['--preview-secondary', 'secondary'],
    ['--preview-accent', 'accent'],
    ['--preview-bg', 'background'],
    ['--preview-surface', 'surface'],
    ['--preview-text', 'text-primary'],
    ['--preview-text-muted', 'text-secondary'],
    ['--preview-error', 'error'],
    ['--preview-success', 'success'],
  ]

  for (const [varName, role] of entries) {
    const colorId = assignments[role as ColorRole]
    const color = colorId ? palette.find(c => c.id === colorId) : null
    if (color) vars[varName] = color.hex
  }

  // fallbacks
  if (!vars['--preview-bg']) vars['--preview-bg'] = '#ffffff'
  if (!vars['--preview-surface']) vars['--preview-surface'] = '#f8fafc'
  if (!vars['--preview-text']) vars['--preview-text'] = '#0f172a'
  if (!vars['--preview-text-muted']) vars['--preview-text-muted'] = '#64748b'
  if (!vars['--preview-primary']) vars['--preview-primary'] = '#6366f1'
  if (!vars['--preview-accent']) vars['--preview-accent'] = vars['--preview-primary']

  return vars
}

function MockNavbar() {
  return (
    <nav
      className="flex items-center justify-between px-6 py-3"
      style={{ backgroundColor: 'var(--preview-primary)' }}
    >
      <span className="text-base font-bold" style={{ color: 'var(--preview-bg)' }}>
        Brand
      </span>
      <div className="flex gap-4 text-sm" style={{ color: 'var(--preview-bg)', opacity: 0.85 }}>
        <span>Home</span>
        <span>About</span>
        <span>Contact</span>
      </div>
    </nav>
  )
}

function MockHero() {
  return (
    <div
      className="px-6 py-10 text-center"
      style={{ backgroundColor: 'var(--preview-bg)' }}
    >
      <h1 className="text-2xl font-bold" style={{ color: 'var(--preview-text)' }}>
        Your Product Headline
      </h1>
      <p className="mt-2 text-sm" style={{ color: 'var(--preview-text-muted)' }}>
        A compelling subheadline that explains the core value proposition.
      </p>
      <div className="mt-5 flex justify-center gap-3">
        <button
          className="rounded-lg px-4 py-2 text-sm font-semibold"
          style={{ backgroundColor: 'var(--preview-primary)', color: 'var(--preview-bg)' }}
        >
          Get Started
        </button>
        <button
          className="rounded-lg border px-4 py-2 text-sm font-semibold"
          style={{
            borderColor: 'var(--preview-primary)',
            color: 'var(--preview-primary)',
            backgroundColor: 'transparent',
          }}
        >
          Learn More
        </button>
      </div>
    </div>
  )
}

function MockCards() {
  return (
    <div
      className="grid grid-cols-3 gap-3 px-6 py-4"
      style={{ backgroundColor: 'var(--preview-bg)' }}
    >
      {['Feature One', 'Feature Two', 'Feature Three'].map((title, i) => (
        <div
          key={i}
          className="rounded-lg p-4"
          style={{ backgroundColor: 'var(--preview-surface)' }}
        >
          <div
            className="mb-2 h-8 w-8 rounded-lg"
            style={{ backgroundColor: 'var(--preview-accent)', opacity: 0.8 }}
          />
          <p className="text-sm font-semibold" style={{ color: 'var(--preview-text)' }}>
            {title}
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--preview-text-muted)' }}>
            A short description of this feature.
          </p>
        </div>
      ))}
    </div>
  )
}

function MockForm() {
  return (
    <div className="px-6 py-4" style={{ backgroundColor: 'var(--preview-bg)' }}>
      <div className="mx-auto max-w-sm space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--preview-text)' }}>
            Email address
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            readOnly
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              borderColor: 'var(--preview-primary)',
              color: 'var(--preview-text)',
              backgroundColor: 'var(--preview-surface)',
            }}
          />
        </div>
        <button
          className="w-full rounded-lg py-2 text-sm font-semibold"
          style={{ backgroundColor: 'var(--preview-primary)', color: 'var(--preview-bg)' }}
        >
          Subscribe
        </button>
        <p className="text-center text-xs" style={{ color: 'var(--preview-text-muted)' }}>
          No spam. Unsubscribe anytime.
        </p>
      </div>
    </div>
  )
}

export function UIPreviewPanel() {
  const isOpen = useColorStore(s => s.previewOpen)
  const togglePreview = useColorStore(s => s.togglePreview)
  const visionMode = useColorStore(s => s.visionMode)
  const previewTheme = useColorStore(s => s.previewTheme)
  const darkModeActive = useColorStore(s => s.darkMode.isActive)

  // useShallow for array/object selectors to prevent infinite loops
  const lightPalette = useColorStore(useShallow(s => s.palette))
  const darkPalette = useColorStore(useShallow(s => s.darkMode.colors))
  const roleAssignments = useColorStore(useShallow(s => s.roleAssignments))

  const palette = (previewTheme === 'dark' && darkModeActive) ? darkPalette : lightPalette

  if (!isOpen) return null

  const cssVars = buildCSSVars(palette, roleAssignments)
  const filterStyle = FILTER_CSS[visionMode]

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={togglePreview} />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-xl bg-white card-shadow">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-3">
          <h2 className="text-sm font-semibold text-[var(--color-text-1)]">
            Live UI Preview
            {visionMode !== 'normal' && (
              <span className="ml-2 text-xs text-[var(--color-text-2)]">
                ({visionMode})
              </span>
            )}
          </h2>
          <button
            onClick={togglePreview}
            className="text-[var(--color-text-3)] hover:text-[var(--color-text-1)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{ ...cssVars, filter: filterStyle !== 'none' ? filterStyle : undefined }}
          className="overflow-hidden rounded-b-xl"
        >
          <MockNavbar />
          <MockHero />
          <MockCards />
          <MockForm />
        </div>
      </div>
    </div>
  )
}
