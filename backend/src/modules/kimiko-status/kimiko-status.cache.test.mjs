// Запуск: npm test (node --test, TypeScript снимается самим Node).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';

// Пакет бэкенда — "type": "commonjs", и Node грузит ESM-синтаксис .ts-файла как
// CommonJS. Модуль без импортов, поэтому снимаем типы сами и грузим как ESM.
const source = readFileSync(new URL('./kimiko-status.cache.ts', import.meta.url), 'utf8');
const { createKimikoStatusSource, KIMIKO_STATUS_FALLBACK } = await import(
    `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
);

const UPSTREAM = {
    maintenance: { enabled: true, since: '2026-11-29T12:00:00+00:00' },
    servers: [
        { key: 'auto', name: 'Москва-Авто', ok: true },
        { key: 'de', name: 'Германия', ok: false },
    ],
    updated_at: '2026-11-29T18:24:35+00:00',
};

const jsonResponse = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

test('успех: отдаёт техработы и серверы без лишних полей', async () => {
    const get = createKimikoStatusSource({
        url: 'http://x',
        fetchImpl: async () => jsonResponse(UPSTREAM),
    });
    assert.deepEqual(await get(), {
        maintenance: { enabled: true },
        servers: [
            { key: 'auto', name: 'Москва-Авто', ok: true },
            { key: 'de', name: 'Германия', ok: false },
        ],
    });
});

test('servers: null у источника остаётся null', async () => {
    const get = createKimikoStatusSource({
        url: 'http://x',
        fetchImpl: async () => jsonResponse({ maintenance: { enabled: false }, servers: null }),
    });
    assert.deepEqual(await get(), { maintenance: { enabled: false }, servers: null });
});

test('таймаут → заглушка', async () => {
    // fetch, который отвечает только на abort — как зависший upstream.
    const hanging = (_url, init) =>
        new Promise((_resolve, reject) => {
            init.signal.addEventListener('abort', () => reject(init.signal.reason));
        });
    const started = Date.now();
    const get = createKimikoStatusSource({ url: 'http://x', timeoutMs: 50, fetchImpl: hanging });
    assert.deepEqual(await get(), KIMIKO_STATUS_FALLBACK);
    assert.ok(Date.now() - started < 1000);
});

test('500, сетевая ошибка и мусор → заглушка', async () => {
    for (const fetchImpl of [
        async () => jsonResponse({ detail: 'boom' }, 500),
        async () => {
            throw new TypeError('fetch failed');
        },
        async () => new Response('<html>', { status: 200 }),
        async () => jsonResponse([1, 2]),
    ]) {
        const get = createKimikoStatusSource({ url: 'http://x', fetchImpl });
        assert.deepEqual(await get(), KIMIKO_STATUS_FALLBACK);
    }
});

test('кэш 30 с: повторный запрос не ходит в источник, после TTL — ходит', async () => {
    let calls = 0;
    let clock = 1_000_000;
    const get = createKimikoStatusSource({
        url: 'http://x',
        now: () => clock,
        fetchImpl: async () => {
            calls += 1;
            return jsonResponse(UPSTREAM);
        },
    });
    await Promise.all([get(), get()]);
    assert.equal(calls, 1, 'одновременные запросы делят загрузку');
    clock += 29_999;
    await get();
    assert.equal(calls, 1);
    clock += 2;
    await get();
    assert.equal(calls, 2);
});

test('заглушка тоже кэшируется — лежащий источник не дёргают на каждый запрос', async () => {
    let calls = 0;
    const get = createKimikoStatusSource({
        url: 'http://x',
        now: () => 0,
        fetchImpl: async () => {
            calls += 1;
            throw new Error('down');
        },
    });
    await get();
    await get();
    assert.equal(calls, 1);
});

test('ошибка апстрима: один warn за TTL, URL без query, с причиной', async () => {
    let t = 0;
    const warnings = [];
    const get = createKimikoStatusSource({
        url: 'http://bff.local/app/public/status?token=secret',
        ttlMs: 1000,
        now: () => t,
        warn: (message) => warnings.push(message),
        fetchImpl: async () => jsonResponse({}, 502),
    });
    await get();
    await get();
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /http:\/\/bff\.local\/app\/public\/status/);
    assert.match(warnings[0], /502/);
    assert.doesNotMatch(warnings[0], /secret/);

    t = 1500;
    await get();
    assert.equal(warnings.length, 2);
});

test('сетевая ошибка: warn с причиной, удачный ответ — без warn', async () => {
    const warnings = [];
    const failing = createKimikoStatusSource({
        url: 'http://x',
        warn: (message) => warnings.push(message),
        fetchImpl: async () => {
            throw new Error('ECONNREFUSED');
        },
    });
    await failing();
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /ECONNREFUSED/);

    const ok = createKimikoStatusSource({
        url: 'http://x',
        warn: (message) => warnings.push(message),
        fetchImpl: async () => jsonResponse(UPSTREAM),
    });
    await ok();
    assert.equal(warnings.length, 1);
});
