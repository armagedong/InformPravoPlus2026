import { Module } from '@nestjs/common';
import { DistributionsModule } from '../distributions/distributions.module';
import { RequestsService } from './requests.service';
import { RequestsController } from './requests.controller';

@Module({
  imports: [DistributionsModule],
  controllers: [RequestsController],
  providers: [RequestsService],
})
export class RequestsModule {}
