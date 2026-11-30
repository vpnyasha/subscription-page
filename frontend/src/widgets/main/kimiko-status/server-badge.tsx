import { IconRocket } from '@tabler/icons-react'
import { ReactNode } from 'react'

import classes from './kimiko-status.module.css'

/*
 * Флаги — встроенным SVG, не эмодзи: Windows рисует эмодзи-флаги буквами.
 * Цвета — государственные, это не тема страницы, поэтому числами, а не токенами.
 * Все флаги в одном поле 28×20 — так они ровно стоят в плашке, пропорции
 * подогнаны, рамку и скругление даёт обёртка `.flag`.
 */
const W = 28
const H = 20

const FLAGS: Record<string, ReactNode> = {
    ee: (
        <>
            <rect fill="#0072ce" height={H / 3} width={W} />
            <rect fill="#000000" height={H / 3} width={W} y={H / 3} />
            <rect fill="#ffffff" height={H / 3} width={W} y={(2 * H) / 3} />
        </>
    ),
    de: (
        <>
            <rect fill="#000000" height={H / 3} width={W} />
            <rect fill="#dd0000" height={H / 3} width={W} y={H / 3} />
            <rect fill="#ffce00" height={H / 3} width={W} y={(2 * H) / 3} />
        </>
    ),
    fi: (
        <>
            <rect fill="#ffffff" height={H} width={W} />
            <rect fill="#002f6c" height={H} width={5} x={8} />
            <rect fill="#002f6c" height={5} width={W} y={7.5} />
        </>
    ),
    nl: (
        <>
            <rect fill="#ae1c28" height={H / 3} width={W} />
            <rect fill="#ffffff" height={H / 3} width={W} y={H / 3} />
            <rect fill="#21468b" height={H / 3} width={W} y={(2 * H) / 3} />
        </>
    )
}

/**
 * Содержимое квадратика слева от сервера: «Москва-Авто» (`auto`) — ракета,
 * известные страны — флаг, неизвестный ключ — буквы ключа, как раньше.
 */
export function ServerBadge({ serverKey }: { serverKey: string }) {
    if (serverKey === 'auto') {
        return (
            <div className={classes.code}>
                <IconRocket aria-hidden size={18} stroke={1.75} />
            </div>
        )
    }

    const flag = FLAGS[serverKey]
    if (flag === undefined) {
        return <div className={classes.code}>{serverKey.toUpperCase()}</div>
    }

    return (
        <div className={classes.code}>
            <span className={classes.flag}>
                <svg aria-hidden height={H} viewBox={`0 0 ${W} ${H}`} width={W}>
                    {flag}
                </svg>
            </span>
        </div>
    )
}
