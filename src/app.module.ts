import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProfilingModule } from './modules/profiling/profiling.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { InstagramModule } from './modules/instagram/instagram.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { EmbeddingsModule } from './modules/embeddings/embeddings.module';
import { VectorModule } from './modules/vector/vector.module';
import { CompetitorsModule } from './modules/competitors/competitors.module';
import { InferenceModule } from './modules/inference/inference.module';
import { ProcessorsModule } from './modules/processors/processors.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({ uri: config.get<string>('MONGODB_URI') }),
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
        },
      }),
      inject: [ConfigService],
    }),
    UsersModule,
    AuthModule,
    ProfilingModule,
    JobsModule,
    InstagramModule,
    AnalyticsModule,
    EmbeddingsModule,
    VectorModule,
    CompetitorsModule,
    ProcessorsModule,
    InferenceModule,
  ],
})
export class AppModule {}
