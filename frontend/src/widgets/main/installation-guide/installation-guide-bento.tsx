import {
    TSubscriptionPageAppConfig,
    TSubscriptionPageBlockConfig,
    TSubscriptionPageButtonConfig,
    TSubscriptionPageLanguageCode,
    TSubscriptionPageLocalizedText,
    TSubscriptionPagePlatformKey
} from '@remnawave/subscription-page-types'
import { UnstyledButton } from '@mantine/core'

import { getLocalizedText } from '@shared/utils/config-parser'
import { vibrate } from '@shared/utils/vibrate'

import classes from './installation-guide-bento.module.css'

/**
 * Гайд установки в теме «Бенто»: платформы и приложения — таблетками, шаги —
 * плитками с крупными номерами, последний шаг тёмный. Состояние (выбранная
 * платформа и приложение) и обработчики кнопок живут в
 * InstallationGuideConnector — здесь только разметка, поэтому поведение у двух
 * тем одно.
 */

interface IPlatformOption {
    label: string
    value: TSubscriptionPagePlatformKey
}

interface IProps {
    apps: TSubscriptionPageAppConfig[]
    currentLang: TSubscriptionPageLanguageCode
    fallbackTitle: string
    getIcon: (iconKey: string) => string
    onAppSelect: (index: number) => void
    onButtonClick: (button: TSubscriptionPageButtonConfig) => void
    onPlatformSelect: (platform: TSubscriptionPagePlatformKey) => void
    platforms: IPlatformOption[]
    selectedAppIndex: number
    selectedPlatform: TSubscriptionPagePlatformKey
    t: (text: TSubscriptionPageLocalizedText) => string
}

const TEXTS: Record<string, { app: string; title: (steps: number) => string }> = {
    ru: {
        app: 'Приложение',
        title: (steps) => {
            const form = new Intl.PluralRules('ru').select(steps)
            const word = form === 'one' ? 'шаг' : form === 'few' ? 'шага' : 'шагов'
            return `Подключить за ${steps} ${word}`
        }
    },
    en: {
        app: 'App',
        title: (steps) => `Connect in ${steps} ${steps === 1 ? 'step' : 'steps'}`
    }
}

export const InstallationGuideBento = (props: IProps) => {
    const {
        apps,
        currentLang,
        fallbackTitle,
        getIcon,
        onAppSelect,
        onButtonClick,
        onPlatformSelect,
        platforms,
        selectedAppIndex,
        selectedPlatform,
        t
    } = props

    const selectedApp = apps[selectedAppIndex] ?? apps[0]
    const blocks: TSubscriptionPageBlockConfig[] = selectedApp?.blocks ?? []

    // Заголовок со счётом шагов — только там, где есть склонения; в остальных
    // языках — заголовок из панели.
    const texts = TEXTS[currentLang]
    const title = texts && blocks.length > 0 ? texts.title(blocks.length) : fallbackTitle

    return (
        <section className={classes.root}>
            <div className={classes.head}>
                <h2 className={classes.title}>{title}</h2>

                {platforms.length > 1 && (
                    <div className={classes.pills} role="group">
                        {platforms.map((option) => (
                            <UnstyledButton
                                aria-pressed={option.value === selectedPlatform}
                                className={classes.pill}
                                data-active={option.value === selectedPlatform || undefined}
                                key={option.value}
                                onClick={() => {
                                    vibrate([80])
                                    onPlatformSelect(option.value)
                                }}
                            >
                                {option.label}
                            </UnstyledButton>
                        ))}
                    </div>
                )}
            </div>

            {apps.length > 1 && (
                <div className={classes.apps} role="group">
                    <span className={classes.appsLabel}>{texts?.app ?? ''}</span>
                    {apps.map((app, index) => (
                        <UnstyledButton
                            aria-pressed={index === selectedAppIndex}
                            className={classes.appPill}
                            data-active={index === selectedAppIndex || undefined}
                            key={app.name}
                            onClick={() => {
                                vibrate('toggle')
                                onAppSelect(index)
                            }}
                        >
                            {app.name}
                        </UnstyledButton>
                    ))}
                </div>
            )}

            <ol
                className={classes.steps}
                data-rest={blocks.length % 3}
            >
                {blocks.map((block, index) => {
                    const isLast = index === blocks.length - 1

                    return (
                        <li
                            className={classes.step}
                            data-last={isLast || undefined}
                            key={index}
                        >
                            <span aria-hidden="true" className={classes.number}>
                                {index + 1}
                            </span>
                            <h3
                                className={classes.stepTitle}
                                dangerouslySetInnerHTML={{
                                    __html: getLocalizedText(block.title, currentLang)
                                }}
                            />
                            <p
                                className={classes.stepText}
                                dangerouslySetInnerHTML={{
                                    __html: getLocalizedText(block.description, currentLang)
                                }}
                            />

                            {block.buttons.length > 0 && (
                                <div className={classes.buttons}>
                                    {block.buttons.map((button, buttonIndex) => (
                                        <UnstyledButton
                                            className={classes.button}
                                            data-kind={
                                                button.type === 'subscriptionLink'
                                                    ? 'accent'
                                                    : 'ink'
                                            }
                                            key={buttonIndex}
                                            onClick={() => onButtonClick(button)}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={classes.buttonIcon}
                                                dangerouslySetInnerHTML={{
                                                    __html: getIcon(button.svgIconKey)
                                                }}
                                            />
                                            <span className={classes.buttonLabel}>
                                                {t(button.text)}
                                            </span>
                                        </UnstyledButton>
                                    ))}
                                </div>
                            )}
                        </li>
                    )
                })}
            </ol>
        </section>
    )
}
