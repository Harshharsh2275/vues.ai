import { Injectable, ConflictException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { VectorService } from '../vector/vector.service';
import { EmbeddingsService } from '../embeddings/embeddings.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { ProfilingService } from '../profiling/profiling.service';
import { CompetitorsService } from '../competitors/competitors.service';
import { InstagramService } from '../instagram/instagram.service';
import { ContentCalendar, ContentCalendarDocument } from './schemas/content-calendar.schema';
import { AiConversation } from './schemas/ai-conversation.schema';

@Injectable()
export class InferenceService {
  private readonly flashModel;
  private readonly proModel;
  private readonly logger = new Logger(InferenceService.name);

  constructor(
    private vectorService: VectorService,
    private embeddingsService: EmbeddingsService,
    private analyticsService: AnalyticsService,
    private profilingService: ProfilingService,
    private competitorsService: CompetitorsService,
    private instagramService: InstagramService,
    @InjectModel(ContentCalendar.name) private calendarModel: Model<ContentCalendarDocument>,
    @InjectModel(AiConversation.name) private convModel: Model<any>,
    private config: ConfigService,
  ) {
    const genAI = new GoogleGenerativeAI(config.get<string>('GOOGLE_AI_API_KEY'));
    this.flashModel = genAI.getGenerativeModel({ model: config.get<string>('GEMINI_FLASH_MODEL', 'gemini-2.0-flash') });
    this.proModel = genAI.getGenerativeModel({ model: config.get<string>('GEMINI_PRO_MODEL', 'gemini-2.5-pro') });
  }

  private async assertReady(userId: string) {
    const connection = await this.instagramService.getConnection(userId);
    if (!connection || connection.status !== 'ready') {
      throw new ConflictException('Instagram data not ready. Please connect Instagram and wait for processing to complete.');
    }
  }

  async chat(userId: string, question: string) {
    await this.assertReady(userId);

    const questionVector = await this.embeddingsService.embedText(question);
    const similar = await this.vectorService.searchSimilar(questionVector, userId, false, 5);
    const analytics = await this.analyticsService.getOverview(userId);
    const profile = await this.profilingService.getProfile(userId).catch(() => null);

    const context = [
      profile ? `Creator profile: niche=${profile.niche}, level=${profile.level}, contentType=${profile.contentType}` : '',
      analytics ? `Analytics: avgEngagement=${analytics.avgEngagementRate}%, bestMediaType=${analytics.bestPerformingMediaType}, topHashtags=${analytics.topHashtags.slice(0, 5).join(',')}` : '',
      `Relevant posts:\n${similar.map(r => `- ${r.payload?.captionSnippet} (engagement: ${r.payload?.engagementRate}%)`).join('\n')}`,
    ].filter(Boolean).join('\n\n');

    const isAnalysis = /hook|compare|analys|performance|better|worse/i.test(question);
    const model = isAnalysis ? this.proModel : this.flashModel;
    const modelName = isAnalysis ? 'pro' : 'flash';

    const prompt = `You are an AI assistant for social media creators. Use the context below to answer the question.\n\nContext:\n${context}\n\nQuestion: ${question}`;
    const result = await model.generateContent(prompt);
    const answer = result.response.text();

    await this.convModel.create({ userId, question, answer, context, model: modelName });
    return { answer };
  }

  async generateContentCalendar(userId: string, weekStarting?: string) {
    await this.assertReady(userId);

    const analytics = await this.analyticsService.getOverview(userId);
    const posts = await this.analyticsService.getPosts(userId);
    const profile = await this.profilingService.getProfile(userId).catch(() => null);

    const weekDate = weekStarting ? new Date(weekStarting) : new Date();

    const prompt = `You are a social media strategist. Create a 7-day content calendar for a ${profile?.contentType || 'general'} creator in the ${profile?.niche || 'general'} niche.

Creator stats:
- Avg engagement: ${analytics?.avgEngagementRate}%
- Best media type: ${analytics?.bestPerformingMediaType}
- Best posting hours: ${analytics?.bestPostingHours?.join(', ')} (24h format)
- Top hashtags: ${analytics?.topHashtags?.slice(0, 5).join(', ')}
- Recent post captions: ${posts.slice(0, 3).map(p => p.caption?.slice(0, 50)).join(' | ')}

Return ONLY valid JSON array with 7 objects: [{"day":"Monday","time":"HH:MM","contentType":"reel|image|carousel","caption":"...","hashtags":["..."],"hook":"...","callToAction":"..."}]`;

    const result = await this.flashModel.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const calendarPosts = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    return this.calendarModel.create({ userId, weekStarting: weekDate, posts: calendarPosts });
  }

  async getInsights(userId: string) {
    await this.assertReady(userId);

    const analytics = await this.analyticsService.getOverview(userId);
    const posts = await this.analyticsService.getPosts(userId);
    const profile = await this.profilingService.getProfile(userId).catch(() => null);

    const hookSamples = posts.slice(0, 5).map(p => p.caption?.split('\n')[0] || p.caption?.slice(0, 80)).join('\n');

    const prompt = `Analyze this creator's content performance and provide insights.

Profile: ${profile?.niche || 'unknown'} creator, ${profile?.level || 'unknown'} level
Analytics: avgEngagement=${analytics?.avgEngagementRate}%, bestType=${analytics?.bestPerformingMediaType}
Hook samples from recent posts:
${hookSamples}

Provide insights on: 1) Hook effectiveness 2) Content type performance 3) Posting strategy 4) Top 3 recommendations.
Be specific and actionable. Keep response under 300 words.`;

    const result = await this.proModel.generateContent(prompt);
    return { insights: result.response.text(), analytics };
  }

  async compareWithCompetitor(userId: string, competitorId: string) {
    await this.assertReady(userId);

    const competitor = await this.competitorsService.findById(competitorId);
    const userAnalytics = await this.analyticsService.getOverview(userId);
    const userPosts = await this.analyticsService.getPosts(userId);
    const competitorPosts = await this.instagramService.getRecentPosts(competitor.userId.toString(), 10);

    const userVectors = await this.vectorService.getUserVectors(userId, false);
    const competitorVectors = await this.vectorService.getUserVectors(userId, true);

    let avgSimilarity = 0;
    if (userVectors.length && competitorVectors.length) {
      let totalSim = 0;
      for (const uv of userVectors.slice(0, 5)) {
        for (const cv of competitorVectors.slice(0, 5)) {
          const dot = (uv.vector as number[]).reduce((s, v, i) => s + v * (cv.vector as number[])[i], 0);
          totalSim += dot;
        }
      }
      avgSimilarity = parseFloat((totalSim / (userVectors.slice(0, 5).length * competitorVectors.slice(0, 5).length)).toFixed(3));
    }

    const prompt = `You are a social media analyst. Compare these two creators:

YOUR CREATOR:
- Avg engagement: ${userAnalytics?.avgEngagementRate}%
- Best media type: ${userAnalytics?.bestPerformingMediaType}
- Best hours: ${userAnalytics?.bestPostingHours?.join(', ')}
- Recent captions: ${userPosts.slice(0, 3).map(p => p.caption?.slice(0, 60)).join(' | ')}

COMPETITOR (@${competitor.instagramUsername}, ${competitor.followerCount} followers):
- Recent captions: ${competitorPosts.slice(0, 3).map(p => p.caption?.slice(0, 60)).join(' | ')}

Content similarity score: ${avgSimilarity} (0=different, 1=identical)

Provide: 1) What competitor does better 2) What you do better 3) Posting frequency comparison 4) Hook quality comparison 5) Top 3 actionable improvements. Be specific.`;

    const result = await this.proModel.generateContent(prompt);
    return {
      analysis: result.response.text(),
      contentSimilarityScore: avgSimilarity,
      competitor: { username: competitor.instagramUsername, followerCount: competitor.followerCount },
      yourEngagement: userAnalytics?.avgEngagementRate,
    };
  }
}
