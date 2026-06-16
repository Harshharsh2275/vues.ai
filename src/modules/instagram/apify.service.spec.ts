import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ApifyService } from './apify.service';

const mockConfigService = { get: jest.fn().mockReturnValue('fake-token') };

describe('ApifyService', () => {
  let service: ApifyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApifyService,
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();
    service = module.get<ApifyService>(ApifyService);
  });

  it('is defined', () => {
    expect(service).toBeDefined();
  });

  it('builds correct post text for embedding', () => {
    const post = {
      caption: 'Great video',
      mediaType: 'reel',
      hashtags: ['#travel'],
      engagementRate: 5.2,
    } as any;
    const text = service.buildPostEmbeddingText(post);
    expect(text).toContain('Great video');
    expect(text).toContain('reel');
    expect(text).toContain('#travel');
    expect(text).toContain('5.2');
  });
});
