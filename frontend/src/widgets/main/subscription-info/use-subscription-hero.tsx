import { Image, Stack, Text } from '@mantine/core'
import { useEffect, useState } from 'react'
import { renderSVG } from 'uqr'

import {
    INSTALL_ANCHOR_ID,
    QR_CODE_COLORS,
    showCopyNotification,
    stripThemeSuffix
} from '@shared/constants'
import { constructSubscriptionUrl } from '@shared/utils/construct-subscription-url'
import { formatDate, isIndefiniteExpiration } from '@shared/utils/config-parser'
import { useSubscription } from '@entities/subscription-info-store'
import { scrollToElement, useTranslation } from '@shared/hooks'
import { useAppConfig } from '@entities/app-config-store'
import { openDimmedModal } from '@shared/utils/dim-modal'
import { copyText } from '@shared/utils/copy-text'
import { vibrate } from '@shared/utils/vibrate'

import { DAY_MS, getSubscriptionState, HOUR_MS, MINUTE_MS } from './subscription-info-hero.state'
import { formatNearMoment, getHeroTexts } from './subscription-info-hero.texts'
import classes from './subscription-info-hero.module.css'

export type TBadgeTone = 'expired' | 'muted' | 'ok' | 'warning'

/** Главное число блока, разобранное на части: «359» крупно, «дней» мельче. */
export interface IHeadlineParts {
    unit: string
    value: string
}

/**
 * Всё, что блок подписки знает о подписке, — без разметки. Им пользуются оба
 * вида блока: обычный (карточка) и «Бенто» (плитки), поэтому тексты, пороги и
 * действия у них не расходятся.
 */
export function useSubscriptionHero() {
    const { t, currentLang, baseTranslations } = useTranslation()
    const config = useAppConfig()
    const subscription = useSubscription()

    const { user } = subscription

    const texts = getHeroTexts(currentLang)

    /*
     * Отсчёт живой: страницу держат открытой подолгу, и без пересчёта остаток
     * замирал бы на значении момента загрузки — в последние часы это заметно.
     */
    const [now, setNow] = useState(() => Date.now())

    const state = getSubscriptionState(user, now)

    useEffect(() => {
        if (state.isUnlimited) return undefined

        const timer = setInterval(() => setNow(Date.now()), MINUTE_MS)
        return () => clearInterval(timer)
    }, [state.isUnlimited])

    const subscriptionUrl = constructSubscriptionUrl(
        window.location.href,
        subscription.user.shortUuid
    )

    /** Telegram ID без суффикса темы: человек должен видеть свой номер. */
    const displayName = stripThemeSuffix(user.username)

    /*
     * Склонение числительного берёт Intl: он знает правила CLDR и покрывает все
     * ветки русского — «1 час», «2 часа», «5 часов», «21 час», «22 часа».
     */
    const formatUnitParts = (
        value: number,
        unit: 'day' | 'hour' | 'minute'
    ): IHeadlineParts => {
        const parts = new Intl.NumberFormat(currentLang, {
            style: 'unit',
            unit,
            unitDisplay: 'long'
        }).formatToParts(value)

        return {
            value: parts
                .filter((part) => part.type === 'integer' || part.type === 'group')
                .map((part) => part.value)
                .join(''),
            unit: parts
                .filter((part) => part.type === 'unit')
                .map((part) => part.value)
                .join('')
                .trim()
        }
    }

    /*
     * Число с единицей — только у идущей ограниченной подписки. Последние сутки
     * отсчитываются часами, последний час — минутами. Округление вниз, но не
     * ниже единицы: «0 часов» не бывает — на этом рубеже строка уже показывает
     * минуты, а на нуле подписка истекла.
     */
    const headlineParts: IHeadlineParts | null = (() => {
        if (state.kind === 'expired' || state.isUnlimited) return null

        if (state.msLeft < HOUR_MS) {
            return formatUnitParts(Math.max(1, Math.floor(state.msLeft / MINUTE_MS)), 'minute')
        }
        if (state.msLeft < DAY_MS) {
            return formatUnitParts(Math.floor(state.msLeft / HOUR_MS), 'hour')
        }
        return formatUnitParts(Math.max(user.daysLeft, 1), 'day')
    })()

    /*
     * Выключенная вручную подписка со сроком в запасе — не «Истекла»: панель
     * отдаёт isActive = false, а дата ещё впереди.
     */
    const headline = (() => {
        if (state.kind === 'expired') {
            return state.isRanOut ? t(baseTranslations.expired) : t(baseTranslations.inactive)
        }
        if (headlineParts) return `${headlineParts.value} ${headlineParts.unit}`
        return t(baseTranslations.indefinitely)
    })()

    /*
     * Дата подменяется временем, когда до срока меньше суток: «11 августа 2026»
     * в день окончания — это сегодняшнее число, строка не сообщает ничего.
     */
    const expiresValue = (() => {
        if (state.isUnlimited || isIndefiniteExpiration(user.expiresAt)) {
            return t(baseTranslations.indefinitely)
        }

        return (
            formatNearMoment(user.expiresAt, currentLang, texts) ??
            formatDate(user.expiresAt, currentLang, baseTranslations)
        )
    })()

    const isTrafficUnlimited = user.trafficLimit === '0'

    const trafficValue = isTrafficUnlimited
        ? `${user.trafficUsed} / ∞`
        : `${user.trafficUsed} / ${user.trafficLimit}`

    const badge: { label: string; tone: TBadgeTone } = (() => {
        if (state.kind === 'onboarding') {
            return { label: texts.neverConnectedStatus, tone: 'muted' }
        }
        if (state.kind === 'expired') {
            return {
                label: state.isRanOut ? t(baseTranslations.expired) : t(baseTranslations.inactive),
                tone: 'expired'
            }
        }
        /*
         * На тревожных порогах бейдж уходит в янтарь и меняет слово: зелёная
         * «Активна» рядом с красной шкалой успокаивала ровно тогда, когда нужно
         * встревожить.
         */
        if (state.tone === 'critical' || state.tone === 'warning') {
            return { label: texts.expiring, tone: 'warning' }
        }
        return { label: t(baseTranslations.active), tone: 'ok' }
    })()

    const handleCopy = async () => {
        vibrate('drop')

        if (!(await copyText(subscriptionUrl))) return

        showCopyNotification(
            t(baseTranslations.linkCopied),
            t(baseTranslations.linkCopiedToClipboard)
        )
    }

    const handleConnect = () => {
        vibrate('tap')

        const target = document.getElementById(INSTALL_ANCHOR_ID)
        if (target) scrollToElement(target)
    }

    const handleShowQr = () => {
        vibrate('tap')

        const qrCode = renderSVG(subscriptionUrl, QR_CODE_COLORS)

        openDimmedModal({
            centered: true,
            title: t(baseTranslations.getLink),
            classNames: {
                content: classes.modalContent,
                header: classes.modalHeader,
                title: classes.modalTitle
            },
            children: (
                <Stack align="center">
                    <Image
                        src={`data:image/svg+xml;utf8,${encodeURIComponent(qrCode)}`}
                        style={{ borderRadius: 'var(--mantine-radius-md)' }}
                    />
                    <Text c="var(--mantine-color-text)" fw={600} size="lg" ta="center">
                        {t(baseTranslations.scanQrCode)}
                    </Text>
                    <Text c="dimmed" size="sm" ta="center">
                        {t(baseTranslations.scanQrCodeDescription)}
                    </Text>
                </Stack>
            )
        })
    }

    return {
        badge,
        displayName,
        expiresValue,
        handleConnect,
        handleCopy,
        handleShowQr,
        headline,
        headlineParts,
        /** Кнопки ссылки и QR скрыты настройкой панели. */
        hideGetLink: config.baseSettings.hideGetLinkButton,
        isTrafficUnlimited,
        state,
        subscriptionUrl,
        supportUrl: config.brandingSettings.supportUrl,
        t,
        baseTranslations,
        texts,
        trafficValue,
        user
    }
}
