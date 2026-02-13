import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AppLogger } from '@sgtrusty/common';

import { BrokerService } from './broker.service';

@Injectable()
export class BrokerGuard implements CanActivate {
  private readonly logger = new AppLogger(BrokerGuard.name);

  constructor(private readonly brokerService: BrokerService) {}

  canActivate(_context: ExecutionContext): boolean {
    const isConnected = this.brokerService.status;
    const readyAt = this.brokerService.onlineTimestamp;

    if (!isConnected || !readyAt) {
      this.logger.log('Kafka health check: OFFLINE');
      throw new ServiceUnavailableException('Messaging system is warming up');
    }

    const secondsSinceOnline = (Date.now() - readyAt) / 1000;

    if (secondsSinceOnline < 5) {
      const remaining = (5 - secondsSinceOnline).toFixed(1);
      this.logger.log(`Kafka health check: SETTLING (${remaining}s remaining)`);
      throw new ServiceUnavailableException('Messaging system is stabilizing');
    }

    this.logger.log('Kafka health check: READY');
    return true;
  }
}
