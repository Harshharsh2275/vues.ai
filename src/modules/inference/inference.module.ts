import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ContentCalendar, ContentCalendarSchema } from './schemas/content-calendar.schema';
import { AiConversation, AiConversationSchema } from './schemas/ai-conversation.schema';
import { InferenceService } from './inference.service';
import { InferenceController } from './inference.controller';
import { VectorModule } from '../vector/vector.module';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { ProfilingModule } from '../profiling/profiling.module';
import { CompetitorsModule } from '../competitors/competitors.module';
import { InstagramModule } from '../instagram/instagram.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ContentCalendar.name, schema: ContentCalendarSchema },
      { name: AiConversation.name, schema: AiConversationSchema },
    ]),
    VectorModule,
    EmbeddingsModule,
    AnalyticsModule,
    ProfilingModule,
    CompetitorsModule,
    InstagramModule,
  ],
  providers: [InferenceService],
  controllers: [InferenceController],
})
export class InferenceModule {}
