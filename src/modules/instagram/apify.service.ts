import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApifyClient } from 'apify-client';
import { PostDocument } from './schemas/post.schema';

export interface RawApifyPost {
  id: string;
  shortCode: string;
  caption: string;
  type: string;
  likesCount: number;
  commentsCount: number;
  videoViewCount: number;
  hashtags: string[];
  timestamp: string;
  ownerUsername: string;
}

@Injectable()
export class ApifyService {
  private readonly client: ApifyClient;
  private readonly logger = new Logger(ApifyService.name);

  constructor(private config: ConfigService) {
    this.client = new ApifyClient({ token: config.get<string>('APIFY_API_TOKEN') });
  }

  async fetchInstagramPosts(username: string, limit = 10): Promise<RawApifyPost[]> {
    this.logger.log(`Fetching ${limit} posts for @${username} via Apify`);
    try {
      const run = await this.client.actor('apify/instagram-post-scraper').call({
        username: [username],
        resultsLimit: limit,
      });
      const { items } = await this.client.dataset(run.defaultDatasetId).listItems();
      if (!items || items.length === 0) throw new Error('No items returned');
      return items as unknown as RawApifyPost[];
    } catch (error: any) {
      this.logger.error(`Apify fetch failed for @${username}: ${error.message}`, error.stack);
      throw error;
    }
  }

  buildPostEmbeddingText(post: Pick<PostDocument, 'caption' | 'mediaType' | 'hashtags' | 'engagementRate'>): string {
    return `${post.caption} [type:${post.mediaType}] [hashtags:${post.hashtags.join(' ')}] [engagement:${post.engagementRate}]`;
  }
}
