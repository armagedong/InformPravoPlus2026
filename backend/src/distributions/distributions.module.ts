import { Module } from '@nestjs/common';
import { DistributionsService } from './distributions.service';
import { DistributionsController } from './distributions.controller';
import { DistributionsCron } from './distributions.cron';

@Module({
  controllers: [DistributionsController],
  providers: [DistributionsService, DistributionsCron],
  exports: [DistributionsService],
})
export class DistributionsModule {}
