import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { MongooseModule } from '@nestjs/mongoose';
import { InstagramSyncProcessor } from './instagram-sync.processor';
import { EmbeddingGenProcessor } from './embedding-gen.processor';
import { CompetitorSyncProcessor } from './competitor-sync.processor';
import { InstagramModule } from '../instagram/instagram.module';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { VectorModule } from '../vector/vector.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { JobsModule } from '../jobs/jobs.module';
import { Post, PostSchema } from '../instagram/schemas/post.schema';
import { Competitor, CompetitorSchema } from '../competitors/schemas/competitor.schema';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: 'instagram-sync' },
      { name: 'competitor-sync' },
      { name: 'embedding-gen' },
    ),
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Competitor.name, schema: CompetitorSchema },
    ]),
    InstagramModule,
    EmbeddingsModule,
    VectorModule,
    AnalyticsModule,
    JobsModule,
  ],
  providers: [InstagramSyncProcessor, EmbeddingGenProcessor, CompetitorSyncProcessor],
})
export class ProcessorsModule {}
