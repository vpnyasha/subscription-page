import brandLogo from '@shared/assets/brand-logo.svg'

/**
 * Логотип форка. Захардкожен намеренно: панель отдаёт в brandingSettings.logoUrl
 * логотип Remnawave, а он не имеет отношения к оформлению этой страницы.
 *
 * Файл лежит в исходниках, а не на CDN: SVG меньше 4 КБ, и Vite вшивает его в
 * бандл data-URI — ни сетевого запроса, ни зависимости от куки session, которой
 * бэкенд закрывает /assets. Раньше логотип грузился с ru5p7eussw.cdn.twcstorage.ru;
 * домен перестал существовать, и в шапке висела битая картинка.
 */
export const BRAND_LOGO_URL = brandLogo

/** Бот Kimiko: продление подписки и управление устройствами. */
export const KIMIKO_BOT_URL = 'https://t.me/kimiko_vpnbot'
