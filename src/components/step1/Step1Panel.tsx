import { useState } from 'react'
import { Plus, Shuffle, Wand2, ChevronRight, X } from 'lucide-react'
import { useColorStore } from '../../store/useColorStore'
import { ColorPicker } from '../shared/ColorPicker'
import { ColorSwatch } from '../shared/ColorSwatch'
import { IconButton } from '../shared/IconButton'
import type { HarmonyRule } from '../../types/color'

const HARMONY_RULES: { value: HarmonyRule; label: string; desc: string }[] = [
  { value: 'analogous', label: 'Analogous', desc: '±30° adjacent' },
  { value: 'complementary', label: 'Complementary', desc: '180° opposite' },
  { value: 'triadic', label: 'Triadic', desc: '120° triangle' },
  { value: 'split-complementary', label: 'Split Comp.', desc: '150°/210°' },
  { value: 'custom', label: 'Custom', desc: 'Manual' },
]

export function Step1Panel() {
  const baseColors = useColorStore(s => s.baseColors)
  const harmonyRule = useColorStore(s => s.harmonyRule)
  const palette = useColorStore(s => s.palette)
  const setBaseColor = useColorStore(s => s.setBaseColor)
  const addBaseColor = useColorStore(s => s.addBaseColor)
  const removeBaseColor = useColorStore(s => s.removeBaseColor)
  const setHarmonyRule = useColorStore(s => s.setHarmonyRule)
  const generatePalette = useColorStore(s => s.generatePalette)
  const shufflePalette = useColorStore(s => s.shufflePalette)
  const updateColor = useColorStore(s => s.updateColor)
  const setColorLabel = useColorStore(s => s.setColorLabel)
  const toggleColorLock = useColorStore(s => s.toggleColorLock)
  const removeColor = useColorStore(s => s.removeColor)
  const setStep = useColorStore(s => s.setStep)
  const markStepComplete = useColorStore(s => s.markStepComplete)

  const [editingId, setEditingId] = useState<string | null>(null)

  function handleGenerate() {
    generatePalette()
  }

  function handleContinue() {
    markStepComplete(1)
    setStep(2)
  }

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4 sm:p-6">
      {/* Controls */}
      <div className="flex flex-wrap gap-5">
        {/* Base colors */}
        <div className="flex flex-col gap-2" data-tour="base-colors">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">Base Colors</h3>
          <div className="flex flex-col gap-2">
            {baseColors.map((hex, i) => (
              <div key={i} className="flex items-center gap-2">
                <ColorPicker value={hex} onChange={val => setBaseColor(i, val)} />
                {baseColors.length > 1 && (
                  <IconButton label="Remove base color" size="sm" onClick={() => removeBaseColor(i)}>
                    <X size={14} />
                  </IconButton>
                )}
              </div>
            ))}
            {baseColors.length < 3 && (
              <button
                onClick={addBaseColor}
                className="flex items-center gap-2 rounded-lg border border-dashed border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-3)] transition-colors hover:border-[var(--color-text-2)] hover:text-[var(--color-text-2)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
              >
                <Plus size={14} />
                Add color
              </button>
            )}
          </div>
        </div>

        {/* Harmony rule */}
        <div className="flex flex-col gap-2" data-tour="harmony-rule">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">Harmony Rule</h3>
          <div className="flex flex-wrap gap-2">
            {HARMONY_RULES.map(rule => (
              <button
                key={rule.value}
                onClick={() => setHarmonyRule(rule.value)}
                className={`rounded-lg border-0 px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-[#0072f5] ${
                  harmonyRule === rule.value
                    ? 'bg-[var(--color-accent)] text-white shadow-none'
                    : 'shadow-border bg-white text-[var(--color-text-2)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-1)]'
                }`}
              >
                <span className="block text-sm font-medium">{rule.label}</span>
                <span className="block text-xs opacity-60">{rule.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate / Shuffle buttons */}
      <div className="flex gap-2.5">
        <button
          data-tour="generate-btn"
          onClick={handleGenerate}
          className="flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
        >
          <Wand2 size={15} />
          Generate Palette
        </button>
        {palette.length > 0 && (
          <button
            onClick={shufflePalette}
            className="flex items-center gap-2 rounded-lg border-0 shadow-border bg-white px-4 py-2 text-sm font-semibold text-[var(--color-text-1)] transition-colors hover:bg-[var(--color-surface-2)] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
          >
            <Shuffle size={15} />
            Shuffle
          </button>
        )}
      </div>

      {/* Palette grid */}
      {palette.length > 0 && (
        <>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-3)]">
              Generated Palette ({palette.length} colors)
            </h3>
            <div
              data-tour="palette-grid"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            >
              {palette.map(color => (
                <div key={color.id}>
                  <ColorSwatch
                    color={color}
                    size="md"
                    showLabel
                    showRole
                    onEdit={setEditingId}
                    onLockToggle={toggleColorLock}
                    onRemove={removeColor}
                    isSelected={editingId === color.id}
                    onSelect={id => setEditingId(id === editingId ? null : id)}
                  />
                  {editingId === color.id && (
                    <div className="mt-1 rounded-lg shadow-border bg-white p-2">
                      <ColorPicker
                        value={color.hex}
                        onChange={hex => updateColor(color.id, hex)}
                      />
                      <input
                        type="text"
                        value={color.label}
                        onChange={e => setColorLabel(color.id, e.target.value)}
                        className="mt-1 w-full rounded border border-[var(--color-border)] bg-[var(--color-surface-3)] px-2 py-1 text-xs text-[var(--color-text-1)] outline-none focus:border-[var(--color-text-2)]"
                        placeholder="Label"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleContinue}
              className="flex items-center gap-2 rounded-lg bg-[#0070f3] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0065d9] focus-visible:outline-2 focus-visible:outline-[#0072f5]"
            >
              Continue to Harmony Check
              <ChevronRight size={15} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
