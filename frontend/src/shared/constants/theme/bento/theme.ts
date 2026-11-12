import { Card, createTheme, mergeThemeOverrides } from '@mantine/core'

import { theme as baseTheme } from '../theme'
import { bentoInk, bentoStone, bentoColors } from './palette'
import classes from './card.module.css'

/**
 * Тема «Бенто» — поверх обычной: оверрайды компонентов, брейкпоинты и
 * статусные цвета остаются общими, меняются палитра, шрифты, скругления и
 * карточка.
 *
 * Имя `kimiko` у основного цвета сохранено намеренно: компоненты по всему
 * форку зовут color="kimiko" и var(--mantine-color-kimiko-*), и так они
 * перекрашиваются без единой правки.
 */
export const bentoTheme = mergeThemeOverrides(
    baseTheme,
    createTheme({
        fontFamily:
            'Golos Text, Vazirmatn, Apple Color Emoji, Noto Sans SC, Twemoji Country Flags, sans-serif',
        headings: {
            fontFamily: 'Unbounded, Vazirmatn, Apple Color Emoji, Noto Sans SC, sans-serif',
            fontWeight: '700'
        },
        white: '#ffffff',
        black: bentoColors.text,
        colors: {
            kimiko: bentoInk,
            gray: bentoStone
        },
        radius: {
            xs: '6px',
            sm: '10px',
            md: '14px',
            lg: '24px',
            xl: '32px'
        },
        components: {
            Card: Card.extend({
                classNames: classes,
                defaultProps: {
                    radius: 'lg',
                    withBorder: false
                }
            })
        }
    })
)
