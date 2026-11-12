import { applyThemeName } from '@shared/constants/theme/variant'

export const THEME_QUERY_KEY = 'theme'

/**
 * Dev-стенд тем. В проде тему выбирает суффикс username, а локально username
 * один (из .env), поэтому тема переключается query-параметром: ?theme=p —
 * «Бенто», ?theme=base — обычная. Без параметра работает выбор по username,
 * как в проде.
 */
export function applyDevThemeOverride(): void {
    const value = new URLSearchParams(window.location.search).get(THEME_QUERY_KEY)
    if (value === null) return

    applyThemeName(value === 'p' ? 'p' : 'base')
}
