import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { InstagramConnection, InstagramConnectionDocument } from './schemas/instagram-connection.schema';
import { Post, PostDocument } from './schemas/post.schema';
import { JobsService } from '../jobs/jobs.service';

@Injectable()
export class InstagramService {
  constructor(
    @InjectModel(InstagramConnection.name) private connectionModel: Model<InstagramConnectionDocument>,
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    @InjectQueue('instagram-sync') private syncQueue: Queue,
    private jobsService: JobsService,
  ) {}

  async connect(userId: string, username: string) {
    let connection = await this.connectionModel.findOne({ userId });
    if (connection && connection.status === 'processing') {
      // Allow retry during development if it got stuck
      console.warn(`[InstagramService] User ${userId} requested connect while already processing. Overriding status.`);
    }
    if (!connection) {
      connection = await this.connectionModel.create({ userId, username, status: 'pending' });
    } else {
      connection.username = username;
      connection.status = 'pending';
      await connection.save();
    }

    const job = await this.jobsService.createJob(userId, 'instagram_sync');
    await this.syncQueue.add('instagram-sync', { userId, username, jobId: job.jobId });
    return { jobId: job.jobId };
  }

  async sync(userId: string) {
    const connection = await this.connectionModel.findOne({ userId });
    if (!connection) throw new ConflictException('No Instagram account connected');
    return this.connect(userId, connection.username);
  }

  async getConnection(userId: string): Promise<InstagramConnectionDocument | null> {
    return this.connectionModel.findOne({ userId });
  }

  async upsertPosts(userId: string, posts: any[]): Promise<PostDocument[]> {
    const saved: PostDocument[] = [];
    for (const raw of posts) {
      const engagementRate = raw.likesCount + raw.commentsCount > 0
        ? ((raw.likesCount + raw.commentsCount) / Math.max(raw.videoViewCount || 1, 1)) * 100
        : 0;

      const doc = await this.postModel.findOneAndUpdate(
        { instagramPostId: raw.id },
        {
          userId,
          instagramPostId: raw.id,
          username: raw.ownerUsername,
          caption: raw.caption || '',
          mediaType: raw.type?.toLowerCase().includes('video') ? 'video' : raw.type?.toLowerCase() || 'image',
          likeCount: raw.likesCount || 0,
          commentCount: raw.commentsCount || 0,
          viewCount: raw.videoViewCount || 0,
          engagementRate: parseFloat(engagementRate.toFixed(2)),
          hashtags: raw.hashtags || [],
          postedAt: new Date(raw.timestamp),
          fetchedAt: new Date(),
        },
        { upsert: true, new: true },
      );
      saved.push(doc);
    }
    return saved;
  }

  async updateConnectionStatus(userId: string, status: string, meta?: any) {
    await this.connectionModel.findOneAndUpdate(
      { userId },
      { status, lastSyncedAt: new Date(), ...meta },
    );
  }

  async getRecentPosts(userId: string, limit = 10): Promise<PostDocument[]> {
    return this.postModel.find({ userId }).sort({ postedAt: -1 }).limit(limit);
  }
}
