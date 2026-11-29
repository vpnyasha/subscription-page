import { Button, Image, Stack, Text } from '@mantine/core'
import { modals } from '@mantine/modals'
import { IconCopy } from '@tabler/icons-react'
import dayjs from 'dayjs'
import { useEffect, useMemo, useState } from 'react'
import { renderSVG } from 'uqr'

import {
    INSTALL_ANCHOR_ID,
    KIMIKO_BOT_URL,
    QR_CODE_COLORS,
    showCopyNotification,
    stripThemeSuffix
} from '@shared/constants'
import { scrollToElement, useTranslation } from '@shared/hooks'
import { formatDate, isIndefiniteExpiration } from '@shared/utils/config-parser'
import { constructSubscriptionUrl } from '@shared/utils/construct-subscription-url'
import { copyText } from '@shared/utils/copy-text'
import { openDimmedModal } from '@shared/utils/dim-modal'
import { vibrate } from '@shared/utils/vibrate'

import { useAppConfig } from '@entities/app-config-store'
import { useSubscription } from '@entities/subscription-info-store'

import classes from './subscription-info-hero.module.css'
import { DAY_MS, getSubscriptionState, HOUR_MS, MINUTE_MS } from './subscription-info-hero.state'
import { formatNearMoment, getHeroTexts, localizeTraffic } from './subscription-info-hero.texts'

export type TBadgeTone = 'expired' | 'muted' | 'ok' | 'warning'

/** Главное число блока, разобранное на части: «359» крупно, «дней» мельче. */
export interface IHeadlineParts {
    unit: string
    value: string
}

/**
 * Всё, что верх страницы знает о подписке, — без разметки. Хук зовёт страница
 * один раз и раздаёт результат карточке статуса, строке Telegram и «Другим
 * способам»: тексты, пороги и действия у них не расходятся, а раскладка
 * страницы (одна колонка у истёкшей) решается по тому же состоянию.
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
    const formatUnitParts = (value: number, unit: 'day' | 'hour' | 'minute'): IHeadlineParts => {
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
    const nearMoment = formatNearMoment(user.expiresAt, currentLang, texts)

    const expiresValue = (() => {
        if (state.isUnlimited || isIndefiniteExpiration(user.expiresAt)) {
            return t(baseTranslations.indefinitely)
        }

        if (nearMoment) return nearMoment
        // Апстримный формат «12 августа, 2027» — запятая по-русски лишняя.
        if (currentLang === 'ru') return dayjs(user.expiresAt).locale('ru').format('D MMMM YYYY')
        return formatDate(user.expiresAt, currentLang, baseTranslations)
    })()

    /*
     * Крупная строка карточки — срок: «до 28 декабря», а в пределах
     * вчера—завтра просто «сегодня в 19:40» (предлог там лишний).
     */
    const expiresLine =
        nearMoment === null && !state.isUnlimited && !isIndefiniteExpiration(user.expiresAt)
            ? texts.until.replace('{date}', expiresValue)
            : expiresValue

    const isTrafficUnlimited = user.trafficLimit === '0'
    const trafficUsed = localizeTraffic(user.trafficUsed, currentLang)
    const trafficLimit = localizeTraffic(user.trafficLimit, currentLang)

    const trafficLine = isTrafficUnlimited
        ? `${texts.traffic} ${trafficUsed} · ${texts.noLimit}`
        : `${texts.traffic} ${trafficUsed} ${texts.trafficOf.replace('{limit}', trafficLimit)}`

    const trafficValue = isTrafficUnlimited
        ? `${trafficUsed} / ∞`
        : `${trafficUsed} / ${trafficLimit}`

    const badge: { label: string; tone: TBadgeTone } = (() => {
        if (state.kind === 'onboarding') {
            return { label: texts.neverConnectedStatus, tone: 'muted' }
        }
        if (state.kind === 'limited') {
            return { label: texts.limitedStatus, tone: 'warning' }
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

    const handleCopyId = async () => {
        vibrate('drop')

        if (!(await copyText(displayName))) return

        showCopyNotification(texts.idCopied, displayName)
    }

    /** QR ссылки картинкой: на ПК он стоит прямо на странице, на телефоне — в шторке. */
    const qrDataUrl = useMemo(
        () =>
            `data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(subscriptionUrl, QR_CODE_COLORS))}`,
        [subscriptionUrl]
    )

    /*
     * Шторка снизу — это та же модалка Mantine (openDimmedModal держит
     * затемнение фильтром на #root, см. dim-modal), только прижатая к низу
     * экрана классами sheet*. Своё fixed-окно у нижнего края тинтило бы бар
     * Safari, а модалка в закрытом виде размонтирована.
     */
    const handleShowQr = () => {
        vibrate('tap')

        const modalId = openDimmedModal({
            title: t(baseTranslations.getLink),
            classNames: {
                inner: classes.sheetInner,
                content: classes.sheetContent,
                header: classes.sheetHeader,
                title: classes.sheetTitle,
                body: classes.sheetBody
            },
            transitionProps: { transition: 'slide-up', duration: 220 },
            children: (
                <Stack gap="sm">
                    <Text c="dimmed" size="sm">
                        {t(baseTranslations.scanQrCode)}
                    </Text>
                    <Image alt="QR" className={classes.qr} src={qrDataUrl} />
                    <Text c="dimmed" size="sm" ta="center">
                        {t(baseTranslations.scanQrCodeDescription)}
                    </Text>
                    <div className={classes.sublink}>{subscriptionUrl}</div>
                    <Button
                        color="kimiko"
                        fullWidth
                        leftSection={<IconCopy size={18} />}
                        onClick={() => {
                            void handleCopy()
                            modals.close(modalId)
                        }}
                        size="md"
                        variant="filled"
                    >
                        {texts.copyLink}
                    </Button>
                </Stack>
            )
        })
    }

    /**
     * Подключаться есть к чему: подписка не истекла и не выключена. Кончившийся
     * трафик (`limited`) установку и ссылку не прячет — после разговора с
     * поддержкой они снова нужны, переустанавливать ничего не надо.
     */
    const canConnect = state.kind !== 'expired'

    return {
        badge,
        botUrl: KIMIKO_BOT_URL,
        canConnect,
        expiresLine,
        handleCopyId,
        qrDataUrl,
        trafficLine,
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
