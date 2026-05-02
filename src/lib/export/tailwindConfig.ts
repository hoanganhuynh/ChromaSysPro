import type { PaletteColor } from '../../types/color'

function slug(label: string): string {
  return label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export function generateTailwindV3(palette: PaletteColor[], prefix: string): string {
  const entries = palette
    .map(c => `        '${prefix ? prefix + '-' : ''}${slug(c.label)}': '${c.hex}',`)
    .join('\n')

  return `/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
${entries}
      },
    },
  },
}`
}

export function generateTailwindV4(palette: PaletteColor[], prefix: string): string {
  const p = prefix ? `${prefix}-` : ''
  const entries = palette
    .map(c => `  --color-${p}${slug(c.label)}: ${c.hex};`)
    .join('\n')

  return `@theme {\n${entries}\n}`
}
