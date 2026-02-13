import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { OrmClientModule } from './orm-client/orm-client.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UserModule,
    OrmClientModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
