import { useEffect, useState } from 'react'

export interface IKimikoServer {
    key: string
    name: string
    ok: boolean
}

export interface IKimikoStatus {
    maintenance: { enabled: boolean }
    servers: IKimikoServer[] | null
}

/** Абсолютный путь, без CUSTOM_SUB_PREFIX: бэкенд исключает его из префикса. */
export const KIMIKO_STATUS_PATH = '/api/kimiko/status'

/**
 * Статус серверов и техработ с бэкенда страницы (он проксирует BFF мини-апы,
 * держит кэш 30 с и при любой ошибке отдаёт «техработ нет, серверов нет»).
 * Пока ответа нет или запрос упал — `null`: страница ничего лишнего не рисует.
 */
export function useKimikoStatus(): IKimikoStatus | null {
    const [status, setStatus] = useState<IKimikoStatus | null>(null)

    useEffect(() => {
        const controller = new AbortController()
        let url = KIMIKO_STATUS_PATH
        if (import.meta.env.DEV) {
            // Стенд: ?status=ok|null|maintenance подменяет ответ dev-плагина.
            const dev = new URLSearchParams(window.location.search).get('status')
            if (dev) url += `?dev=${encodeURIComponent(dev)}`
        }

        fetch(url, { signal: controller.signal, headers: { accept: 'application/json' } })
            .then((res) => (res.ok ? (res.json() as Promise<IKimikoStatus>) : null))
            .then((data) => {
                if (data && typeof data === 'object' && data.maintenance) setStatus(data)
            })
            .catch(() => undefined)

        return () => controller.abort()
    }, [])

    return status
}
