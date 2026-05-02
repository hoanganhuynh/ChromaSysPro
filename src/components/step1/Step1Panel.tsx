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
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-6">
      {/* Controls */}
      <div className="flex flex-wrap gap-6">
        {/* Base colors */}
        <div className="flex flex-col gap-3" data-tour="base-colors">
          <h3 className="text-sm font-semibold text-[var(--color-text-1)]">Base Colors</h3>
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
                className="flex items-center gap-2 rounded-lg border border-dashed border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-3)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                <Plus size={14} />
                Add color
              </button>
            )}
          </div>
        </div>

        {/* Harmony rule */}
        <div className="flex flex-col gap-3" data-tour="harmony-rule">
          <h3 className="text-sm font-semibold text-[var(--color-text-1)]">Harmony Rule</h3>
          <div className="flex flex-wrap gap-2">
            {HARMONY_RULES.map(rule => (
              <button
                key={rule.value}
                onClick={() => setHarmonyRule(rule.value)}
                className={`rounded-lg border px-3 py-2 text-left transition-all ${
                  harmonyRule === rule.value
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-muted)] text-[var(--color-accent)]'
                    : 'border-[var(--color-border)] text-[var(--color-text-2)] hover:border-white/20 hover:text-[var(--color-text-1)]'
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
      <div className="flex gap-3">
        <button
          data-tour="generate-btn"
          onClick={handleGenerate}
          className="flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          <Wand2 size={16} />
          Generate Palette
        </button>
        {palette.length > 0 && (
          <button
            onClick={shufflePalette}
            className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text-1)] transition-colors hover:bg-white/5"
          >
            <Shuffle size={16} />
            Shuffle
          </button>
        )}
      </div>

      {/* Palette grid */}
      {palette.length > 0 && (
        <>
          <div>
            <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-1)]">
              Generated Palette ({palette.length} colors)
            </h3>
            <div
              data-tour="palette-grid"
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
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
                    <div className="mt-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-2">
                      <ColorPicker
                        value={color.hex}
                        onChange={hex => updateColor(color.id, hex)}
                      />
                      <input
                        type="text"
                        value={color.label}
                        onChange={e => setColorLabel(color.id, e.target.value)}
                        className="mt-1 w-full rounded border border-[var(--color-border)] bg-[var(--color-surface-3)] px-2 py-1 text-xs text-[var(--color-text-1)] outline-none focus:border-[var(--color-accent)]"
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
              className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-500"
            >
              Continue to Harmony Check
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
