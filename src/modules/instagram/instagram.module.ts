import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { InstagramConnection, InstagramConnectionSchema } from './schemas/instagram-connection.schema';
import { Post, PostSchema } from './schemas/post.schema';
import { ApifyService } from './apify.service';
import { InstagramService } from './instagram.service';
import { InstagramController } from './instagram.controller';
import { JobsModule } from '../jobs/jobs.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InstagramConnection.name, schema: InstagramConnectionSchema },
      { name: Post.name, schema: PostSchema },
    ]),
    BullModule.registerQueue({ name: 'instagram-sync' }),
    JobsModule,
  ],
  providers: [ApifyService, InstagramService],
  controllers: [InstagramController],
  exports: [ApifyService, InstagramService],
})
export class InstagramModule {}
