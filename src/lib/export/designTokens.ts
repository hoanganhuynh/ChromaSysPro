import type { PaletteColor } from '../../types/color'

function slug(label: string): string {
  return label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function generateDesignTokens(palette: PaletteColor[]): string {
  const tokens: Record<string, unknown> = {
    $schema: 'https://design-tokens.github.io/community-group/format/',
    $metadata: {
      generator: 'ChromaSys Pro',
      generatedAt: new Date().toISOString(),
    },
    color: {
      $type: 'color',
    },
  }

  const colorGroup = tokens.color as Record<string, unknown>

  for (const c of palette) {
    const key = slug(c.label)
    colorGroup[key] = {
      $value: c.hex,
      $description: `${c.label} — role: ${c.role}`,
      ...(c.role !== 'unassigned'
        ? { $extensions: { 'com.chromasys': { role: c.role, source: c.source } } }
        : {}),
    }
  }

  return JSON.stringify(tokens, null, 2)
}
