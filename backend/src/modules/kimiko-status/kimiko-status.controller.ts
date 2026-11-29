import { Controller, Get, Header } from '@nestjs/common';

import { KimikoStatusService } from './kimiko-status.service';

/**
 * Три сегмента пути — с маршрутами подписки `:shortUuid` и
 * `:shortUuid/:clientType` не пересекается. Из глобального префикса
 * (`CUSTOM_SUB_PREFIX`) исключён в main.ts: фронт ходит по абсолютному пути.
 */
export const KIMIKO_STATUS_ROUTE = 'api/kimiko/status';

@Controller()
export class KimikoStatusController {
    constructor(private readonly kimikoStatus: KimikoStatusService) {}

    @Get(KIMIKO_STATUS_ROUTE)
    @Header('Cache-Control', 'no-store')
    getStatus() {
        return this.kimikoStatus.getStatus();
    }
}
