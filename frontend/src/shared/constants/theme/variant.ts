/**
 * Служебный суффикс username.
 *
 * Раньше суффикс `-p` (`482913057-p`) включал вторую тему «Бенто» для людей,
 * которых приводят продвигающие. Тема теперь одна для всех, но бот по-прежнему
 * может создавать такие имена, поэтому суффикс срезается при показе: у нас в
 * username лежит Telegram ID, и человек должен видеть свой номер.
 */
const THEME_SUFFIX = /-(p)$/

export function stripThemeSuffix(username: string): string {
    return username.replace(THEME_SUFFIX, '')
}
