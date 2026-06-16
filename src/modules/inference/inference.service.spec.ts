import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException } from '@nestjs/common';
import { InferenceService } from './inference.service';
import { ContentCalendar } from './schemas/content-calendar.schema';
import { AiConversation } from './schemas/ai-conversation.schema';
import { VectorService } from '../vector/vector.service';
import { EmbeddingsService } from '../embeddings/embeddings.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { ProfilingService } from '../profiling/profiling.service';
import { CompetitorsService } from '../competitors/competitors.service';
import { InstagramService } from '../instagram/instagram.service';

const mockVectorService = { searchSimilar: jest.fn(), getUserVectors: jest.fn() };
const mockEmbeddingsService = { embedText: jest.fn().mockResolvedValue(Array(1536).fill(0.1)) };
const mockAnalyticsService = { getOverview: jest.fn(), getPosts: jest.fn() };
const mockProfilingService = { getProfile: jest.fn() };
const mockCompetitorsService = { findById: jest.fn() };
const mockInstagramService = { getConnection: jest.fn(), getRecentPosts: jest.fn() };
const mockCalendarModel = { create: jest.fn() };
const mockConvModel = { create: jest.fn() };
const mockConfigService = {
  get: jest.fn((key: string) => {
    if (key === 'GOOGLE_AI_API_KEY') return 'fake';
    if (key === 'GEMINI_FLASH_MODEL') return 'gemini-2.0-flash';
    if (key === 'GEMINI_PRO_MODEL') return 'gemini-2.5-pro';
    return undefined;
  }),
};

const mockGenerateContent = jest.fn().mockResolvedValue({ response: { text: () => 'AI response' } });
jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({ generateContent: mockGenerateContent }),
  })),
}));

describe('InferenceService', () => {
  let service: InferenceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InferenceService,
        { provide: VectorService, useValue: mockVectorService },
        { provide: EmbeddingsService, useValue: mockEmbeddingsService },
        { provide: AnalyticsService, useValue: mockAnalyticsService },
        { provide: ProfilingService, useValue: mockProfilingService },
        { provide: CompetitorsService, useValue: mockCompetitorsService },
        { provide: InstagramService, useValue: mockInstagramService },
        { provide: getModelToken(ContentCalendar.name), useValue: mockCalendarModel },
        { provide: getModelToken(AiConversation.name), useValue: mockConvModel },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();
    service = module.get<InferenceService>(InferenceService);
    jest.clearAllMocks();
  });

  it('throws if Instagram not ready', async () => {
    mockInstagramService.getConnection.mockResolvedValue(null);
    await expect(service.chat('uid1', 'question')).rejects.toThrow(ConflictException);
  });

  it('throws if Instagram processing', async () => {
    mockInstagramService.getConnection.mockResolvedValue({ status: 'processing' });
    await expect(service.chat('uid1', 'question')).rejects.toThrow(ConflictException);
  });
});
