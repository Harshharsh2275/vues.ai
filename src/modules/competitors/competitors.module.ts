import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { Competitor, CompetitorSchema } from './schemas/competitor.schema';
import { CompetitorsService } from './competitors.service';
import { CompetitorsController } from './competitors.controller';
import { JobsModule } from '../jobs/jobs.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Competitor.name, schema: CompetitorSchema }]),
    BullModule.registerQueue({ name: 'competitor-sync' }),
    JobsModule,
  ],
  providers: [CompetitorsService],
  controllers: [CompetitorsController],
  exports: [CompetitorsService],
})
export class CompetitorsModule {}
