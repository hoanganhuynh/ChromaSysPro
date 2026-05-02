declare module 'apca-w3' {
  export function APCAcontrast(textY: number, bgY: number): number | string
  export function sRGBtoY(rgb: [number, number, number]): number
  export function displayP3toY(rgb: [number, number, number]): number
  export function adobeRGBtoY(rgb: [number, number, number]): number
  export function alphaBlend(
    rgbFg: [number, number, number],
    rgbBg: [number, number, number],
    alpha: number
  ): [number, number, number]
}
