import {
    TSubscriptionPageAppConfig,
    TSubscriptionPageButtonConfig,
    TSubscriptionPagePlatformKey
} from '@remnawave/subscription-page-types'
import {
    Box,
    Button,
    ButtonVariant,
    Card,
    Group,
    Menu,
    Stack,
    Title,
    UnstyledButton
} from '@mantine/core'
import { IconCheck, IconSelector } from '@tabler/icons-react'
import { useState } from 'react'
import clsx from 'clsx'

import { constructSubscriptionUrl } from '@shared/utils/construct-subscription-url'
import { useSubscription } from '@entities/subscription-info-store'
import { getIconFromLibrary } from '@shared/utils/config-parser'
import { TemplateEngine } from '@shared/utils/template-engine'
import { useAppConfig } from '@entities/app-config-store'
import { getActiveThemeName, showCopyNotification } from '@shared/constants'
import { copyText } from '@shared/utils/copy-text'
import { vibrate } from '@shared/utils/vibrate'
import { useTranslation } from '@shared/hooks'

import { IBlockRendererProps } from './components/blocks/renderer-block.interface'
import { InstallationGuideBento } from './installation-guide-bento'
import classes from './installation-guide.module.css'

export type TBlockVariant = 'accordion' | 'cards' | 'minimal' | 'timeline'

/**
 * Иконки платформ приходят из панели готовой SVG-разметкой, поэтому вставляем
 * их как есть. Обёртка задаёт размер: сами иконки приходят без него.
 */
function PlatformIcon({ svg }: { svg: string }) {
    return (
        <span
            dangerouslySetInnerHTML={{ __html: svg }}
            style={{ display: 'flex', alignItems: 'center', width: 20, height: 20 }}
        />
    )
}

interface IProps {
    BlockRenderer: React.ComponentType<IBlockRendererProps>
    hasPlatformApps: Record<TSubscriptionPagePlatformKey, boolean>
    isMobile: boolean
    platform: TSubscriptionPagePlatformKey | undefined
}

export const InstallationGuideConnector = (props: IProps) => {
    const { isMobile, hasPlatformApps, BlockRenderer, platform } = props

    const { t, currentLang, baseTranslations } = useTranslation()

    const { platforms, svgLibrary } = useAppConfig()
    const subscription = useSubscription()

    const [selectedAppIndex, setSelectedAppIndex] = useState(0)
    const [selectedPlatform, setSelectedPlatform] = useState<TSubscriptionPagePlatformKey>(() => {
        if (platform && hasPlatformApps[platform]) {
            return platform
        }

        const firstAvailable = (
            Object.keys(hasPlatformApps) as TSubscriptionPagePlatformKey[]
        ).find((key) => hasPlatformApps[key])
        return firstAvailable!
    })

    const platformApps = platforms[selectedPlatform]!.apps
    const selectedApp = platformApps[selectedAppIndex] ?? platformApps[0]

    const availablePlatforms = (
        Object.entries(hasPlatformApps) as [TSubscriptionPagePlatformKey, boolean][]
    )
        .filter(([_, hasApps]) => hasApps)
        .map(([platform]) => {
            const platformConfig = platforms[platform]!
            return {
                value: platform,
                label: t(platformConfig.displayName),
                icon: getIconFromLibrary(platformConfig.svgIconKey, svgLibrary)
            }
        })

    const subscriptionUrl = constructSubscriptionUrl(
        window.location.href,
        subscription.user.shortUuid
    )

    const handleButtonClick = async (button: TSubscriptionPageButtonConfig) => {
        let formattedUrl: string | undefined

        if (button.type === 'subscriptionLink' || button.type === 'copyButton') {
            formattedUrl = TemplateEngine.formatWithMetaInfo(button.link, {
                username: subscription.user.username,
                subscriptionUrl
            })
        }

        switch (button.type) {
            case 'copyButton': {
                if (!formattedUrl) return

                if (await copyText(formattedUrl)) {
                    showCopyNotification(
                        t(baseTranslations.linkCopied),
                        t(baseTranslations.linkCopiedToClipboard)
                    )
                }
                break
            }
            case 'external': {
                window.open(button.link, '_blank')
                break
            }
            case 'subscriptionLink': {
                if (!formattedUrl) return

                window.open(formattedUrl, '_blank')
                break
            }
            default:
                break
        }
    }

    const renderBlockButtons = (
        buttons: TSubscriptionPageButtonConfig[],
        variant: ButtonVariant
    ) => {
        if (buttons.length === 0) return null

        return (
            <Group gap="xs" wrap="wrap">
                {buttons.map((button, index) => (
                    <Button
                        key={index}
                        leftSection={
                            <span
                                dangerouslySetInnerHTML={{
                                    __html: getIconFromLibrary(button.svgIconKey, svgLibrary)
                                }}
                                style={{ display: 'flex', alignItems: 'center' }}
                            />
                        }
                        onClick={() => handleButtonClick(button)}
                        radius="md"
                        variant={variant}
                    >
                        {t(button.text)}
                    </Button>
                ))}
            </Group>
        )
    }

    const getIcon = (iconKey: string) => getIconFromLibrary(iconKey, svgLibrary)

    /* «Бенто» (суффикс -p у username): та же логика, своя разметка. */
    if (getActiveThemeName() === 'p') {
        return (
            <InstallationGuideBento
                apps={platformApps}
                currentLang={currentLang}
                fallbackTitle={t(baseTranslations.installationGuideHeader)}
                getIcon={getIcon}
                onAppSelect={setSelectedAppIndex}
                onButtonClick={handleButtonClick}
                onPlatformSelect={(value) => {
                    setSelectedPlatform(value)
                    setSelectedAppIndex(0)
                }}
                platforms={availablePlatforms}
                selectedAppIndex={selectedAppIndex}
                selectedPlatform={selectedPlatform}
                t={t}
            />
        )
    }

    return (
        <Card p={{ base: 'sm', xs: 'md', sm: 'lg', md: 'xl' }} radius="lg">
            <Stack gap="md">
                <Group gap="sm" justify="space-between">
                    <Title c="var(--mantine-color-text)" fw={600} order={4}>
                        {t(baseTranslations.installationGuideHeader)}
                    </Title>

                    {/* Свой дропдаун вместо NativeSelect: нативный список на
                        телефоне рисует система, и иконки платформ в нём теряются
                        — остаются одни названия. Иконки те же, из svgLibrary
                        панели, что и в закрытой кнопке. */}
                    {availablePlatforms.length > 1 && (
                        <Menu
                            classNames={{ dropdown: classes.platformDropdown }}
                            position="bottom-end"
                            radius="md"
                            width={180}
                            withArrow={false}
                        >
                            <Menu.Target>
                                <Button
                                    classNames={{
                                        root: classes.platformSelect,
                                        label: classes.platformSelectLabel
                                    }}
                                    justify="space-between"
                                    leftSection={
                                        <PlatformIcon
                                            svg={
                                                availablePlatforms.find(
                                                    (opt) => opt.value === selectedPlatform
                                                )!.icon
                                            }
                                        />
                                    }
                                    /* Menu.Target объединяет свой обработчик
                                       с нашим, так что список всё равно
                                       раскрывается. */
                                    onClick={() => vibrate('tap')}
                                    radius="md"
                                    rightSection={<IconSelector size={16} />}
                                    size="sm"
                                    variant="default"
                                    w={150}
                                >
                                    {
                                        availablePlatforms.find(
                                            (opt) => opt.value === selectedPlatform
                                        )!.label
                                    }
                                </Button>
                            </Menu.Target>

                            <Menu.Dropdown>
                                {availablePlatforms.map((opt) => (
                                    <Menu.Item
                                        key={opt.value}
                                        leftSection={<PlatformIcon svg={opt.icon} />}
                                        onClick={() => {
                                            vibrate([80])
                                            setSelectedPlatform(opt.value)
                                            setSelectedAppIndex(0)
                                        }}
                                        rightSection={
                                            opt.value === selectedPlatform ? (
                                                <IconCheck size={16} />
                                            ) : null
                                        }
                                    >
                                        {opt.label}
                                    </Menu.Item>
                                ))}
                            </Menu.Dropdown>
                        </Menu>
                    )}
                </Group>

                {platformApps.length > 0 && (
                    <Box>
                        <div className={classes.appsGrid}>
                            {platformApps.map((app: TSubscriptionPageAppConfig, index: number) => {
                                const isActive = index === selectedAppIndex
                                const hasIcon = Boolean(app.svgIconKey)

                                return (
                                    <UnstyledButton
                                        className={clsx(
                                            classes.appButton,
                                            isActive && classes.appButtonActive,
                                            app.featured && classes.appButtonFeatured
                                        )}
                                        key={app.name}
                                        onClick={() => {
                                            vibrate('toggle')
                                            setSelectedAppIndex(index)
                                        }}
                                    >
                                        {app.featured && <span className={classes.featuredBadge} />}
                                        {hasIcon && (
                                            <span
                                                className={clsx(
                                                    classes.bgIcon,
                                                    isActive && classes.bgIconActive
                                                )}
                                                dangerouslySetInnerHTML={{
                                                    __html: getIconFromLibrary(
                                                        app.svgIconKey!,
                                                        svgLibrary
                                                    )
                                                }}
                                            />
                                        )}
                                        <span className={classes.appName}>{app.name}</span>
                                    </UnstyledButton>
                                )
                            })}
                        </div>

                        {selectedApp && (
                            <BlockRenderer
                                blocks={selectedApp.blocks}
                                currentLang={currentLang}
                                getIconFromLibrary={getIcon}
                                isMobile={isMobile}
                                renderBlockButtons={renderBlockButtons}
                                svgLibrary={svgLibrary}
                            />
                        )}
                    </Box>
                )}
            </Stack>
        </Card>
    )
}
