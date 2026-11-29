import { Injectable, Logger } from '@nestjs/common';

import { TypedConfigService } from '@common/config/app-config';

import {
    createKimikoStatusSource,
    IKimikoStatus,
    KIMIKO_STATUS_DEFAULT_URL,
} from './kimiko-status.cache';

@Injectable()
export class KimikoStatusService {
    private readonly logger = new Logger(KimikoStatusService.name);
    private readonly source: () => Promise<IKimikoStatus>;

    constructor(config: TypedConfigService) {
        this.source = createKimikoStatusSource({
            url: config.get('KIMIKO_STATUS_URL') || KIMIKO_STATUS_DEFAULT_URL,
            warn: (message) => this.logger.warn(message),
        });
    }

    getStatus(): Promise<IKimikoStatus> {
        return this.source();
    }
}
