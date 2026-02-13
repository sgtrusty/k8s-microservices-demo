import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

import { FrontendProxyMiddleware } from './frontend-proxy.middleware';

@Module({})
export class ProxyModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(FrontendProxyMiddleware).forRoutes('*');
  }
}
