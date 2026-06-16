import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ApifyService } from '../instagram/apify.service';
import { InstagramService } from '../instagram/instagram.service';
import { JobsService } from '../jobs/jobs.service';

@Processor('instagram-sync')
@Injectable()
export class InstagramSyncProcessor extends WorkerHost {
  private readonly logger = new Logger(InstagramSyncProcessor.name);

  constructor(
    private apifyService: ApifyService,
    private instagramService: InstagramService,
    private jobsService: JobsService,
    @InjectQueue('embedding-gen') private embeddingQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<{ userId: string; username: string; jobId: string }>) {
    const { userId, username, jobId } = job.data;
    this.logger.log(`Processing instagram-sync for @${username}`);

    await this.jobsService.updateStatus(jobId, 'processing');
    await this.instagramService.updateConnectionStatus(userId, 'processing');

    try {
      const rawPosts = await this.apifyService.fetchInstagramPosts(username, 10);
      const posts = await this.instagramService.upsertPosts(userId, rawPosts);

      const profileData = rawPosts[0] ? {
        followerCount: (rawPosts[0] as any).ownerFollowers || 0,
        followingCount: (rawPosts[0] as any).ownerFollowing || 0,
        postsCount: rawPosts.length,
      } : {};
      await this.instagramService.updateConnectionStatus(userId, 'processing', profileData);

      await this.embeddingQueue.add('embedding-gen', {
        userId,
        postIds: posts.map(p => p._id.toString()),
        isCompetitor: false,
        parentJobId: jobId,
      });

      this.logger.log(`Queued embedding-gen for ${posts.length} posts`);
    } catch (err) {
      await this.jobsService.updateStatus(jobId, 'failed', err.message);
      await this.instagramService.updateConnectionStatus(userId, 'failed');
      throw err;
    }
  }
}
