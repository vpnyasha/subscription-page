import { TSubscriptionPageLanguageCode } from '@remnawave/subscription-page-types'

import { IPluralForms } from '@shared/utils/plural'

/** Строки установки, которых нет в baseTranslations панели. Фолбэк — английский. */
export interface IInstallTexts {
    allWorks: string
    appsTitle: string
    appsForms: IPluralForms
    change: string
    connectDevice: string
    detected: string
    done: string
    finished: string
    fewMinutes: string
    next: string
    otherApps: (platform: string) => string
    platformHint: string
    platformLabel: string
    platformTitle: string
    recommended: string
    recommendedLower: string
    stepsForms: IPluralForms
}

const RU: IInstallTexts = {
    allWorks: 'Всё работает',
    appsTitle: 'Приложения',
    appsForms: { one: 'приложение', few: 'приложения', many: 'приложений', other: 'приложения' },
    change: 'Сменить',
    connectDevice: 'Подключить устройство',
    detected: 'Определили ваше устройство',
    done: 'готово',
    finished: 'Готово — VPN подключён. Сервер можно сменить в приложении.',
    fewMinutes: 'пара минут',
    next: 'Понятно, дальше',
    otherApps: (platform) => `Другие приложения для ${platform}`,
    platformHint: 'Определили автоматически — поменяйте, если ошиблись.',
    platformLabel: 'Устройство',
    platformTitle: 'Ваше устройство',
    recommended: 'Рекомендуем',
    recommendedLower: 'рекомендуем',
    stepsForms: { one: 'шаг', few: 'шага', many: 'шагов', other: 'шага' }
}

const EN: IInstallTexts = {
    allWorks: 'Everything works',
    appsTitle: 'Apps',
    appsForms: { one: 'app', other: 'apps' },
    change: 'Change',
    connectDevice: 'Connect a device',
    detected: 'We detected your device',
    done: 'done',
    finished: 'Done — VPN is connected. You can switch servers in the app.',
    fewMinutes: 'a couple of minutes',
    next: 'Got it, next',
    otherApps: (platform) => `Other apps for ${platform}`,
    platformHint: 'Detected automatically — change it if we got it wrong.',
    platformLabel: 'Device',
    platformTitle: 'Your device',
    recommended: 'Recommended',
    recommendedLower: 'recommended',
    stepsForms: { one: 'step', other: 'steps' }
}

export function getInstallTexts(lang: TSubscriptionPageLanguageCode): IInstallTexts {
    return lang === 'ru' ? RU : EN
}
