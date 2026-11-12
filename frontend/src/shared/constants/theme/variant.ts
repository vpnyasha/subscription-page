/**
 * Какой вид страницы показать человеку.
 *
 * Тема выбирается суффиксом username: пользователям, которых приводят
 * продвигающие, бот создаёт имя вида `482913057-p`, и они видят «Бенто» без
 * аниме-декора. Без суффикса — обычная тема Kimiko.
 *
 * Решение принимает не React, а инлайновый скрипт в index.html: он ставит
 * атрибут на <html> до первой отрисовки. Иначе фигуры, которые рисует чистый
 * CSS (body::before/::after, фон html на телефоне), успевали бы мелькнуть до
 * загрузки бандла. Здесь атрибут только читается.
 *
 * Правило суффикса продублировано в index.html — скрипт там не может ничего
 * импортировать. Меняете одно — меняйте и другое.
 */

export type TKimikoThemeName = 'base' | 'p'

/** Атрибут на <html>: `data-kimiko-theme="p"`. У обычной темы его нет. */
export const THEME_ATTRIBUTE = 'kimikoTheme'

/** Суффиксы username, которые переключают тему. */
const THEME_SUFFIX = /-(p)$/

/** Цвет строки браузера (meta theme-color) — под заливку холста каждой темы. */
export const THEME_BROWSER_COLORS: Record<TKimikoThemeName, string> = {
    base: '#E5DACF',
    p: '#E9E6DF'
}

export function getActiveThemeName(): TKimikoThemeName {
    return document.documentElement.dataset[THEME_ATTRIBUTE] === 'p' ? 'p' : 'base'
}

export function getThemeNameByUsername(username: string): TKimikoThemeName {
    return THEME_SUFFIX.test(username) ? 'p' : 'base'
}

/**
 * Имя без служебного суффикса — для показа. У нас в username лежит Telegram ID,
 * и человек должен видеть свой номер, а не `482913057-p`.
 */
export function stripThemeSuffix(username: string): string {
    return username.replace(THEME_SUFFIX, '')
}

/** Ставит тему на документ. Нужна dev-стенду; в проде это делает index.html. */
export function applyThemeName(name: TKimikoThemeName): void {
    const root = document.documentElement

    if (name === 'base') delete root.dataset[THEME_ATTRIBUTE]
    else root.dataset[THEME_ATTRIBUTE] = name

    document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', THEME_BROWSER_COLORS[name])
}
