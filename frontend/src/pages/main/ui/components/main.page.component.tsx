import { Button, Center } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { TSubscriptionPagePlatformKey } from '@remnawave/subscription-page-types'
import { IconMessageCircle } from '@tabler/icons-react'
import {
    InstallationGuideConnector,
    KimikoMaintenanceBanner,
    KimikoServersBlock,
    RawKeysWidget,
    SubscriptionInfoHeroWidget,
    SubscriptionOtherWays,
    SubscriptionPersonalNote,
    SubscriptionTelegramRow,
    useKimikoStatus,
    useSubscriptionHero
} from '@widgets/main'
import clsx from 'clsx'

import { BRAND_LOGO_URL, DESKTOP_QUERY, INSTALL_ANCHOR_ID } from '@shared/constants'
import { MockSwitcher } from '@shared/dev/mock-switcher'
import { Page } from '@shared/ui'
import { LanguagePicker } from '@shared/ui/language-picker/language-picker.shared'
import { vibrate } from '@shared/utils/vibrate'

import { useAppConfig, useAppConfigStoreActions, useCurrentLang } from '@entities/app-config-store'

import classes from './main.page.module.css'

interface IMainPageComponentProps {
    isMobile: boolean
    platform: TSubscriptionPagePlatformKey | undefined
}

/*
 * У форка один вид блока подписки, поэтому любой вариант из конфига панели
 * рисуется карточкой статуса. Скрыть блок целиком по-прежнему можно.
 */
const SUBSCRIPTION_INFO_BLOCK_VISIBLE = {
    cards: true,
    collapsed: true,
    expanded: true,
    hidden: false
} as const

export const MainPageComponent = ({ isMobile, platform }: IMainPageComponentProps) => {
    const config = useAppConfig()
    const currentLang = useCurrentLang()
    const { setLanguage } = useAppConfigStoreActions()
    const hero = useSubscriptionHero()
    const kimikoStatus = useKimikoStatus()

    // Начальное значение — сразу из matchMedia: иначе ПК на первом кадре
    // рисовался бы телефонной колонкой и перескакивал.
    const isDesktop = useMediaQuery(DESKTOP_QUERY, window.matchMedia(DESKTOP_QUERY).matches, {
        getInitialValueInEffect: false
    })

    const brandName = config.brandingSettings.title
    const supportUrl = config.brandingSettings.supportUrl

    const hasPlatformApps: Record<TSubscriptionPagePlatformKey, boolean> = {
        ios: Boolean(config.platforms.ios?.apps.length),
        android: Boolean(config.platforms.android?.apps.length),
        linux: Boolean(config.platforms.linux?.apps.length),
        macos: Boolean(config.platforms.macos?.apps.length),
        windows: Boolean(config.platforms.windows?.apps.length),
        androidTV: Boolean(config.platforms.androidTV?.apps.length),
        appleTV: Boolean(config.platforms.appleTV?.apps.length)
    }

    const atLeastOnePlatformApp = Object.values(hasPlatformApps).some((value) => value)

    const isSubscriptionInfoVisible =
        SUBSCRIPTION_INFO_BLOCK_VISIBLE[config.uiConfig.subscriptionInfoBlockType]

    const { canConnect } = hero
    const showLinks = canConnect && !hero.hideGetLink

    const header = (
        <header className={classes.head}>
            <div className={classes.mark}>
                {/* Знак — тот же SVG-мастер, что фавикон и иконка мини-апы. */}
                <img alt="" className={classes.logo} src={BRAND_LOGO_URL} />
                <div className={classes.name}>{brandName || 'Kimiko'}</div>
            </div>
            {supportUrl !== '' && (
                <Button
                    className={classes.help}
                    component="a"
                    href={supportUrl}
                    leftSection={<IconMessageCircle size={16} stroke={1.75} />}
                    onClick={() => vibrate('tap')}
                    rel="noopener noreferrer"
                    target="_blank"
                    variant="default"
                >
                    {hero.texts.help}
                </Button>
            )}
        </header>
    )

    const statusCard = isSubscriptionInfoVisible && <SubscriptionInfoHeroWidget hero={hero} />
    const telegramRow = canConnect && <SubscriptionTelegramRow hero={hero} />
    const otherWays = showLinks && <SubscriptionOtherWays hero={hero} isDesktop={isDesktop} />
    const note = <SubscriptionPersonalNote hero={hero} />
    // Техработы — над карточкой статуса, серверы — внизу, перед «Ссылка личная…».
    const banner = <KimikoMaintenanceBanner status={kimikoStatus} supportUrl={supportUrl} />
    const servers = <KimikoServersBlock status={kimikoStatus} />

    const install = canConnect && atLeastOnePlatformApp && (
        /* Якорь для главной кнопки карточки: «Подключиться» прокручивает сюда. */
        <div id={INSTALL_ANCHOR_ID}>
            <InstallationGuideConnector
                hasPlatformApps={hasPlatformApps}
                isDesktop={isDesktop}
                platform={platform}
            />
        </div>
    )

    const bottom = (
        <div className={classes.bottom}>
            {canConnect && <RawKeysWidget isMobile={isMobile} />}
            <Center>
                <LanguagePicker
                    currentLang={currentLang}
                    locales={config.locales}
                    onLanguageChange={setLanguage}
                />
            </Center>
        </div>
    )

    const body = (() => {
        if (!canConnect) {
            return (
                // Без баннера техработ: подключаться не к чему, «обновите подписку»
                // тут только сбивает с главного — продления.
                <div className={clsx(classes.col, classes.narrow)}>
                    {statusCard}
                    {servers}
                    {note}
                </div>
            )
        }
        if (isDesktop) {
            // ПК: сверху статус и рядом «Другие способы» + Telegram одной высоты,
            // ниже — установка и серверы во всю ширину контейнера.
            return (
                <div className={classes.col}>
                    {banner}
                    <div className={classes.topRow}>
                        {statusCard}
                        {(otherWays || telegramRow) && (
                            <div className={clsx(classes.col, classes.side)}>
                                {otherWays}
                                {telegramRow}
                            </div>
                        )}
                    </div>
                    {install}
                    {servers}
                    {note}
                </div>
            )
        }
        return (
            <div className={classes.col}>
                {banner}
                {statusCard}
                {telegramRow}
                {install}
                {otherWays}
                {servers}
                {note}
            </div>
        )
    })()

    return (
        <Page>
            <div className={classes.wrap}>
                {header}
                {/* Стенд состояний: в прод-сборке import.meta.env.DEV — false,
                    ветка и импорт вырезаются целиком. */}
                {import.meta.env.DEV && (
                    <div style={{ marginBottom: 16 }}>
                        <MockSwitcher />
                    </div>
                )}
                {body}
                {bottom}
            </div>
        </Page>
    )
}
