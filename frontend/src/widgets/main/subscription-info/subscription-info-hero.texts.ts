import { TSubscriptionPageLanguageCode } from '@remnawave/subscription-page-types'
import dayjs from 'dayjs'

/**
 * Строки, которых нет в baseTranslations панели. Тот же приём, что в заглушке
 * `shared/ui/subscription-missing`: контракт панели трогать нельзя, а тексты
 * форку нужны, поэтому они живут рядом с виджетом. Фолбэк — английский.
 */
export interface IHeroTexts {
    connect: string
    connectDevice: string
    copyLink: string
    expiredHint: string
    expiring: string
    help: string
    idCopied: string
    idHint: string
    inactiveHint: string
    left: string
    limitedHint: string
    limitedStatus: string
    neverConnectedHint: string
    neverConnectedStatus: string
    neverConnectedTitle: string
    noLimit: string
    otherWays: string
    personalLink: string
    qr: string
    qrHint: string
    renew: string
    setupPhone: string
    setupPhoneHint: string
    subscriptionUntil: string
    support: string
    telegram: string
    telegramHint: string
    today: string
    tomorrow: string
    traffic: string
    trafficOf: string
    until: string
    yesterday: string
}

const TEXTS: Record<string, IHeroTexts> = {
    en: {
        connect: 'Connect',
        connectDevice: 'Connect a device',
        copyLink: 'Copy link',
        expiredHint:
            'Renew in Telegram — your link and app settings stay the same, nothing to reinstall.',
        expiring: 'Expiring',
        help: 'Help',
        idCopied: 'ID copied',
        idHint: 'Mention it when you contact support',
        inactiveHint: 'Access was turned off manually. Contact support — we’ll sort it out.',
        left: '{value} left',
        limitedHint: 'Your subscription traffic has run out. Message us — we’ll sort it out.',
        limitedStatus: 'Traffic limit',
        neverConnectedHint:
            'Your subscription is active, but no traffic has gone through it yet. Install the app and connect — it takes a couple of minutes.',
        neverConnectedStatus: 'Not connected',
        neverConnectedTitle: 'Let’s get you connected',
        noLimit: 'no limit',
        otherWays: 'Other ways',
        personalLink: 'This link is personal — don’t share it with others.',
        qr: 'QR code',
        qrHint: 'For another device or app',
        renew: 'Renew subscription',
        setupPhone: 'Set up your phone',
        setupPhoneHint:
            'Scan the QR code in the app on your phone — the subscription will be added automatically.',
        subscriptionUntil: 'Subscription until {date}',
        support: 'Contact support',
        telegram: 'Open Kimiko in Telegram',
        telegramHint: 'Renew your subscription and manage devices',
        today: 'today at {time}',
        tomorrow: 'tomorrow at {time}',
        traffic: 'Traffic',
        trafficOf: 'of {limit}',
        until: 'until {date}',
        yesterday: 'yesterday at {time}'
    },
    ru: {
        connect: 'Подключиться',
        connectDevice: 'Подключить устройство',
        copyLink: 'Скопировать ссылку',
        expiredHint:
            'Продлите в Telegram — ссылка и настройки в приложении останутся прежними, переустанавливать ничего не нужно.',
        expiring: 'Истекает',
        help: 'Помощь',
        idCopied: 'ID скопирован',
        idHint: 'Назовите его в поддержке',
        inactiveHint: 'Доступ выключен вручную. Напишите в поддержку — разберёмся.',
        left: 'осталось {value}',
        limitedHint: 'Трафик по подписке закончился. Напишите нам — разберёмся.',
        limitedStatus: 'Лимит трафика',
        neverConnectedHint:
            'Подписка активна, но трафика через неё ещё не проходило. Установите приложение и подключитесь — это займёт пару минут.',
        neverConnectedStatus: 'Не подключено',
        neverConnectedTitle: 'Вы ещё не подключались',
        noLimit: 'без лимита',
        otherWays: 'Другие способы',
        personalLink: 'Ссылка личная — не пересылайте её другим.',
        qr: 'QR-код',
        qrHint: 'Для другого устройства или приложения',
        renew: 'Продлить подписку',
        setupPhone: 'Настроить телефон',
        setupPhoneHint: 'Отсканируйте QR-код в приложении на телефоне — подписка добавится сама.',
        subscriptionUntil: 'Подписка до {date}',
        support: 'Написать в поддержку',
        telegram: 'Открыть Kimiko в Telegram',
        telegramHint: 'Продлить подписку и управлять устройствами',
        today: 'сегодня в {time}',
        tomorrow: 'завтра в {time}',
        traffic: 'Трафик',
        trafficOf: 'из {limit}',
        until: 'до {date}',
        yesterday: 'вчера в {time}'
    }
}

export const getHeroTexts = (lang: TSubscriptionPageLanguageCode): IHeroTexts =>
    TEXTS[lang] ?? TEXTS.en

/**
 * «11 августа 2026» в день, когда подписка кончается, — это сегодняшняя дата:
 * строка занимает место и не сообщает ничего. В пределах вчера—завтра дата
 * заменяется временем: «сегодня в 19:40».
 *
 * Возвращает null, если до даты больше суток, — тогда зовущий рисует обычную дату.
 */
export function formatNearMoment(
    date: Date | string,
    lang: TSubscriptionPageLanguageCode,
    texts: IHeroTexts
): null | string {
    const target = dayjs(date)

    // Считаем по календарным дням, а не по «меньше 24 часов»: в половине
    // первого ночи срок через 22 часа наступает завтра, а не сегодня.
    const dayShift = target.startOf('day').diff(dayjs().startOf('day'), 'day')

    if (Math.abs(dayShift) > 1) return null

    const time = new Intl.DateTimeFormat(lang, {
        hour: '2-digit',
        minute: '2-digit'
    }).format(target.toDate())

    const pattern = (() => {
        if (dayShift === 0) return texts.today
        if (dayShift === 1) return texts.tomorrow
        return texts.yesterday
    })()

    return pattern.replace('{time}', time)
}

const RU_BYTE_UNITS: Record<string, string> = {
    B: 'Б',
    KiB: 'КБ',
    MiB: 'МБ',
    GiB: 'ГБ',
    TiB: 'ТБ',
    PiB: 'ПБ'
}

/**
 * Панель отдаёт трафик строкой «176.60 GiB». По-русски — «176,6 ГБ»: запятая,
 * без хвостовых нулей, русские единицы. Другие языки и нераспознанное — как есть.
 */
export function localizeTraffic(value: string, lang: string): string {
    if (lang !== 'ru') return value
    const match = /^\s*([\d.]+)\s*([KMGTP]?i?B)\s*$/.exec(value)
    if (!match) return value
    const unit = RU_BYTE_UNITS[match[2]!]
    const num = Number(match[1])
    if (!unit || Number.isNaN(num)) return value
    const text = new Intl.NumberFormat('ru', { maximumFractionDigits: 2 }).format(num)
    return `${text} ${unit}`
}
