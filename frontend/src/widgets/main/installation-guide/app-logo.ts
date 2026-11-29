/*
 * Логотипы приложений из svgLibrary панели рисованы под тёмную тему апстрима:
 * почти все — один белый цвет (#FAFAFA) или currentColor. На светлой плашке
 * тёплой темы они пропадают, поэтому такие логотипы кладём на графитовую плашку
 * и перекрашиваем в цвет холста. Цветные (градиенты, картинки, хроматические
 * цвета — как INCY со своей плиткой) показываем как есть.
 */

const COLOR_RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b/gi
const LIGHT_RE = /#f[a-f0-9]f[a-f0-9]f[a-f0-9](?:[0-9a-f]{2})?\b|#fff\b|\bwhite\b/gi

function channels(color: string): number[] | null {
    const c = color.toLowerCase()
    if (c === 'white') return [255, 255, 255]
    if (c === 'black') return [0, 0, 0]
    if (c.startsWith('rgb')) {
        return c
            .replace(/rgba?\(|\)/g, '')
            .split(',')
            .slice(0, 3)
            .map((v) => Number.parseFloat(v))
    }
    const hex = c.slice(1)
    if (hex.length === 3 || hex.length === 4) {
        return [0, 1, 2].map((i) => Number.parseInt(hex[i]! + hex[i]!, 16))
    }
    if (hex.length === 6 || hex.length === 8) {
        return [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
    }
    return null
}

/** Серый ли цвет: каналы почти равны (белый, чёрный, оттенки серого). */
function isNeutral(color: string): boolean {
    const rgb = channels(color)
    if (!rgb || rgb.some((v) => Number.isNaN(v))) return false
    return Math.max(...rgb) - Math.min(...rgb) <= 16
}

/** Монохромный логотип: без градиентов и картинок, все цвета — серые. */
export function isMonochromeSvg(svg: string): boolean {
    if (/url\(|<image\b|<linearGradient|<radialGradient/i.test(svg)) return false
    return (svg.match(COLOR_RE) ?? []).every(isNeutral)
}

/** Белые заливки и обводки → currentColor, чтобы цвет задавал CSS плашки. */
export function recolorMonochromeSvg(svg: string): string {
    return svg.replace(LIGHT_RE, 'currentColor')
}
