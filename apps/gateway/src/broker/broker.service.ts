import {
  Inject,
  Injectable,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import {
  AppLogger,
  AuthEvents,
  getErrorMessage,
  UserEvents,
} from '@sgtrusty/common';
import { KafkaJSProtocolError } from 'kafkajs';

import { AppBroker } from './broker.constants';

interface DescriptiveError extends Error {
  description?: string;
}

@Injectable()
export class BrokerService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new AppLogger(BrokerService.name);
  private isConnected = false;
  private readyAt: number | null = null;
  private readonly CONNECTION_TIMEOUT = 5 * 1000;

  get status(): boolean {
    return this.isConnected;
  }
  get onlineTimestamp(): number | null {
    return this.readyAt;
  }

  constructor(@Inject(AppBroker.KAFKA) private readonly client: ClientKafka) {}

  async onModuleInit() {
    await this.initiateConnection();
  }

  async onApplicationShutdown(signal?: string) {
    this.logger.log(`Shutting down Kafka connection (Signal: ${signal})...`);
    this.isConnected = false;
    this.readyAt = null;
    try {
      await this.client.close();
      this.logger.log('✅ Kafka connection closed safely.');
    } catch (err) {
      this.logger.error(
        '❌ Error during Kafka disconnect:',
        getErrorMessage(err),
      );
    }
  }

  private async initiateConnection() {
    try {
      this.isConnected = false;
      this.readyAt = null;

      this.logger.log('Registering Kafka response topics...');
      this.client.subscribeToResponseOf(UserEvents.USER_GET);
      this.client.subscribeToResponseOf(UserEvents.USER_UPDATE);
      this.client.subscribeToResponseOf(AuthEvents.VALIDATE_GOOGLE);

      this.logger.log('Attempting Kafka connection (with timeout)...');

      // Race the connection against a timer
      await Promise.race([
        this.client.connect(),
        new Promise((resolve, reject) =>
          setTimeout(
            () => reject(new Error('Kafka connection timed out')),
            this.CONNECTION_TIMEOUT,
          ),
        ),
      ]);

      this.isConnected = true;
      this.readyAt = Date.now();
      this.logger.log('✅ Kafka Connected and Topics Subscribed');
    } catch (err) {
      this.isConnected = false;
      this.readyAt = null;
      this.logError(err);
      this.logger.log('Retrying in 5 seconds...');
      setTimeout(() => {
        // Use the 'void' operator to explicitly mark
        // the promise as intentionally unobserved
        void this.initiateConnection();
      }, 5000);
    }
  }

  private logError(err) {
    if (err instanceof KafkaJSProtocolError) {
      this.logger.error(`❌ Kafka Protocol Error: ${err.message}`);
      this.logger.error(`Code: ${err.code} | Retriable: ${err.retriable}`);
    } else if (err instanceof Error) {
      this.logger.error(`❌ Connection Attempt Failed: ${err.message}`);

      if ('description' in err) {
        const descriptiveErr = err as DescriptiveError;
        this.logger.error(`Detail: ${descriptiveErr.description}`);
      }
    } else {
      this.logger.error('❌ An unknown error occurred');
    }
  }
}
