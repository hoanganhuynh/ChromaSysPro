import chroma from 'chroma-js'
import type { PaletteColor } from '../../types/color'

function toRGB(hex: string): string {
  const [r, g, b] = chroma(hex).rgb().map(Math.round)
  return `${r}, ${g}, ${b}`
}

function slug(label: string): string {
  return label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function generateCSSVariables(
  palette: PaletteColor[],
  darkPalette: PaletteColor[],
  prefix: string,
  includeComments: boolean
): string {
  const p = prefix ? `${prefix}-` : ''
  const comment = (text: string) => (includeComments ? `\n  /* ${text} */` : '')

  const lightVars = palette
    .map(c => {
      const name = `--${p}${slug(c.label)}`
      return `  ${name}: ${c.hex};\n  ${name}-rgb: ${toRGB(c.hex)};`
    })
    .join('\n')

  let output = `:root {${comment('ChromaSys Pro — generated color tokens')}\n${lightVars}\n}\n`

  if (darkPalette.length > 0) {
    const darkVars = darkPalette
      .map(c => {
        const lightColor = palette.find(lc =>
          c.id.replace('dark-', '') === lc.id ||
          c.label === lc.label
        )
        if (!lightColor) return null
        const name = `--${p}${slug(lightColor.label)}`
        return `  ${name}: ${c.hex};\n  ${name}-rgb: ${toRGB(c.hex)};`
      })
      .filter(Boolean)
      .join('\n')

    output += `\n[data-theme="dark"] {${comment('Dark mode overrides')}\n${darkVars}\n}\n`
  }

  return output
}
