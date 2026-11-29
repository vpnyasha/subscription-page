import { Module } from '@nestjs/common';
import { ConditionalModule } from '@nestjs/config';

import { AxiosModule } from '@common/axios/axios.module';
import { AppConfigModule } from '@common/config/app-config/app-config.module';

import { KimikoStatusModule } from '@modules/kimiko-status/kimiko-status.module';
import { MarzbanModule } from '@modules/marzban/marzban.module';
import { SubscriptionModule } from '@modules/subscription/subscription.module';
import { WebpageModule } from '@modules/webpage/webpage.module';

@Module({
    imports: [
        AppConfigModule,
        AxiosModule,
        WebpageModule,
        ConditionalModule.registerWhen(MarzbanModule, 'MARZBAN_LEGACY_LINK_ENABLED'),
        // До SubscriptionModule: свои пути регистрируем раньше `:shortUuid`.
        KimikoStatusModule,
        SubscriptionModule,
    ],
})
export class AppModule {}
