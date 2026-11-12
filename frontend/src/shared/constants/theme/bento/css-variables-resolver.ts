import { CSSVariablesResolver, v8CssVariablesResolver } from '@mantine/core'

import { bentoColors, bentoStateColors } from './palette'

/**
 * Те же токены --kimiko-*, что у обычной темы, но со значениями «Бенто»: всё,
 * что построено на токенах (шапка, установка, ключи, модалки), перекрашивается
 * само. Плюс собственные --bento-* для плиток блока подписки.
 */
export const bentoCssVariablesResolver: CSSVariablesResolver = (theme) => {
    const base = v8CssVariablesResolver(theme)

    return {
        ...base,
        variables: {
            ...base.variables,
            '--kimiko-accent': bentoColors.ink,
            '--kimiko-accent-soft': 'rgba(18, 18, 18, 0.06)',
            '--kimiko-accent-soft-hover': 'rgba(18, 18, 18, 0.1)',
            '--kimiko-border': bentoColors.border,
            '--kimiko-border-strong': bentoColors.borderStrong,
            '--kimiko-shadow': 'rgba(18, 18, 18, 0.05)',
            '--kimiko-shadow-strong': 'rgba(18, 18, 18, 0.1)',
            '--kimiko-surface': bentoColors.surface,
            '--kimiko-surface-hover': bentoColors.surfaceHover,
            '--kimiko-surface-raised': bentoColors.surfaceRaised,
            '--kimiko-surface-raised-solid': bentoColors.surfaceRaised,
            '--kimiko-surface-solid': bentoColors.surface,
            '--kimiko-track': bentoColors.track,
            '--kimiko-state-ok': bentoStateColors.ok,
            '--kimiko-state-warning': bentoStateColors.warning,
            '--kimiko-state-critical': bentoStateColors.critical,

            '--bento-ink': bentoColors.ink,
            '--bento-ink-track': bentoColors.inkTrack,
            '--bento-ink-dimmed': bentoColors.inkDimmed,
            '--bento-lime': bentoColors.lime,
            '--bento-orange': bentoColors.orange,
            '--bento-surface-muted': bentoColors.surfaceMuted,
            '--bento-dimmed-on-muted': bentoColors.dimmedOnMuted,
            '--bento-state-ok': bentoStateColors.onInk.ok,
            '--bento-state-warning': bentoStateColors.onInk.warning,
            '--bento-state-critical': bentoStateColors.onInk.critical
        },
        light: {
            ...base.light,
            '--mantine-color-body': bentoColors.body,
            '--mantine-color-default': bentoColors.surface,
            '--mantine-color-default-border': bentoColors.border,
            '--mantine-color-default-color': bentoColors.text,
            '--mantine-color-default-hover': bentoColors.surfaceHover,
            '--mantine-color-dimmed': bentoColors.dimmed,
            '--mantine-color-text': bentoColors.text
        }
    }
}
