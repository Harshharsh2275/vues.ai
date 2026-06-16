import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { VectorService } from './vector.service';

const mockQdrantClient = {
  getCollections: jest.fn().mockResolvedValue({ collections: [] }),
  createCollection: jest.fn().mockResolvedValue({}),
  upsert: jest.fn().mockResolvedValue({}),
  search: jest.fn().mockResolvedValue([{ id: 'p1', score: 0.9, payload: { userId: 'u1' } }]),
};

jest.mock('@qdrant/js-client-rest', () => ({
  QdrantClient: jest.fn().mockImplementation(() => mockQdrantClient),
}));

const mockConfig = {
  get: jest.fn((key: string) => key === 'QDRANT_HOST' ? 'localhost' : '6333'),
};

describe('VectorService', () => {
  let service: VectorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VectorService,
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();
    service = module.get<VectorService>(VectorService);
    await service.onModuleInit();
  });

  it('creates collection on init if missing', () => {
    expect(mockQdrantClient.createCollection).toHaveBeenCalledWith('post_embeddings', expect.any(Object));
  });

  it('upserts a post embedding', async () => {
    await service.upsertPostEmbedding({ postId: 'p1', userId: 'u1', vector: Array(1536).fill(0.1), payload: {} });
    expect(mockQdrantClient.upsert).toHaveBeenCalledWith('post_embeddings', expect.any(Object));
  });

  it('searches similar vectors', async () => {
    const results = await service.searchSimilar(Array(1536).fill(0.1), 'u1', false, 5);
    expect(results).toHaveLength(1);
    expect(results[0].score).toBe(0.9);
  });
});
