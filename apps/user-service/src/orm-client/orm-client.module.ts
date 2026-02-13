import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntityUser } from '@sgtrusty/common';

export enum AppOrmClient {
  MONGO = 'MONGO_CLIENT',
}

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mongodb',
        url: config.get<string>(
          'MONGO_USER_URI',
          'mongodb://mongo:27017/user-service',
        ),
        entities: [EntityUser],
        synchronize: true,
      }),
    }),
  ],
  exports: [TypeOrmModule],
})
export class OrmClientModule {}
