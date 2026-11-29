/**
 * Kimiko: статус серверов и техработ для страницы подписки.
 *
 * Источник — публичный `GET /app/public/status` BFF мини-апы. Страница не ходит
 * туда сама: другой домен (CORS) и лишняя зависимость браузера от мини-апы.
 * Бэкенд страницы проксирует с таймаутом и кэшем, а любая ошибка превращается в
 * заглушку «техработ нет, блока серверов нет» — страница подписки не должна
 * ломаться или показывать тревогу из-за того, что мини-апа недоступна.
 *
 * Файл без декораторов и алиасов путей — его напрямую гоняет `node --test`.
 */

export interface IKimikoServer {
    key: string;
    name: string;
    ok: boolean;
}

export interface IKimikoStatus {
    maintenance: { enabled: boolean };
    servers: IKimikoServer[] | null;
}

export const KIMIKO_STATUS_FALLBACK: IKimikoStatus = {
    maintenance: { enabled: false },
    servers: null,
};

export const KIMIKO_STATUS_DEFAULT_URL = 'https://app.kimiko.uk/app/public/status';

interface IOptions {
    url: string;
    timeoutMs?: number;
    ttlMs?: number;
    fetchImpl?: typeof fetch;
    now?: () => number;
    /** Куда сообщить об ошибке апстрима. Без него блок серверов пропадал молча. */
    warn?: (message: string) => void;
}

/** Адрес без query и фрагмента: в логе не должно оказаться токенов из строки запроса. */
function urlForLog(url: string): string {
    try {
        const parsed = new URL(url);
        return `${parsed.origin}${parsed.pathname}`;
    } catch {
        return url.split(/[?#]/)[0];
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Берём из ответа только нужные поля: наружу не уходит ничего лишнего. */
export function sanitizeKimikoStatus(raw: unknown): IKimikoStatus {
    if (!isRecord(raw)) return KIMIKO_STATUS_FALLBACK;

    const maintenance = isRecord(raw.maintenance) && raw.maintenance.enabled === true;

    let servers: IKimikoServer[] | null = null;
    if (Array.isArray(raw.servers)) {
        servers = raw.servers
            .filter(
                (s): s is IKimikoServer =>
                    isRecord(s) &&
                    typeof s.key === 'string' &&
                    typeof s.name === 'string' &&
                    typeof s.ok === 'boolean',
            )
            .map(({ key, name, ok }) => ({ key, name, ok }));
        if (servers.length === 0) servers = null;
    }

    return { maintenance: { enabled: maintenance }, servers };
}

/**
 * Возвращает функцию, отдающую статус. Кэшируется и удачный ответ, и заглушка:
 * лежащая мини-апа не должна получать запрос на каждое открытие страницы.
 * Одновременные запросы при пустом кэше делят одну загрузку.
 */
export function createKimikoStatusSource(options: IOptions): () => Promise<IKimikoStatus> {
    const {
        url,
        timeoutMs = 3000,
        ttlMs = 30_000,
        fetchImpl = fetch,
        now = Date.now,
        warn = () => undefined,
    } = options;

    /*
     * Заглушка кэшируется на тот же TTL, что и удачный ответ, поэтому load()
     * зовётся не чаще раза за TTL — и warn вместе с ним: лог не заливается при
     * лежащей мини-апе, но и не молчит.
     */
    const fail = (reason: string): IKimikoStatus => {
        warn(`Kimiko status: ${urlForLog(url)} недоступен (${reason}), блок серверов скрыт`);
        return KIMIKO_STATUS_FALLBACK;
    };

    let cached: { value: IKimikoStatus; at: number } | null = null;
    let inflight: Promise<IKimikoStatus> | null = null;

    const load = async (): Promise<IKimikoStatus> => {
        try {
            const res = await fetchImpl(url, {
                signal: AbortSignal.timeout(timeoutMs),
                headers: { accept: 'application/json' },
            });
            if (!res.ok) return fail(`HTTP ${res.status}`);
            return sanitizeKimikoStatus(await res.json());
        } catch (error) {
            return fail(error instanceof Error ? error.message : String(error));
        }
    };

    return async () => {
        if (cached && now() - cached.at < ttlMs) return cached.value;
        if (!inflight) {
            inflight = load().then((value) => {
                cached = { value, at: now() };
                inflight = null;
                return value;
            });
        }
        return inflight;
    };
}
