import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { AnalyticsService } from './analytics.service';
import { Analytics } from './schemas/analytics.schema';
import { Post } from '../instagram/schemas/post.schema';

const mockPosts = [
  { mediaType: 'reel', likeCount: 100, commentCount: 10, engagementRate: 5.0, hashtags: ['#a','#b'], postedAt: new Date('2026-06-01T10:00:00Z') },
  { mediaType: 'reel', likeCount: 200, commentCount: 20, engagementRate: 8.0, hashtags: ['#a','#c'], postedAt: new Date('2026-06-02T14:00:00Z') },
  { mediaType: 'image', likeCount: 50, commentCount: 5, engagementRate: 2.0, hashtags: ['#b'], postedAt: new Date('2026-06-03T18:00:00Z') },
];

const mockAnalyticsModel = { findOneAndUpdate: jest.fn(), findOne: jest.fn() };
const mockPostModel = { find: jest.fn().mockReturnThis(), sort: jest.fn().mockReturnThis(), limit: jest.fn() };

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: getModelToken(Analytics.name), useValue: mockAnalyticsModel },
        { provide: getModelToken(Post.name), useValue: mockPostModel },
      ],
    }).compile();
    service = module.get<AnalyticsService>(AnalyticsService);
    jest.clearAllMocks();
  });

  it('computes correct average engagement rate', () => {
    const result = (service as any).computeMetrics(mockPosts);
    expect(result.avgEngagementRate).toBeCloseTo(5.0);
  });

  it('identifies best performing media type', () => {
    const result = (service as any).computeMetrics(mockPosts);
    expect(result.bestPerformingMediaType).toBe('reel');
  });

  it('extracts top hashtags', () => {
    const result = (service as any).computeMetrics(mockPosts);
    expect(result.topHashtags).toContain('#a');
    expect(result.topHashtags[0]).toBe('#a');
  });
});
