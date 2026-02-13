import { INestMicroservice, Logger, Type } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { getErrorMessage, getErrorStack } from '../utils';

// Extract the options from createMicroservice
type NestMicroserviceOptions = Parameters<typeof NestFactory.createMicroservice>[1];

export abstract class BaseMicroservice {
  protected readonly logger: Logger;
  protected app!: INestMicroservice;

  constructor(protected readonly serviceName: string) {
    this.logger = new Logger(serviceName);
    this.setupProcessHandlers();
  }

  private setupProcessHandlers(): void {
    process.on('unhandledRejection', (reason) => {
      this.logger.error('Unhandled Rejection detected:', reason);
    });

    process.on('SIGTERM', () => {
      this.logger.warn('SIGTERM received. Cleaning up...');
      void this.app?.close();
    });
  }

  public async bootstrap<T>(module: Type<T>, options: NestMicroserviceOptions): Promise<void> {
    this.app = await NestFactory.createMicroservice(module, options);
    await this.start(5000);
  }

  private async start(interval: number): Promise<void> {
    try {
      await this.app.listen();
      this.logger.log(`✅ ${this.serviceName} is listening`);
    } catch (err) {
      this.logger.error(
        `❌ Startup failed, retrying in ${interval / 1000}s...`,
        getErrorMessage(err),
        getErrorStack(err),
      );
      setTimeout(() => void this.start(interval), interval);
    }
  }
}
