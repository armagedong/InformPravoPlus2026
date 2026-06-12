import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DistributionsService } from './distributions.service';

@Injectable()
export class DistributionsCron {
  private readonly logger = new Logger(DistributionsCron.name);

  constructor(private readonly dists: DistributionsService) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async refreshExpired() {
    try {
      await this.dists.refreshExpiredBookings();
    } catch (e) {
      this.logger.error('Failed to refresh expired bookings', e);
    }
  }
}
