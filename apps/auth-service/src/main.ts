import { BaseMicroservice, getKafkaConfig } from '@sgtrusty/common';

import { AppModule } from './app.module';

class AuthServiceBootstrapper extends BaseMicroservice {
  constructor() {
    super('Auth Service');
  }
}

const bootstrapper = new AuthServiceBootstrapper();
void bootstrapper.bootstrap(
  AppModule,
  getKafkaConfig({
    clientId: 'auth-service',
    groupId: 'auth-service-consumer',
    broker: process.env.KAFKA_BROKER,
  }),
);
