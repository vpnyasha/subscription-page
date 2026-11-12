import { IconCopy, IconPlugConnected, IconQrcode } from '@tabler/icons-react'
import { UnstyledButton } from '@mantine/core'
import clsx from 'clsx'

import { TelegramLogo } from '@shared/ui/telegram-logo'
import { ACCOUNT_LABEL } from '@shared/constants'
import { vibrate } from '@shared/utils/vibrate'

import { useSubscriptionHero } from './use-subscription-hero'
import classes from './subscription-info-bento.module.css'

/**
 * Блок подписки в теме «Бенто» (пользователи с суффиксом `-p`): плитки вместо
 * одной карточки. Данные и действия — те же, что у обычного блока
 * (useSubscriptionHero), отличается только раскладка.
 *
 * Каждый факт показан один раз:
 * - срок живёт на тёмной плитке во всю ширину — числом, а дата окончания
 *   строкой под шкалой;
 *   отдельной плитки с датой нет, у бессрочной строки с датой нет вовсе
 *   («Бессрочно» уже написано крупно);
 * - поддержка — только в шапке, отдельной плитки нет;
 * - ссылка — одна кнопка копирования, QR рядом, без повтора в шапке.
 */
export const SubscriptionInfoBentoWidget = () => {
    const {
        badge,
        baseTranslations,
        displayName,
        expiresValue,
        handleConnect,
        handleCopy,
        handleShowQr,
        headline,
        headlineParts,
        hideGetLink,
        isTrafficUnlimited,
        state,
        subscriptionUrl,
        supportUrl,
        t,
        texts,
        user
    } = useSubscriptionHero()

    const isOnboarding = state.kind === 'onboarding'
    const isExpired = state.kind === 'expired'

    const showRenew = isExpired && supportUrl !== ''
    const showLinkActions = !isExpired && !hideGetLink
    const hasActions = showRenew || showLinkActions

    // У новичка трафик нулевой — это и есть признак онбординга, а не факт.
    const showTraffic = !isOnboarding

    const linkLabel = subscriptionUrl.replace(/^https?:\/\//, '')

    return (
        <div className={classes.grid} data-has-actions={hasActions || undefined}>
            <section className={classes.main} data-tone={state.tone}>
                <div className={classes.mainTop}>
                    <span className={classes.mainLabel}>
                        {headlineParts && !isOnboarding ? texts.left : texts.subscription}
                    </span>
                    <span className={classes.badge} data-badge-tone={badge.tone}>
                        <span aria-hidden="true" className={classes.badgeDot} />
                        {badge.label}
                    </span>
                </div>

                {isOnboarding ? (
                    <div className={classes.onboarding}>
                        <h2 className={classes.onboardingTitle}>{texts.neverConnectedTitle}</h2>
                        <p className={classes.onboardingHint}>{texts.neverConnectedHint}</p>
                        <UnstyledButton className={classes.connect} onClick={handleConnect}>
                            <IconPlugConnected size={18} />
                            {texts.connect}
                        </UnstyledButton>
                    </div>
                ) : (
                    <>
                        {headlineParts ? (
                            <p className={classes.number}>
                                <span className={classes.numberValue}>{headlineParts.value}</span>
                                <span className={classes.numberUnit}>{headlineParts.unit}</span>
                            </p>
                        ) : (
                            <p className={classes.statusText}>{headline}</p>
                        )}

                        {/*
                            Шкала только у ограниченного срока: у бессрочной она
                            всегда полная, у истёкшей — пустая, и ничего не
                            сообщает. Минимум заполнения — как у обычного блока:
                            иначе три часа от месяца вырождаются в точку.
                        */}
                        {headlineParts && (
                            <div aria-hidden="true" className={classes.track}>
                                <div
                                    className={classes.fill}
                                    data-filled={state.progress > 0 || undefined}
                                    style={{ width: `${state.progress}%` }}
                                />
                            </div>
                        )}
                    </>
                )}

                {!state.isUnlimited && (
                    <p className={classes.expires}>
                        {/* Прошедшая дата — «Истекла», а не «Истекает»:
                            рядом крупное «Истекла», и будущее время спорило бы
                            с ним. У выключенной вручную дата впереди. */}
                        <span className={classes.expiresLabel}>
                            {state.isRanOut
                                ? t(baseTranslations.expired)
                                : t(baseTranslations.expires)}
                        </span>{' '}
                        {expiresValue}
                    </p>
                )}
            </section>

            {showTraffic && (
                <section className={classes.tile}>
                    <span className={classes.tileLabel}>{t(baseTranslations.bandwidth)}</span>
                    <span className={classes.tileValue}>{user.trafficUsed}</span>
                    <span className={classes.tileHint}>
                        {texts.trafficOf.replace(
                            '{limit}',
                            isTrafficUnlimited ? '∞' : user.trafficLimit
                        )}
                    </span>
                </section>
            )}

            <section className={clsx(classes.tile, classes.tileMuted, !showTraffic && classes.wide)}>
                <span className={classes.tileLabel}>{ACCOUNT_LABEL}</span>
                <span className={clsx(classes.tileValue, classes.idValue)}>{displayName}</span>
                <span className={classes.tileHint}>{texts.idHint}</span>
            </section>

            {showLinkActions && (
                <div className={classes.actions}>
                    <UnstyledButton className={classes.copy} onClick={handleCopy}>
                        <span aria-hidden="true" className={classes.copyIcon}>
                            <IconCopy size={24} />
                        </span>
                        <span className={classes.copyText}>
                            <span className={classes.copyTitle}>
                                {t(baseTranslations.copyLink)}
                            </span>
                            <span className={classes.copyUrl}>{linkLabel}</span>
                        </span>
                    </UnstyledButton>

                    <UnstyledButton
                        aria-label={t(baseTranslations.getLink)}
                        className={classes.qr}
                        onClick={handleShowQr}
                    >
                        <IconQrcode size={30} stroke={1.6} />
                        <span className={classes.qrLabel}>{texts.qr}</span>
                    </UnstyledButton>
                </div>
            )}

            {/* У истёкшей подписки ссылка мертва: единственное действие — продлить. */}
            {showRenew && (
                <a
                    className={classes.renew}
                    href={supportUrl}
                    onClick={() => vibrate('tap')}
                    rel="noopener noreferrer"
                    target="_blank"
                >
                    <span aria-hidden="true" className={classes.copyIcon}>
                        <TelegramLogo size={24} />
                    </span>
                    <span className={classes.copyTitle}>
                        {state.isRanOut ? texts.renew : texts.support}
                    </span>
                </a>
            )}
        </div>
    )
}
