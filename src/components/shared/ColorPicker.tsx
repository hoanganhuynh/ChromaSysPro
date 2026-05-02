import { useState, useRef, useEffect } from 'react'
import { cn } from '../../lib/utils/cn'

interface ColorPickerProps {
  value: string
  onChange: (hex: string) => void
  className?: string
}

function isValidHex(val: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(val)
}

export function ColorPicker({ value, onChange, className }: ColorPickerProps) {
  const [inputVal, setInputVal] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setInputVal(value)
  }, [value])

  function handleText(e: React.ChangeEvent<HTMLInputElement>) {
    let val = e.target.value
    if (!val.startsWith('#')) val = '#' + val
    setInputVal(val)
    if (isValidHex(val)) onChange(val.toLowerCase())
  }

  function handleNative(e: React.ChangeEvent<HTMLInputElement>) {
    const hex = e.target.value.toLowerCase()
    setInputVal(hex)
    onChange(hex)
  }

  function handleBlur() {
    if (!isValidHex(inputVal)) setInputVal(value)
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-white/20 transition-all hover:border-white/40">
        <span
          className="absolute inset-0 rounded-lg"
          style={{ backgroundColor: isValidHex(value) ? value : '#ffffff' }}
        />
        <input
          type="color"
          value={isValidHex(value) ? value : '#ffffff'}
          onChange={handleNative}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
      <input
        ref={inputRef}
        type="text"
        value={inputVal}
        onChange={handleText}
        onBlur={handleBlur}
        maxLength={7}
        className="h-9 w-28 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 font-mono text-sm text-[var(--color-text-1)] outline-none transition-colors focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]"
        spellCheck={false}
      />
    </div>
  )
}
