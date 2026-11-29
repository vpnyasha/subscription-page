import { MantineColorsTuple } from '@mantine/core'

/**
 * Kimiko — «Тёплая бумага», та же тема, что у мини-апы: тёплый светлый холст,
 * почти белые поверхности с тонкими рамками, графитовые кнопки, синий только у
 * ссылок. Источник — утверждённый макет `design/subpage-warm-mockup.html`
 * (блок `:root`). Менять цвета следует здесь: палитра — единственный источник
 * правды и для CSS (через резолвер), и для TS.
 */

/**
 * Основной цвет Mantine («kimiko»). Индекс 6 — графит кнопок, 7 — он же под
 * курсором (Mantine берёт для hover следующий оттенок), поэтому 7 светлее 6.
 * `color="kimiko"` по всему коду красится в графит сам.
 */
export const kimikoAccent: MantineColorsTuple = [
    '#f4f2ee',
    '#ebe7df',
    '#ddd8ce',
    '#b3aea5',
    '#8a857c',
    '#6d6961',
    '#1d1c1a',
    '#3a3833',
    '#141312',
    '#0b0b0a'
]

/** Нейтраль: 0 — самая светлая бумага, 9 — цвет основного текста. */
export const kimikoSand: MantineColorsTuple = [
    '#fdfcfa',
    '#f4f2ee',
    '#f1eee8',
    '#e8e4dc',
    '#ddd8ce',
    '#b3aea5',
    '#6d6961',
    '#4f4b45',
    '#33312d',
    '#1d1c1a'
]

/** Семантические цвета (имена — как токены макета). */
export const kimikoColors = {
    /** Холст страницы; он же цвет строки браузера (theme-color). */
    body: '#f4f2ee',
    /** Карточки, списки, шторки. */
    surface: '#fdfcfa',
    surfaceSolid: '#fdfcfa',
    /** Под курсором у строк списка. */
    surfaceHover: '#faf8f4',
    /** Вложенные плашки, подложки иконок, дорожка шкалы. */
    muted: '#f1eee8',
    surfaceRaised: '#f1eee8',
    surfaceRaisedSolid: '#f1eee8',
    selected: '#ebe7df',
    text: '#1d1c1a',
    dimmed: '#6d6961',
    disabledText: '#b3aea5',
    border: '#e8e4dc',
    borderStrong: '#ddd8ce',
    track: '#f1eee8',
    /** Графит кнопок primary и знака Kimiko. */
    ink: '#1d1c1a',
    inkHover: '#3a3833',
    onInk: '#ffffff',
    /** Ссылки. */
    link: '#1f4fd1',
    accent: '#1d1c1a'
} as const

/** Тона состояний: текст, подложка и рамка бейджей и карточки. */
export const kimikoToneColors = {
    danger: { text: '#b42318', surface: '#fdf1ef', border: '#f3cdc7' },
    warning: { text: '#85560a', surface: '#fbf3e3', border: '#efd9a8' },
    success: { text: '#33692d', surface: '#e8f1e6', border: '#c6dcc1' },
    info: { text: '#1f4fd1', surface: '#eef2fc', border: '#cfdaf6' }
} as const

/** Заполнение шкалы срока: графит, янтарь на неделе, красный в последние сутки. */
export const kimikoStateColors = {
    ok: '#1d1c1a',
    warning: '#c98a12',
    critical: '#b42318'
} as const

/** Радиусы макета: контролы, карточки, шторки. */
export const kimikoRadius = {
    control: '10px',
    card: '14px',
    sheet: '18px'
} as const

export const KIMIKO_FONT_TEXT = "'Inter Variable', Inter, system-ui, -apple-system, sans-serif"
export const KIMIKO_FONT_DISPLAY = "'Source Serif 4 Variable', 'Source Serif 4', Georgia, serif"

/** QR — графит по белому: сканеры надёжнее читают контраст без оттенка. */
export const QR_CODE_COLORS = {
    blackColor: kimikoColors.text,
    whiteColor: '#ffffff'
} as const
