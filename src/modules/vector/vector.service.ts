import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

const COLLECTION = 'post_embeddings';
const VECTOR_SIZE = 3072;

export interface PostEmbeddingData {
  postId: string;
  userId: string;
  vector: number[];
  payload: Record<string, any>;
}

@Injectable()
export class VectorService implements OnModuleInit {
  private readonly client: QdrantClient;
  private readonly logger = new Logger(VectorService.name);

  constructor(private config: ConfigService) {
    this.client = new QdrantClient({
      host: config.get<string>('QDRANT_HOST', 'localhost'),
      port: config.get<number>('QDRANT_PORT', 6333),
    });
  }

  async onModuleInit() {
    const { collections } = await this.client.getCollections();
    if (!collections.find(c => c.name === COLLECTION)) {
      await this.client.createCollection(COLLECTION, {
        vectors: { size: VECTOR_SIZE, distance: 'Cosine' },
      });
      this.logger.log(`Created Qdrant collection: ${COLLECTION}`);
    }
  }

  async upsertPostEmbedding(data: PostEmbeddingData): Promise<void> {
    await this.client.upsert(COLLECTION, {
      points: [{ id: data.postId, vector: data.vector, payload: { ...data.payload, userId: data.userId } }],
    });
  }

  async searchSimilar(vector: number[], userId: string, isCompetitor: boolean, limit = 5) {
    return this.client.search(COLLECTION, {
      vector,
      filter: { must: [{ key: 'userId', match: { value: userId } }, { key: 'isCompetitor', match: { value: isCompetitor } }] },
      limit,
      with_payload: true,
    });
  }

  async getUserVectors(userId: string, isCompetitor: boolean) {
    return this.client.search(COLLECTION, {
      vector: Array(VECTOR_SIZE).fill(0),
      filter: { must: [{ key: 'userId', match: { value: userId } }, { key: 'isCompetitor', match: { value: isCompetitor } }] },
      limit: 100,
      with_payload: true,
    });
  }

  async deleteUserVectors(userId: string): Promise<void> {
    await this.client.delete(COLLECTION, {
      filter: { must: [{ key: 'userId', match: { value: userId } }] },
    });
  }
}
