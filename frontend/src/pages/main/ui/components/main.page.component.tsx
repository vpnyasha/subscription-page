import { Box, Center, Container, Group, Image, Stack, Title } from '@mantine/core'
import { TSubscriptionPagePlatformKey } from '@remnawave/subscription-page-types'

import {
    AccordionBlockRenderer,
    BentoHeaderWidget,
    CardsBlockRenderer,
    InstallationGuideConnector,
    MinimalBlockRenderer,
    RawKeysWidget,
    SubscriptionInfoBentoWidget,
    SubscriptionInfoHeroWidget,
    SubscriptionLinkWidget,
    TimelineBlockRenderer
} from '@widgets/main'
import { useAppConfig, useAppConfigStoreActions, useCurrentLang } from '@entities/app-config-store'
import { LanguagePicker } from '@shared/ui/language-picker/language-picker.shared'
import { BRAND_LOGO_URL, getActiveThemeName, INSTALL_ANCHOR_ID } from '@shared/constants'
import { MockSwitcher } from '@shared/dev/mock-switcher'
import { Page } from '@shared/ui'

interface IMainPageComponentProps {
    isMobile: boolean
    platform: TSubscriptionPagePlatformKey | undefined
}

const BLOCK_RENDERERS = {
    cards: CardsBlockRenderer,
    timeline: TimelineBlockRenderer,
    accordion: AccordionBlockRenderer,
    minimal: MinimalBlockRenderer
} as const

/*
 * У форка один вид блока подписки на тему, поэтому любой вариант из конфига
 * панели рисуется одинаково: в обычной теме — карточкой, в «Бенто» (суффикс
 * `-p` у username) — плитками. Скрыть блок целиком по-прежнему можно.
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

    const brandName = config.brandingSettings.title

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

    // Тема читается при отрисовке, а не при загрузке модуля: dev-стенд
    // (?theme=p) ставит её уже после того, как модули импортированы.
    const isBento = getActiveThemeName() === 'p'

    return (
        <Page>
            <Container maw={1200} pt="md" px={{ base: 'md', sm: 'lg', md: 'xl' }}>
                {isBento ? (
                    <BentoHeaderWidget
                        brandName={brandName}
                        currentLang={currentLang}
                        linkSlot={
                            <SubscriptionLinkWidget
                                hideGetLink={
                                    config.baseSettings.hideGetLinkButton ||
                                    isSubscriptionInfoVisible
                                }
                                supportUrl=""
                            />
                        }
                        supportUrl={config.brandingSettings.supportUrl}
                    />
                ) : (
                    /* Вертикальные отступы заданы в CSS: на телефоне шапка
                       прибавляет к верхнему высоту статус-бара. */
                    <Box className="header-wrapper" px={{ base: 'sm', xs: 'md', sm: 'lg', md: 'xl' }}>
                        <Group justify="space-between">
                            <Group gap="sm" style={{ userSelect: 'none' }} wrap="nowrap">
                                <Image
                                    alt="logo"
                                    fit="contain"
                                    src={BRAND_LOGO_URL}
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        flexShrink: 0
                                    }}
                                />
                                <Title c="kimiko" fw={700} order={4} size="lg">
                                    {brandName}
                                </Title>
                            </Group>

                            {/* Ссылка и QR живут в блоке подписки, поэтому в шапке
                                кнопка нужна лишь когда блок скрыт настройкой панели. */}
                            <SubscriptionLinkWidget
                                hideGetLink={
                                    config.baseSettings.hideGetLinkButton || isSubscriptionInfoVisible
                                }
                                supportUrl={config.brandingSettings.supportUrl}
                            />
                        </Group>
                    </Box>
                )}
            </Container>

            <Container
                maw={1200}
                pb="xl"
                px={{ base: 'md', sm: 'lg', md: 'xl' }}
                style={{
                    position: 'relative',
                    zIndex: 1,
                    /* Зазор под шапкой: на узком экране в него попадает лицо
                       декоративной фигуры (см. --kimiko-content-top). */
                    paddingTop: 'var(--kimiko-content-top)'
                }}
            >
                <Stack gap="var(--kimiko-stack-gap)">
                    {/* Стенд состояний блока подписки: в прод-сборке
                        import.meta.env.DEV становится false, ветка и импорт
                        вырезаются целиком. */}
                    {import.meta.env.DEV && <MockSwitcher />}

                    {isSubscriptionInfoVisible &&
                        (isBento ? (
                            <SubscriptionInfoBentoWidget />
                        ) : (
                            <SubscriptionInfoHeroWidget isMobile={isMobile} />
                        ))}

                    {atLeastOnePlatformApp && (
                        /* Якорь для кнопки «Подключиться» у ни разу не
                           подключавшегося пользователя. */
                        <div id={INSTALL_ANCHOR_ID}>
                            <InstallationGuideConnector
                                BlockRenderer={
                                    BLOCK_RENDERERS[config.uiConfig.installationGuidesBlockType]
                                }
                                hasPlatformApps={hasPlatformApps}
                                isMobile={isMobile}
                                platform={platform}
                            />
                        </div>
                    )}

                    <RawKeysWidget isMobile={isMobile} />

                    <Center>
                        <LanguagePicker
                            currentLang={currentLang}
                            locales={config.locales}
                            onLanguageChange={setLanguage}
                        />
                    </Center>
                </Stack>
            </Container>
        </Page>
    )
}
