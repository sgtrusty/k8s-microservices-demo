import { Module } from '@nestjs/common';

import { GatewayUserController } from './gateway-user.controller';

@Module({
  controllers: [GatewayUserController],
})
export class GatewayUserModule {}
