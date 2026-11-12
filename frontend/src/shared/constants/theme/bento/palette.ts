import { MantineColorsTuple } from '@mantine/core'

/**
 * «Бенто» — тема для пользователей с суффиксом `-p` (см. ../variant.ts).
 * Светлый тёплый холст, белые плитки, графитовые кнопки и два ярких акцента:
 * лайм на тёмной плитке срока и оранжевый на кнопке копирования.
 */

/**
 * Основной цвет Mantine. Индекс 6 — почти чёрный: в этой теме главные кнопки
 * графитовые, а не цветные — цвет оставлен акцентам.
 */
export const bentoInk: MantineColorsTuple = [
    '#f4f3f0',
    '#e7e5e0',
    '#cfccc4',
    '#b0aca2',
    '#8a867d',
    '#5e5b55',
    '#121212',
    '#2a2a2a',
    '#080808',
    '#000000'
]

/** Нейтраль: 0 — самый светлый, 9 — цвет текста. */
export const bentoStone: MantineColorsTuple = [
    '#faf9f6',
    '#f3f1ec',
    '#e9e6df',
    '#d9d4ca',
    '#c4beb2',
    '#9a958b',
    '#6a6660',
    '#4f4b45',
    '#2e2c29',
    '#121212'
]

export const bentoColors = {
    /** Холст. Плитки на нём белые, поэтому он темнее их. */
    body: '#e9e6df',
    surface: '#ffffff',
    surfaceHover: '#f7f5f1',
    /** Вложенные плитки: шаги установки, поля. */
    surfaceRaised: '#f3f1ec',
    /** Приглушённая плитка — ID. Темнее холста, чтобы не сливаться с ним. */
    surfaceMuted: '#d9d4ca',
    text: '#121212',
    dimmed: '#6a6660',
    /** Подписи на приглушённой плитке: dimmed на ней не добирает контраста. */
    dimmedOnMuted: '#4f4b45',
    border: 'rgba(18, 18, 18, 0.08)',
    borderStrong: 'rgba(18, 18, 18, 0.16)',
    track: '#e3dfd6',
    ink: '#121212',
    /** Дорожка шкалы на тёмной плитке. */
    inkTrack: '#2a2a2a',
    /** Подписи на тёмной плитке. */
    inkDimmed: '#a8a8a8',
    lime: '#d6ff4a',
    orange: '#ff6a3d'
} as const

/**
 * Состояния подписки. Два набора: на светлых плитках и на тёмной плитке срока —
 * один и тот же красный на чёрном и на белом читается по-разному.
 */
export const bentoStateColors = {
    ok: '#277a43',
    warning: '#94600f',
    critical: '#b8301f',
    onInk: {
        ok: bentoColors.lime,
        warning: '#ffb547',
        critical: '#ff6b5c'
    }
} as const
