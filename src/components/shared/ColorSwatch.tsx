import { useState } from 'react'
import { Lock, Unlock, Pencil, Trash2, Copy, Check } from 'lucide-react'
import { cn } from '../../lib/utils/cn'
import type { PaletteColor } from '../../types/color'
import { ROLE_LABELS } from '../../types/color'
import { useClipboard } from '../../hooks/useClipboard'
import { IconButton } from './IconButton'

interface ColorSwatchProps {
  color: PaletteColor
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  showRole?: boolean
  hasIssue?: boolean
  isSelected?: boolean
  onEdit?: (id: string) => void
  onLockToggle?: (id: string) => void
  onRemove?: (id: string) => void
  onSelect?: (id: string) => void
  className?: string
}

const SIZE_STYLES = {
  sm: { swatch: 'h-10 w-full', text: 'text-[10px]' },
  md: { swatch: 'h-16 w-full', text: 'text-xs' },
  lg: { swatch: 'h-24 w-full', text: 'text-xs' },
}

function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#000000' : '#ffffff'
}

export function ColorSwatch({
  color,
  size = 'md',
  showLabel = true,
  showRole = false,
  hasIssue = false,
  isSelected = false,
  onEdit,
  onLockToggle,
  onRemove,
  onSelect,
  className,
}: ColorSwatchProps) {
  const { copy, copied } = useClipboard()
  const [hovered, setHovered] = useState(false)
  const textColor = getContrastColor(color.hex)
  const styles = SIZE_STYLES[size]

  return (
    <div
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border-2 transition-all',
        isSelected
          ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/30'
          : hasIssue
          ? 'border-red-500/50'
          : 'border-transparent hover:border-white/20',
        onSelect ? 'cursor-pointer' : '',
        className
      )}
      onClick={() => onSelect?.(color.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Color block */}
      <div
        className={cn('relative', styles.swatch)}
        style={{ backgroundColor: color.hex }}
      >
        {/* Issue indicator */}
        {hasIssue && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 shadow-sm" />
        )}

        {/* Lock indicator */}
        {color.isLocked && (
          <span
            className="absolute left-1.5 top-1.5 rounded p-0.5"
            style={{ color: textColor, opacity: 0.7 }}
          >
            <Lock size={10} />
          </span>
        )}

        {/* Hover actions */}
        {hovered && (
          <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/20 backdrop-blur-[2px]">
            <IconButton
              label="Copy hex"
              size="sm"
              onClick={e => { e.stopPropagation(); copy(color.hex) }}
              className="bg-black/40 text-white hover:bg-black/60"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
            </IconButton>
            {onEdit && (
              <IconButton
                label="Edit color"
                size="sm"
                onClick={e => { e.stopPropagation(); onEdit(color.id) }}
                className="bg-black/40 text-white hover:bg-black/60"
              >
                <Pencil size={12} />
              </IconButton>
            )}
            {onLockToggle && (
              <IconButton
                label={color.isLocked ? 'Unlock' : 'Lock'}
                size="sm"
                onClick={e => { e.stopPropagation(); onLockToggle(color.id) }}
                className="bg-black/40 text-white hover:bg-black/60"
              >
                {color.isLocked ? <Unlock size={12} /> : <Lock size={12} />}
              </IconButton>
            )}
            {onRemove && (
              <IconButton
                label="Remove color"
                size="sm"
                onClick={e => { e.stopPropagation(); onRemove(color.id) }}
                className="bg-black/40 text-red-300 hover:bg-red-500/60"
              >
                <Trash2 size={12} />
              </IconButton>
            )}
          </div>
        )}
      </div>

      {/* Label section */}
      {showLabel && (
        <div className="bg-[var(--color-surface-2)] px-2 py-1.5">
          <p className={cn('truncate font-medium text-[var(--color-text-1)]', styles.text)}>
            {color.label}
          </p>
          <p className={cn('truncate font-mono text-[var(--color-text-3)]', styles.text)}>
            {color.hex.toUpperCase()}
          </p>
          {showRole && color.role !== 'unassigned' && (
            <p className={cn('truncate text-[var(--color-accent)]', styles.text)}>
              {ROLE_LABELS[color.role]}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
