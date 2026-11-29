import { Injectable } from '@nestjs/common';

import { TypedConfigService } from '@common/config/app-config';

import {
    createKimikoStatusSource,
    IKimikoStatus,
    KIMIKO_STATUS_DEFAULT_URL,
} from './kimiko-status.cache';

@Injectable()
export class KimikoStatusService {
    private readonly source: () => Promise<IKimikoStatus>;

    constructor(config: TypedConfigService) {
        this.source = createKimikoStatusSource({
            url: config.get('KIMIKO_STATUS_URL') || KIMIKO_STATUS_DEFAULT_URL,
        });
    }

    getStatus(): Promise<IKimikoStatus> {
        return this.source();
    }
}
