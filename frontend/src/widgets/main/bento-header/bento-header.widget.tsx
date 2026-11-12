import { TSubscriptionPageLanguageCode } from '@remnawave/subscription-page-types'
import { IconSend } from '@tabler/icons-react'

import { vibrate } from '@shared/utils/vibrate'

import classes from './bento-header.module.css'

interface IProps {
    brandName: string
    currentLang: TSubscriptionPageLanguageCode
    /** Кнопка ссылки/QR — нужна, только когда блок подписки скрыт панелью. */
    linkSlot?: React.ReactNode
    supportUrl: string
}

const HELP: Record<string, string> = { ru: 'Помощь', en: 'Help' }

/**
 * Шапка «Бенто»: название словом, без логотипа и плашки, и чёрная таблетка
 * «Помощь». Поддержка на странице одна — здесь; в плитках её нет.
 */
export const BentoHeaderWidget = ({ brandName, currentLang, linkSlot, supportUrl }: IProps) => {
    return (
        <header className={classes.root}>
            <span className={classes.wordmark}>
                {brandName}
                <span aria-hidden="true" className={classes.dot}>
                    .
                </span>
            </span>

            <div className={classes.actions}>
                {linkSlot}
                {supportUrl !== '' && (
                    <a
                        className={classes.help}
                        href={supportUrl}
                        onClick={() => vibrate('tap')}
                        rel="noopener noreferrer"
                        target="_blank"
                    >
                        <IconSend size={16} stroke={1.8} />
                        {HELP[currentLang] ?? HELP.en}
                    </a>
                )}
            </div>
        </header>
    )
}
