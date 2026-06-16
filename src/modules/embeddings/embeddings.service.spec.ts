import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EmbeddingsService } from './embeddings.service';

const mockConfigService = {
  get: jest.fn((key: string) => {
    if (key === 'GOOGLE_AI_API_KEY') return 'fake-key';
    if (key === 'GEMINI_EMBEDDING_MODEL') return 'text-embedding-004';
    return undefined;
  }),
};

const mockEmbedContent = jest.fn().mockResolvedValue({ embedding: { values: Array(1536).fill(0.1) } });
jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({ embedContent: mockEmbedContent }),
  })),
}));

describe('EmbeddingsService', () => {
  let service: EmbeddingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmbeddingsService,
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();
    service = module.get<EmbeddingsService>(EmbeddingsService);
  });

  it('returns a 1536-dim vector', async () => {
    const vector = await service.embedText('test caption');
    expect(vector).toHaveLength(1536);
    expect(typeof vector[0]).toBe('number');
  });
});
