import { Button } from '@mantine/core'
import {
    TSubscriptionPageAppConfig,
    TSubscriptionPageButtonConfig,
    TSubscriptionPagePlatformKey
} from '@remnawave/subscription-page-types'
import { IconCheck, IconChevronRight } from '@tabler/icons-react'
import { useState } from 'react'

import { INSTALL_ANCHOR_ID, showCopyNotification } from '@shared/constants'
import { scrollToElement, useTranslation } from '@shared/hooks'
import { openKimikoSheet } from '@shared/ui/kimiko-sheet'
import { getIconFromLibrary, getLocalizedText } from '@shared/utils/config-parser'
import { constructSubscriptionUrl } from '@shared/utils/construct-subscription-url'
import { copyText } from '@shared/utils/copy-text'
import { plural } from '@shared/utils/plural'
import { TemplateEngine } from '@shared/utils/template-engine'
import { vibrate } from '@shared/utils/vibrate'

import { useAppConfig } from '@entities/app-config-store'
import { useSubscription } from '@entities/subscription-info-store'

import { isMonochromeSvg, recolorMonochromeSvg } from './app-logo'
import classes from './installation-guide.module.css'
import { getInstallTexts } from './installation-guide.texts'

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

/** Значок приложения как в макете: инициалы («Happ» → «Ha», «v2RayTun» → «v2»). */
function initials(name: string): string {
    const words = name.split(/[\s-]+/).filter(Boolean)
    return words.length > 1
        ? words
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
        : name.slice(0, 2)
}

/**
 * Значок приложения: логотип из `svgLibrary` панели по `svgIconKey` приложения,
 * как рисовал апстрим; ключа нет или он не найден в библиотеке — инициалы.
 * Монохромный логотип (белый под тёмную тему апстрима) — светлым на графитовой
 * плашке, цветной — как есть, без плашки (см. `app-logo.ts`).
 */
function AppIcon({
    app,
    className,
    svgLibrary
}: {
    app: TSubscriptionPageAppConfig
    className: string
    svgLibrary: Record<string, string>
}) {
    const svg = app.svgIconKey ? getIconFromLibrary(app.svgIconKey, svgLibrary) : undefined
    if (svg) {
        const mono = isMonochromeSvg(svg)
        return (
            <span
                className={`${className} ${classes.logo} ${mono ? classes.logoMono : classes.logoColor}`}
                dangerouslySetInnerHTML={{ __html: mono ? recolorMonochromeSvg(svg) : svg }}
            />
        )
    }
    return <span className={className}>{initials(app.name)}</span>
}

function pickApp(apps: TSubscriptionPageAppConfig[], name: string | null) {
    return apps.find((a) => a.name === name) ?? apps.find((a) => a.featured) ?? apps[0]
}

interface IProps {
    isDesktop: boolean
    hasPlatformApps: Record<TSubscriptionPagePlatformKey, boolean>
    platform: TSubscriptionPagePlatformKey | undefined
}

/**
 * Установка по макету: устройство (определено по UA, «Сменить» — шторка),
 * рекомендуемое приложение крупно, шаги по одному, остальные приложения списком.
 * Всё содержимое — из конфига панели: приложения, шаги, тексты и кнопки.
 */
export const InstallationGuideConnector = ({ hasPlatformApps, isDesktop, platform }: IProps) => {
    const { t, currentLang, baseTranslations } = useTranslation()
    const texts = getInstallTexts(currentLang)

    const { platforms, svgLibrary } = useAppConfig()
    const subscription = useSubscription()

    const [selectedPlatform, setSelectedPlatform] = useState<TSubscriptionPagePlatformKey>(() => {
        if (platform && hasPlatformApps[platform]) return platform
        return (Object.keys(hasPlatformApps) as TSubscriptionPagePlatformKey[]).find(
            (key) => hasPlatformApps[key]
        )!
    })
    const [appName, setAppName] = useState<string | null>(null)
    const [step, setStep] = useState(0)

    const platformConfig = platforms[selectedPlatform]!
    const platformName = t(platformConfig.displayName)
    const apps = platformConfig.apps
    const app = pickApp(apps, appName)
    const others = apps.filter((a) => a !== app)

    const availablePlatforms = (Object.keys(hasPlatformApps) as TSubscriptionPagePlatformKey[])
        .filter((key) => hasPlatformApps[key])
        .map((key) => ({
            key,
            name: t(platforms[key]!.displayName),
            icon: getIconFromLibrary(platforms[key]!.svgIconKey, svgLibrary),
            count: platforms[key]!.apps.length
        }))

    const subscriptionUrl = constructSubscriptionUrl(
        window.location.href,
        subscription.user.shortUuid
    )

    const selectApp = (name: string) => {
        vibrate('toggle')
        setAppName(name)
        setStep(0)
        // На ПК список приложений стоит рядом с шагами — прокручивать некуда.
        if (isDesktop) return
        // Список «Других приложений» ниже шагов — возвращаем к началу установки.
        // Через Lenis: при активной плавной прокрутке нативный scrollIntoView не едет.
        const anchor = document.getElementById(INSTALL_ANCHOR_ID)
        if (anchor) scrollToElement(anchor)
    }

    const selectPlatform = (key: TSubscriptionPagePlatformKey) => {
        setSelectedPlatform(key)
        setAppName(null)
        setStep(0)
    }

    const openPlatformSheet = () => {
        vibrate('tap')
        openKimikoSheet({
            title: texts.platformTitle,
            render: (close) => (
                <>
                    <p className={`${classes.small} ${classes.muted} ${classes.sheetHint}`}>
                        {texts.platformHint}
                    </p>
                    <div className={classes.list}>
                        {availablePlatforms.map((p) => (
                            <button
                                className={classes.item}
                                data-on={p.key === selectedPlatform || undefined}
                                key={p.key}
                                onClick={() => {
                                    vibrate([80])
                                    selectPlatform(p.key)
                                    close()
                                }}
                                type="button"
                            >
                                <span className={classes.radio} />
                                <span className={classes.grow}>
                                    <span className={classes.itemTitle}>{p.name}</span>
                                    <span className={`${classes.small} ${classes.muted}`}>
                                        {plural(currentLang, p.count, texts.appsForms)}
                                    </span>
                                </span>
                                <PlatformIcon svg={p.icon} />
                            </button>
                        ))}
                    </div>
                </>
            )
        })
    }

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

    const blocks = app?.blocks ?? []
    const last = blocks.length - 1

    const renderStepButtons = (index: number) => {
        const buttons = blocks[index]!.buttons
        if (buttons.length === 0) {
            // Шаг без кнопок в конфиге: продвигаем сами, текст шага не трогаем.
            const isLast = index === last
            return (
                <Button
                    leftSection={isLast ? <IconCheck size={18} /> : undefined}
                    onClick={() => {
                        vibrate('tap')
                        setStep(index + 1)
                    }}
                    radius="md"
                    variant="default"
                >
                    {isLast ? texts.allWorks : texts.next}
                </Button>
            )
        }
        return buttons.map((button, j) => (
            <Button
                color="kimiko"
                key={j}
                leftSection={
                    <span
                        dangerouslySetInnerHTML={{
                            __html: getIconFromLibrary(button.svgIconKey, svgLibrary)
                        }}
                        style={{ display: 'flex', alignItems: 'center' }}
                    />
                }
                onClick={() => {
                    vibrate('tap')
                    void handleButtonClick(button)
                    setStep(index + 1)
                }}
                radius="md"
                variant={j === 0 ? 'filled' : 'default'}
            >
                {t(button.text)}
            </Button>
        ))
    }

    const stepState = (i: number) => (i < step ? 'done' : i === step ? 'current' : 'next')

    const appPanel = app && (
        <div className={`${classes.card} ${classes.appCard}`}>
            <div className={classes.appHero}>
                <AppIcon app={app} className={classes.appIcon} svgLibrary={svgLibrary} />
                <div className={classes.grow}>
                    <div className={classes.appTitleRow}>
                        <h2 className={classes.appName}>{app.name}</h2>
                        {app.featured && <span className={classes.badge}>{texts.recommended}</span>}
                    </div>
                    <div className={`${classes.small} ${classes.muted}`}>
                        {plural(currentLang, blocks.length, texts.stepsForms)} · {texts.fewMinutes}
                    </div>
                </div>
            </div>

            <div className={classes.steps}>
                {blocks.map((block, i) => (
                    <div key={`${app.name}-${i}`}>
                        {i > 0 && <div className={classes.stepLine} />}
                        <div className={classes.step} data-state={stepState(i)}>
                            <div className={classes.stepNumber}>
                                {i < step ? <IconCheck size={14} stroke={2.25} /> : i + 1}
                            </div>
                            <div className={classes.stepBody}>
                                <button
                                    className={classes.stepHead}
                                    onClick={() => {
                                        vibrate('tap')
                                        setStep(i)
                                    }}
                                    type="button"
                                >
                                    <span
                                        className={classes.stepTitle}
                                        dangerouslySetInnerHTML={{
                                            __html: getLocalizedText(block.title, currentLang)
                                        }}
                                    />
                                    {i < step && (
                                        <span className={`${classes.small} ${classes.muted}`}>
                                            {texts.done}
                                        </span>
                                    )}
                                </button>
                                {i === step && (
                                    <>
                                        <p
                                            className={classes.stepDesc}
                                            dangerouslySetInnerHTML={{
                                                __html: getLocalizedText(
                                                    block.description,
                                                    currentLang
                                                )
                                            }}
                                        />
                                        <div className={classes.stepButtons}>
                                            {renderStepButtons(i)}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {blocks.length > 0 && step > last && (
                    <div className={classes.doneLine}>
                        <IconCheck size={16} stroke={2.25} />
                        {texts.finished}
                    </div>
                )}
            </div>
        </div>
    )

    if (isDesktop) {
        // Рекомендуемое — первым, остальные в порядке конфига.
        const ordered = [...apps].sort((a, b) => Number(b.featured) - Number(a.featured))
        return (
            <section className={classes.desk}>
                <h2 className={classes.deskTitle}>{texts.connectDevice}</h2>
                <div className={classes.deskGrid}>
                    <div className={classes.deskSide}>
                        <div className={classes.label}>{texts.platformLabel}</div>
                        <div className={classes.segments} role="tablist">
                            {availablePlatforms.map((p) => (
                                <button
                                    aria-selected={p.key === selectedPlatform}
                                    className={classes.segment}
                                    data-on={p.key === selectedPlatform || undefined}
                                    key={p.key}
                                    onClick={() => {
                                        vibrate('toggle')
                                        selectPlatform(p.key)
                                    }}
                                    role="tab"
                                    type="button"
                                >
                                    <PlatformIcon svg={p.icon} />
                                    {p.name}
                                </button>
                            ))}
                        </div>
                        <div className={classes.label}>{texts.appsTitle}</div>
                        <div className={classes.list}>
                            {ordered.map((a) => (
                                <button
                                    className={classes.item}
                                    data-on={a === app || undefined}
                                    key={a.name}
                                    onClick={() => selectApp(a.name)}
                                    type="button"
                                >
                                    <AppIcon
                                        app={a}
                                        className={classes.icon}
                                        svgLibrary={svgLibrary}
                                    />
                                    <span className={classes.grow}>
                                        <span className={classes.itemTitle}>{a.name}</span>
                                        <span className={`${classes.small} ${classes.muted}`}>
                                            {plural(currentLang, a.blocks.length, texts.stepsForms)}
                                        </span>
                                    </span>
                                    {a.featured && (
                                        <span className={classes.badge}>{texts.recommended}</span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className={classes.deskMain}>{appPanel}</div>
                </div>
            </section>
        )
    }

    return (
        <div>
            <div className={classes.label}>{texts.connectDevice}</div>

            <button
                className={`${classes.card} ${classes.devCard}`}
                onClick={openPlatformSheet}
                type="button"
            >
                <span className={classes.icon}>
                    <PlatformIcon svg={getIconFromLibrary(platformConfig.svgIconKey, svgLibrary)} />
                </span>
                <span className={classes.grow}>
                    <span className={`${classes.small} ${classes.muted}`}>{texts.detected}</span>
                    <span className={classes.strong}>{platformName}</span>
                </span>
                {availablePlatforms.length > 1 && (
                    <span className={classes.link}>{texts.change}</span>
                )}
            </button>

            {appPanel}

            {others.length > 0 && (
                <>
                    <div className={classes.label} style={{ marginTop: 22 }}>
                        {texts.otherApps(platformName)}
                    </div>
                    <div className={classes.list}>
                        {others.map((other) => (
                            <button
                                className={classes.item}
                                key={other.name}
                                onClick={() => selectApp(other.name)}
                                type="button"
                            >
                                <AppIcon
                                    app={other}
                                    className={classes.icon}
                                    svgLibrary={svgLibrary}
                                />
                                <span className={classes.grow}>
                                    <span className={classes.itemTitle}>{other.name}</span>
                                    <span className={`${classes.small} ${classes.muted}`}>
                                        {other.featured
                                            ? texts.recommendedLower
                                            : plural(
                                                  currentLang,
                                                  other.blocks.length,
                                                  texts.stepsForms
                                              )}
                                    </span>
                                </span>
                                <IconChevronRight className={classes.chev} size={18} />
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
