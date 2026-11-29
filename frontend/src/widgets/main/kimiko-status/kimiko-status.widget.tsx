import { Button } from '@mantine/core'
import { IconAlertTriangle, IconMessageCircle, IconRefresh } from '@tabler/icons-react'

import { useTranslation } from '@shared/hooks'
import { openKimikoSheet } from '@shared/ui/kimiko-sheet'
import { vibrate } from '@shared/utils/vibrate'

import classes from './kimiko-status.module.css'
import { getStatusTexts, IStatusTexts } from './kimiko-status.texts'
import { IKimikoStatus } from './use-kimiko-status'

function openRefreshSheet(texts: IStatusTexts, supportUrl: string) {
    vibrate('tap')
    openKimikoSheet({
        title: texts.refreshTitle,
        render: () => (
            <>
                <ol className={classes.olist}>
                    {texts.refreshSteps.map((step) => {
                        const [before, after] = step.split('{icon}')
                        return (
                            <li key={step}>
                                {before}
                                {after !== undefined && (
                                    <>
                                        <IconRefresh className={classes.inlineIcon} size={16} />
                                        {after}
                                    </>
                                )}
                            </li>
                        )
                    })}
                </ol>
                {supportUrl !== '' && (
                    <Button
                        className={classes.support}
                        component="a"
                        fullWidth
                        href={supportUrl}
                        leftSection={<IconMessageCircle size={18} stroke={1.75} />}
                        radius="md"
                        rel="noopener noreferrer"
                        target="_blank"
                        variant="default"
                    >
                        {texts.support}
                    </Button>
                )}
            </>
        )
    })
}

interface IProps {
    status: IKimikoStatus | null
    supportUrl: string
}

/** Баннер «Идут технические работы» — только при `maintenance.enabled`. */
export function KimikoMaintenanceBanner({ status, supportUrl }: IProps) {
    const { currentLang } = useTranslation()
    if (!status?.maintenance.enabled) return null
    const texts = getStatusTexts(currentLang)

    return (
        <div className={classes.banner} role="status">
            <IconAlertTriangle className={classes.bannerIcon} size={20} stroke={1.75} />
            <div className={classes.grow}>
                <div className={classes.bannerTitle}>{texts.bannerTitle}</div>
                <div className={classes.bannerText}>{texts.bannerHint}</div>
                <button
                    className={classes.linkButton}
                    onClick={() => openRefreshSheet(texts, supportUrl)}
                    type="button"
                >
                    {texts.howToRefresh}
                </button>
            </div>
        </div>
    )
}

/** Код страны в квадрате: «Москва-Авто» — RU, остальные — ключ из BFF. */
const serverCode = (key: string) => (key === 'auto' ? 'RU' : key.toUpperCase())

/** «Состояние серверов»; `servers: null` (Prometheus недоступен) — блока нет. */
export function KimikoServersBlock({ status }: Pick<IProps, 'status'>) {
    const { currentLang } = useTranslation()
    if (!status?.servers?.length) return null
    const texts = getStatusTexts(currentLang)

    return (
        <div className={classes.servers}>
            <div className={classes.label}>{texts.serversTitle}</div>
            <div className={classes.list}>
                {status.servers.map((server) => (
                    <div className={classes.item} key={server.key}>
                        <div className={classes.code}>{serverCode(server.key)}</div>
                        <div className={classes.grow}>
                            <div className={classes.itemTitle}>{server.name}</div>
                            {server.key === 'auto' && (
                                <div className={classes.itemSub}>{texts.autoHint}</div>
                            )}
                        </div>
                        <span className={classes.state} data-warn={!server.ok || undefined}>
                            <span className={classes.dot} />
                            {server.ok ? texts.works : texts.problem}
                        </span>
                    </div>
                ))}
            </div>
            <p className={classes.hint}>{texts.serversHint}</p>
        </div>
    )
}
