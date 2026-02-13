import { KafkaOptions, Transport } from '@nestjs/microservices';
import { logLevel, Partitioners } from 'kafkajs';

export interface KafkaConfigOptions {
  clientId: string;
  groupId: string;
  logLevel?: logLevel;
  broker?: string;
}

export const getKafkaConfig = (opts: KafkaConfigOptions): KafkaOptions => ({
  transport: Transport.KAFKA,
  options: {
    client: {
      brokers: [opts.broker || process.env.KAFKA_BROKER || 'kafka:9092'],
      clientId: opts.clientId,
      retry: { initialRetryTime: 5000, retries: 10 },
      connectionTimeout: 10000,
      requestTimeout: 60000,
      logLevel: opts.logLevel,
    },
    consumer: {
      groupId: opts.groupId,
      sessionTimeout: 60000,
      heartbeatInterval: 3000,
      rebalanceTimeout: 60000,
      allowAutoTopicCreation: false,
    },
    producer: {
      createPartitioner: Partitioners.LegacyPartitioner,
      allowAutoTopicCreation: false,
    },
    run: { autoCommit: true },
    subscribe: { fromBeginning: false },
  },
});
