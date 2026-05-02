import type { VisionMode } from '../../types/color'

export const SVG_FILTERS: Record<Exclude<VisionMode, 'normal'>, string> = {
  protanopia: `
    <filter id="cb-protanopia" color-interpolation-filters="linearRGB">
      <feColorMatrix type="matrix" values="
        0.567 0.433 0     0 0
        0.558 0.442 0     0 0
        0     0.242 0.758 0 0
        0     0     0     1 0
      "/>
    </filter>`,
  deuteranopia: `
    <filter id="cb-deuteranopia" color-interpolation-filters="linearRGB">
      <feColorMatrix type="matrix" values="
        0.625 0.375 0   0 0
        0.700 0.300 0   0 0
        0     0.300 0.7 0 0
        0     0     0   1 0
      "/>
    </filter>`,
  tritanopia: `
    <filter id="cb-tritanopia" color-interpolation-filters="linearRGB">
      <feColorMatrix type="matrix" values="
        0.95  0.05  0     0 0
        0     0.433 0.567 0 0
        0     0.475 0.525 0 0
        0     0     0     1 0
      "/>
    </filter>`,
  achromatopsia: `
    <filter id="cb-achromatopsia" color-interpolation-filters="linearRGB">
      <feColorMatrix type="saturate" values="0"/>
    </filter>`,
}

export const FILTER_CSS: Record<VisionMode, string> = {
  normal: 'none',
  protanopia: 'url(#cb-protanopia)',
  deuteranopia: 'url(#cb-deuteranopia)',
  tritanopia: 'url(#cb-tritanopia)',
  achromatopsia: 'url(#cb-achromatopsia)',
}

export function injectSVGFilters() {
  const existingId = 'chromasys-cb-filters'
  if (document.getElementById(existingId)) return

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('id', existingId)
  svg.setAttribute('style', 'display:none;position:absolute;width:0;height:0')
  svg.innerHTML = Object.values(SVG_FILTERS).join('\n')
  document.body.appendChild(svg)
}
