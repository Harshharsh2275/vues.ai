import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EmbeddingsService } from '../embeddings/embeddings.service';
import { VectorService } from '../vector/vector.service';
import { ApifyService } from '../instagram/apify.service';
import { InstagramService } from '../instagram/instagram.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { JobsService } from '../jobs/jobs.service';
import { Post, PostDocument } from '../instagram/schemas/post.schema';
import { v4 as uuidv4 } from 'uuid';

@Processor('embedding-gen')
@Injectable()
export class EmbeddingGenProcessor extends WorkerHost {
  private readonly logger = new Logger(EmbeddingGenProcessor.name);

  constructor(
    private embeddingsService: EmbeddingsService,
    private vectorService: VectorService,
    private apifyService: ApifyService,
    private instagramService: InstagramService,
    private analyticsService: AnalyticsService,
    private jobsService: JobsService,
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
  ) {
    super();
  }

  async process(job: Job<{ userId: string; postIds: string[]; isCompetitor: boolean; parentJobId: string }>) {
    const { userId, postIds, isCompetitor, parentJobId } = job.data;
    this.logger.log(`Generating embeddings for ${postIds.length} posts`);

    try {
      this.logger.log(`Fetching ${postIds.length} posts from database`);
      const posts = await this.postModel.find({ _id: { $in: postIds } });
      this.logger.log(`Found ${posts.length} posts. Starting embedding generation...`);

      for (let i = 0; i < posts.length; i++) {
        const post = posts[i];
        this.logger.log(`Processing post ${i + 1}/${posts.length}: ${post.instagramPostId}`);
        const text = this.apifyService.buildPostEmbeddingText(post);
        this.logger.log(`Generated text to embed: ${text.substring(0, 50)}...`);
        const vector = await this.embeddingsService.embedText(text);
        this.logger.log(`Generated vector of length ${vector.length}`);

        await this.vectorService.upsertPostEmbedding({
          postId: uuidv4(),
          userId,
          vector,
          payload: {
            postId: post._id.toString(),
            instagramPostId: post.instagramPostId,
            instagramUsername: post.username,
            isCompetitor,
            mediaType: post.mediaType,
            engagementRate: post.engagementRate,
            postedAt: post.postedAt.toISOString(),
            captionSnippet: post.caption.slice(0, 100),
          },
        });
        this.logger.log(`Upserted vector into Qdrant for post ${post.instagramPostId}`);
      }

      this.logger.log(`Computing analytics for user ${userId}`);
      await this.analyticsService.computeAndStore(userId);
      this.logger.log(`Updating connection status to ready`);
      await this.instagramService.updateConnectionStatus(userId, 'ready');
      await this.jobsService.updateStatus(parentJobId, 'done');
      this.logger.log(`Completed embedding-gen for user ${userId}`);
    } catch (err) {
      this.logger.error(`Embedding generation failed: ${err.message}`, err.stack);
      await this.jobsService.updateStatus(parentJobId, 'failed', err.message);
      await this.instagramService.updateConnectionStatus(userId, 'failed');
      throw err;
    }
  }
}
