import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CommonConfigModule } from '@sgtrusty/common';

import { GatewayAuthGuard } from './auth/gateway-auth.guard';
import { GatewayAuthModule } from './auth/gateway-auth.module';
import { BrokerModule } from './broker/broker.module';
import { ProxyModule } from './proxy/proxy.module';
import { GatewayUserModule } from './user/gateway-user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    GatewayAuthModule,
    GatewayUserModule,
    ProxyModule,
    BrokerModule,
    CommonConfigModule,
    ThrottlerModule.forRoot({
      errorMessage: 'Too many requests, slow down!',
      setHeaders: true,
      throttlers: [
        {
          name: 'short',
          ttl: 1000,
          limit: 3,
        },
        {
          name: 'medium',
          ttl: 60000,
          limit: 20,
        },
      ],
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: GatewayAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
