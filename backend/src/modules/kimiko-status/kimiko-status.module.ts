import { Module } from '@nestjs/common';

import { KimikoStatusController } from './kimiko-status.controller';
import { KimikoStatusService } from './kimiko-status.service';

@Module({
    controllers: [KimikoStatusController],
    providers: [KimikoStatusService],
})
export class KimikoStatusModule {}
