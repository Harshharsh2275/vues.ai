import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Analytics, AnalyticsDocument } from './schemas/analytics.schema';
import { Post, PostDocument } from '../instagram/schemas/post.schema';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Analytics.name) private analyticsModel: Model<AnalyticsDocument>,
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
  ) {}

  async computeAndStore(userId: string): Promise<AnalyticsDocument> {
    const posts = await this.postModel.find({ userId }).sort({ postedAt: -1 }).limit(50);
    const metrics = this.computeMetrics(posts);
    return this.analyticsModel.findOneAndUpdate(
      { userId },
      { ...metrics, userId, computedAt: new Date() },
      { upsert: true, new: true },
    );
  }

  async getOverview(userId: string): Promise<AnalyticsDocument | null> {
    return this.analyticsModel.findOne({ userId });
  }

  async getPosts(userId: string, sort = 'postedAt'): Promise<PostDocument[]> {
    return this.postModel.find({ userId }).sort({ [sort]: -1 }).limit(50);
  }

  private computeMetrics(posts: any[]) {
    if (!posts.length) return { avgEngagementRate: 0, totalPosts: 0, avgLikesPerPost: 0, avgCommentsPerPost: 0, bestPerformingMediaType: '', topHashtags: [], bestPostingHours: [] };

    const avgEngagementRate = parseFloat((posts.reduce((s, p) => s + p.engagementRate, 0) / posts.length).toFixed(2));
    const avgLikesPerPost = parseFloat((posts.reduce((s, p) => s + p.likeCount, 0) / posts.length).toFixed(1));
    const avgCommentsPerPost = parseFloat((posts.reduce((s, p) => s + p.commentCount, 0) / posts.length).toFixed(1));

    const mediaEngagement: Record<string, { total: number; count: number }> = {};
    posts.forEach(p => {
      if (!mediaEngagement[p.mediaType]) mediaEngagement[p.mediaType] = { total: 0, count: 0 };
      mediaEngagement[p.mediaType].total += p.engagementRate;
      mediaEngagement[p.mediaType].count += 1;
    });
    const bestPerformingMediaType = Object.entries(mediaEngagement)
      .sort((a, b) => b[1].total / b[1].count - a[1].total / a[1].count)[0]?.[0] ?? '';

    const hashtagCounts: Record<string, number> = {};
    posts.forEach(p => p.hashtags?.forEach((h: string) => { hashtagCounts[h] = (hashtagCounts[h] || 0) + 1; }));
    const topHashtags = Object.entries(hashtagCounts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([h]) => h);

    const hourCounts: Record<number, number> = {};
    posts.forEach(p => {
      const h = new Date(p.postedAt).getHours();
      hourCounts[h] = (hourCounts[h] || 0) + 1;
    });
    const bestPostingHours = Object.entries(hourCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([h]) => parseInt(h));

    return { avgEngagementRate, totalPosts: posts.length, avgLikesPerPost, avgCommentsPerPost, bestPerformingMediaType, topHashtags, bestPostingHours };
  }
}
