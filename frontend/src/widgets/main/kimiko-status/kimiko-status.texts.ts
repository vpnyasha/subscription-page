import { TSubscriptionPageLanguageCode } from '@remnawave/subscription-page-types'

/** Строки статуса и техработ, которых нет в baseTranslations. Фолбэк — английский. */
export interface IStatusTexts {
    autoHint: string
    bannerHint: string
    bannerTitle: string
    howToRefresh: string
    problem: string
    refreshSteps: [string, string, string]
    refreshTitle: string
    serversHint: string
    serversTitle: string
    support: string
    works: string
}

const RU: IStatusTexts = {
    autoHint: 'сам выбирает быстрый выход',
    bannerHint: 'Если не работает, обновите подписку в приложении.',
    bannerTitle: 'Идут технические работы',
    howToRefresh: 'Как обновить?',
    problem: 'проблема',
    refreshSteps: [
        'Откройте приложение, в котором подключаетесь (INCY, Happ…).',
        'Нажмите {icon} рядом с подпиской или потяните список серверов вниз.',
        'Выключите и снова включите VPN.'
    ],
    refreshTitle: 'Как обновить подписку',
    serversHint: 'Если ваш сервер с проблемой — выберите другой в приложении.',
    serversTitle: 'Состояние серверов',
    support: 'Не помогло — написать в поддержку',
    works: 'работает'
}

const EN: IStatusTexts = {
    autoHint: 'picks the fastest exit itself',
    bannerHint: 'If it does not work, refresh the subscription in the app.',
    bannerTitle: 'Maintenance in progress',
    howToRefresh: 'How to refresh?',
    problem: 'problem',
    refreshSteps: [
        'Open the app you connect with (INCY, Happ…).',
        'Tap {icon} next to the subscription or pull the server list down.',
        'Turn the VPN off and on again.'
    ],
    refreshTitle: 'How to refresh the subscription',
    serversHint: 'If your server has a problem, pick another one in the app.',
    serversTitle: 'Server status',
    support: 'Did not help — contact support',
    works: 'working'
}

export function getStatusTexts(lang: TSubscriptionPageLanguageCode): IStatusTexts {
    return lang === 'ru' ? RU : EN
}
