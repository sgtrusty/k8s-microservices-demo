import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { JWT_LIVE_TIME } from './gateway-auth.constants';
import { GatewayAuthController } from './gateway-auth.controller';
import { GatewayAuthGuard } from './gateway-auth.guard';
import { GatewayAuthMiddleware } from './gateway-auth.middleware';
import { GatewayAuthService } from './gateway-auth.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: JWT_LIVE_TIME },
      }),
    }),
  ],
  controllers: [GatewayAuthController],
  providers: [GatewayAuthService, GatewayAuthGuard],
  exports: [GatewayAuthService, GatewayAuthGuard, JwtModule],
})
export class GatewayAuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(GatewayAuthMiddleware).forRoutes('*');
  }
}
