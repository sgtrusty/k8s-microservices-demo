import { BaseMicroservice, getKafkaConfig } from '@sgtrusty/common';

import { AppModule } from './app.module';

class UserServiceBootstrapper extends BaseMicroservice {
  constructor() {
    super('User Service');
  }
}

const bootstrapper = new UserServiceBootstrapper();
void bootstrapper.bootstrap(
  AppModule,
  getKafkaConfig({
    clientId: 'user-service',
    groupId: 'user-service-consumer',
    broker: process.env.KAFKA_BROKER,
  }),
);
