import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class EmbeddingsService {
  private readonly model;
  private readonly logger = new Logger(EmbeddingsService.name);

  constructor(private config: ConfigService) {
    const genAI = new GoogleGenerativeAI(config.get<string>('GOOGLE_AI_API_KEY'));
    this.model = genAI.getGenerativeModel({
      model: config.get<string>('GEMINI_EMBEDDING_MODEL', 'embedding-001'),
    });
  }

  async embedText(text: string): Promise<number[]> {
    try {
      const result = await this.model.embedContent(text);
      return result.embedding.values;
    } catch (error: any) {
      this.logger.error(`Google AI embedding failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  async embedTexts(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map(t => this.embedText(t)));
  }
}
