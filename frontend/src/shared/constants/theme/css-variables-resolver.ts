import { CSSVariablesResolver, v8CssVariablesResolver } from '@mantine/core'

import {
    KIMIKO_FONT_DISPLAY,
    kimikoColors,
    kimikoRadius,
    kimikoStateColors,
    kimikoToneColors
} from './palette'

/**
 * Поверх стандартного резолвера Mantine объявляет токены «Тёплой бумаги»
 * (`--kimiko-*`) и переопределяет `--mantine-color-body/text/dimmed/default*`.
 * Токены объявлены здесь, а не в global.css, чтобы палитра оставалась
 * единственным источником правды и для CSS, и для TS.
 */
export const kimikoCssVariablesResolver: CSSVariablesResolver = (theme) => {
    const base = v8CssVariablesResolver(theme)

    return {
        ...base,
        variables: {
            ...base.variables,
            '--kimiko-canvas': kimikoColors.body,
            '--kimiko-surface': kimikoColors.surface,
            '--kimiko-surface-solid': kimikoColors.surfaceSolid,
            '--kimiko-surface-hover': kimikoColors.surfaceHover,
            '--kimiko-surface-raised': kimikoColors.surfaceRaised,
            '--kimiko-surface-raised-solid': kimikoColors.surfaceRaisedSolid,
            '--kimiko-muted': kimikoColors.muted,
            '--kimiko-selected': kimikoColors.selected,
            '--kimiko-text': kimikoColors.text,
            '--kimiko-text-muted': kimikoColors.dimmed,
            '--kimiko-disabled-text': kimikoColors.disabledText,
            '--kimiko-border': kimikoColors.border,
            '--kimiko-border-strong': kimikoColors.borderStrong,
            '--kimiko-track': kimikoColors.track,
            '--kimiko-ink': kimikoColors.ink,
            '--kimiko-ink-hover': kimikoColors.inkHover,
            '--kimiko-on-ink': kimikoColors.onInk,
            '--kimiko-link': kimikoColors.link,
            '--kimiko-accent': kimikoColors.accent,
            '--kimiko-accent-soft': kimikoColors.muted,
            '--kimiko-accent-soft-hover': kimikoColors.selected,
            '--kimiko-shadow': 'rgb(60 45 20 / 6%)',
            '--kimiko-shadow-strong': 'rgb(60 45 20 / 18%)',
            '--kimiko-backdrop': 'rgb(29 28 26 / 32%)',
            '--kimiko-danger': kimikoToneColors.danger.text,
            '--kimiko-danger-surface': kimikoToneColors.danger.surface,
            '--kimiko-danger-border': kimikoToneColors.danger.border,
            '--kimiko-warning': kimikoToneColors.warning.text,
            '--kimiko-warning-surface': kimikoToneColors.warning.surface,
            '--kimiko-warning-border': kimikoToneColors.warning.border,
            '--kimiko-success': kimikoToneColors.success.text,
            '--kimiko-success-surface': kimikoToneColors.success.surface,
            '--kimiko-success-border': kimikoToneColors.success.border,
            '--kimiko-info': kimikoToneColors.info.text,
            '--kimiko-info-surface': kimikoToneColors.info.surface,
            '--kimiko-info-border': kimikoToneColors.info.border,
            '--kimiko-state-ok': kimikoStateColors.ok,
            '--kimiko-state-warning': kimikoStateColors.warning,
            '--kimiko-state-critical': kimikoStateColors.critical,
            '--kimiko-radius-control': kimikoRadius.control,
            '--kimiko-radius-card': kimikoRadius.card,
            '--kimiko-radius-sheet': kimikoRadius.sheet,
            '--kimiko-font-display': KIMIKO_FONT_DISPLAY,
            '--kimiko-ease': 'cubic-bezier(0.2, 0, 0, 1)'
        },
        light: {
            ...base.light,
            '--mantine-color-body': kimikoColors.body,
            '--mantine-color-default': kimikoColors.surface,
            '--mantine-color-default-border': kimikoColors.borderStrong,
            '--mantine-color-default-color': kimikoColors.text,
            '--mantine-color-default-hover': kimikoColors.muted,
            '--mantine-color-dimmed': kimikoColors.dimmed,
            '--mantine-color-text': kimikoColors.text,
            '--mantine-color-anchor': kimikoColors.link
        }
    }
}
