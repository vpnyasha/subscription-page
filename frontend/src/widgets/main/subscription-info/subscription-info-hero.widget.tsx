import { ActionIcon, Button, Image } from '@mantine/core'
import {
    IconArrowDown,
    IconCheck,
    IconChevronRight,
    IconCopy,
    IconExternalLink,
    IconLink,
    IconMessageCircle,
    IconQrcode,
    IconSend
} from '@tabler/icons-react'
import clsx from 'clsx'
import { ReactNode } from 'react'

import { ACCOUNT_LABEL } from '@shared/constants'
import { vibrate } from '@shared/utils/vibrate'

import classes from './subscription-info-hero.module.css'
import { useSubscriptionHero } from './use-subscription-hero'

export type TSubscriptionHero = ReturnType<typeof useSubscriptionHero>

interface IHeroProps {
    hero: TSubscriptionHero
}

type TBadgeClass = 'danger' | 'info' | 'neutral' | 'success' | 'warning'

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/**
 * Карточка статуса — как на главной мини-апы: бейдж и ID, крупно срок,
 * подстрока, шкала, трафик и ОДНА главная кнопка по состоянию. Состояние
 * решает `subscription-info-hero.state.ts`, тексты — хук.
 */
export const SubscriptionInfoHeroWidget = ({ hero }: IHeroProps) => {
    const {
        badge,
        botUrl,
        displayName,
        expiresLine,
        expiresValue,
        handleConnect,
        handleCopyId,
        headline,
        state,
        supportUrl,
        texts,
        trafficLine,
        trafficValue
    } = hero

    const isCritical = state.kind === 'running' && state.tone === 'critical'

    const badgeClass: TBadgeClass = (() => {
        if (badge.tone === 'ok') return 'success'
        if (badge.tone === 'muted') return 'info'
        if (state.kind === 'limited') return 'danger'
        if (badge.tone === 'warning') return isCritical ? 'danger' : 'warning'
        return state.isRanOut ? 'danger' : 'neutral'
    })()

    const mainButton = ((): ReactNode => {
        const link = (label: string, href: string, icon: ReactNode) => (
            <Button
                className={classes.mainButton}
                color="kimiko"
                component="a"
                fullWidth
                href={href}
                leftSection={icon}
                onClick={() => vibrate('tap')}
                rel="noopener noreferrer"
                target="_blank"
                variant="filled"
            >
                {label}
            </Button>
        )
        const scroll = (label: string, primary: boolean) => (
            <Button
                className={classes.mainButton}
                color="kimiko"
                fullWidth
                leftSection={<IconArrowDown size={20} stroke={1.75} />}
                onClick={handleConnect}
                variant={primary ? 'filled' : 'default'}
            >
                {label}
            </Button>
        )

        if (state.kind === 'onboarding') return scroll(texts.connect, true)
        if (state.kind === 'running') {
            return state.tone === 'normal'
                ? scroll(texts.connectDevice, false)
                : link(texts.renew, botUrl, <IconSend size={20} stroke={1.75} />)
        }
        if (state.kind === 'limited') {
            return link(
                texts.support,
                supportUrl || botUrl,
                <IconMessageCircle size={20} stroke={1.75} />
            )
        }
        if (state.isRanOut) return link(texts.renew, botUrl, <IconSend size={20} stroke={1.75} />)
        return link(
            texts.support,
            supportUrl || botUrl,
            <IconMessageCircle size={20} stroke={1.75} />
        )
    })()

    const tone = state.kind === 'expired' ? 'expired' : state.tone

    return (
        <section className={classes.card} data-tone={tone}>
            <div className={classes.top}>
                <span className={classes.badge} data-badge={badgeClass}>
                    {badgeClass === 'success' && <IconCheck size={14} stroke={2} />}
                    {badge.label}
                </span>
                <button
                    className={clsx(classes.idChip, 'num')}
                    onClick={handleCopyId}
                    title={texts.idHint}
                    type="button"
                >
                    {ACCOUNT_LABEL} {displayName}
                    <IconCopy size={16} stroke={1.75} />
                </button>
            </div>

            {state.kind === 'onboarding' && (
                <>
                    <div className={clsx(classes.big, classes.compact)}>
                        {texts.neverConnectedTitle}
                    </div>
                    <p className={classes.text}>{texts.neverConnectedHint}</p>
                    {!state.isUnlimited && (
                        <div className={clsx(classes.meta, classes.metaGap, 'num')}>
                            {texts.subscriptionUntil.replace('{date}', expiresValue)}
                        </div>
                    )}
                </>
            )}

            {state.kind === 'running' && (
                <>
                    <div className={clsx(classes.big, 'num')} data-critical={isCritical}>
                        {expiresLine}
                    </div>
                    {!state.isUnlimited && (
                        <>
                            <div className={clsx(classes.sub, 'num')}>
                                {texts.left.replace('{value}', headline)}
                            </div>
                            <div className={classes.meter}>
                                <i
                                    className={clsx(state.progress > 0 && classes.meterFilled)}
                                    style={{ width: `${state.progress}%` }}
                                />
                            </div>
                        </>
                    )}
                    <div
                        className={clsx(classes.meta, state.isUnlimited && classes.metaGap, 'num')}
                    >
                        {trafficLine}
                    </div>
                </>
            )}

            {state.kind === 'limited' && (
                <>
                    <div className={clsx(classes.big, classes.compact, 'num')}>{trafficValue}</div>
                    <p className={classes.text}>{texts.limitedHint}</p>
                    {!state.isUnlimited && (
                        <div className={clsx(classes.meta, classes.metaGap, 'num')}>
                            {texts.subscriptionUntil.replace('{date}', expiresValue)}
                        </div>
                    )}
                </>
            )}

            {state.kind === 'expired' && (
                <>
                    <div className={clsx(classes.big, classes.compact)}>{headline}</div>
                    <p className={classes.text}>
                        {state.isRanOut
                            ? `${capitalize(expiresValue)}. ${texts.expiredHint}`
                            : texts.inactiveHint}
                    </p>
                </>
            )}

            {mainButton}
        </section>
    )
}

/** «Открыть Kimiko в Telegram» — только когда есть к чему подключаться. */
export const SubscriptionTelegramRow = ({ hero }: IHeroProps) => (
    <div className={classes.list}>
        <a
            className={classes.item}
            href={hero.botUrl}
            onClick={() => vibrate('tap')}
            rel="noopener noreferrer"
            target="_blank"
        >
            <span className={classes.itemIcon}>
                <IconSend size={20} stroke={1.75} />
            </span>
            <span className={classes.grow}>
                <span className={classes.itemTitle}>{hero.texts.telegram}</span>
                <span className={classes.itemSub}>{hero.texts.telegramHint}</span>
            </span>
            <IconExternalLink className={classes.chev} size={20} stroke={1.75} />
        </a>
    </div>
)

interface IOtherWaysProps extends IHeroProps {
    isDesktop: boolean
}

/**
 * «Другие способы»: ссылка и QR. На телефоне QR открывается шторкой (его
 * некому сканировать с того же экрана), на ПК стоит прямо на странице —
 * телефон наводят на монитор.
 */
export const SubscriptionOtherWays = ({ hero, isDesktop }: IOtherWaysProps) => {
    const { handleCopy, handleShowQr, qrDataUrl, subscriptionUrl, texts } = hero
    const shortUrl = subscriptionUrl.replace(/^https?:\/\//, '')

    if (isDesktop) {
        return (
            <div>
                <div className={classes.label}>{texts.otherWays}</div>
                <div className={classes.plainCard}>
                    <div className={classes.qrInline}>
                        <Image alt="QR" className={classes.qrSmall} src={qrDataUrl} />
                        <div className={classes.grow}>
                            <div className={classes.itemTitle}>{texts.setupPhone}</div>
                            <div className={classes.itemSub}>{texts.setupPhoneHint}</div>
                        </div>
                    </div>
                    <div className={clsx(classes.sublink, classes.sublinkRow)}>
                        <span className={classes.trunc}>{shortUrl}</span>
                        <ActionIcon
                            aria-label={texts.copyLink}
                            color="gray"
                            onClick={handleCopy}
                            size={32}
                            variant="subtle"
                        >
                            <IconCopy size={16} stroke={1.75} />
                        </ActionIcon>
                    </div>
                    <Button
                        className={classes.secondaryButton}
                        fullWidth
                        leftSection={<IconCopy size={20} stroke={1.75} />}
                        onClick={handleCopy}
                        variant="default"
                    >
                        {texts.copyLink}
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div>
            <div className={classes.label}>{texts.otherWays}</div>
            <div className={classes.list}>
                <div className={classes.item}>
                    <span className={classes.itemIcon}>
                        <IconLink size={20} stroke={1.75} />
                    </span>
                    <span className={classes.grow}>
                        <span className={classes.itemTitle}>{texts.copyLink}</span>
                        <span className={clsx(classes.itemSub, classes.trunc)}>{shortUrl}</span>
                    </span>
                    <ActionIcon
                        aria-label={texts.copyLink}
                        className={classes.boxedIcon}
                        onClick={handleCopy}
                        size={36}
                        variant="default"
                    >
                        <IconCopy size={16} stroke={1.75} />
                    </ActionIcon>
                </div>
                <button className={classes.item} onClick={handleShowQr} type="button">
                    <span className={classes.itemIcon}>
                        <IconQrcode size={20} stroke={1.75} />
                    </span>
                    <span className={classes.grow}>
                        <span className={classes.itemTitle}>{texts.qr}</span>
                        <span className={classes.itemSub}>{texts.qrHint}</span>
                    </span>
                    <IconChevronRight className={classes.chev} size={20} stroke={1.75} />
                </button>
            </div>
        </div>
    )
}

/** «Ссылка личная — не пересылайте её другим.» */
export const SubscriptionPersonalNote = ({ hero }: IHeroProps) => (
    <p className={classes.note}>{hero.texts.personalLink}</p>
)
