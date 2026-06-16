import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApifyService } from '../instagram/apify.service';
import { InstagramService } from '../instagram/instagram.service';
import { JobsService } from '../jobs/jobs.service';
import { Competitor, CompetitorDocument } from '../competitors/schemas/competitor.schema';

@Processor('competitor-sync')
@Injectable()
export class CompetitorSyncProcessor extends WorkerHost {
  private readonly logger = new Logger(CompetitorSyncProcessor.name);

  constructor(
    private apifyService: ApifyService,
    private instagramService: InstagramService,
    private jobsService: JobsService,
    @InjectQueue('embedding-gen') private embeddingQueue: Queue,
    @InjectModel(Competitor.name) private competitorModel: Model<CompetitorDocument>,
  ) {
    super();
  }

  async process(job: Job<{ userId: string; competitorId: string; username: string; jobId: string }>) {
    const { userId, competitorId, username, jobId } = job.data;
    this.logger.log(`Processing competitor-sync for @${username}`);

    await this.jobsService.updateStatus(jobId, 'processing');
    await this.competitorModel.findByIdAndUpdate(competitorId, { status: 'processing' });

    try {
      const rawPosts = await this.apifyService.fetchInstagramPosts(username, 10);
      const posts = await this.instagramService.upsertPosts(userId, rawPosts);

      const profile = rawPosts[0] as any;
      await this.competitorModel.findByIdAndUpdate(competitorId, {
        followerCount: profile?.ownerFollowers || 0,
        followingCount: profile?.ownerFollowing || 0,
        status: 'processing',
      });

      await this.embeddingQueue.add('embedding-gen', {
        userId,
        postIds: posts.map(p => p._id.toString()),
        isCompetitor: true,
        parentJobId: jobId,
        competitorId,
      });
    } catch (err) {
      await this.jobsService.updateStatus(jobId, 'failed', err.message);
      await this.competitorModel.findByIdAndUpdate(competitorId, { status: 'failed' });
      throw err;
    }
  }
}
