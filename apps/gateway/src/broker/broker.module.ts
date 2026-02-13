import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxyFactory, ClientsModule } from '@nestjs/microservices';
import { getKafkaConfig } from '@sgtrusty/common';

import { AppBroker } from './broker.constants';
import { BrokerGuard } from './broker.guard';
import { BrokerService } from './broker.service';

@Global()
@Module({
  imports: [ClientsModule],
  providers: [
    BrokerService,
    {
      provide: AppBroker.KAFKA,
      useFactory: (config: ConfigService) => {
        return ClientProxyFactory.create(
          getKafkaConfig({
            clientId: 'gateway-client',
            groupId: 'gateway-consumer',
            broker: config.get('KAFKA_BROKER'),
            // INFO(debug): Kafka LogLevel can be increased
            // logLevel: logLevel.DEBUG,
          }),
        );
      },
      inject: [ConfigService],
    },
    BrokerGuard,
  ],
  exports: [BrokerService, AppBroker.KAFKA, BrokerGuard, ClientsModule],
})
export class BrokerModule {}
