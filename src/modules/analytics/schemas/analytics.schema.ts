import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Analytics {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ default: 0 })
  avgEngagementRate: number;

  @Prop({ default: 0 })
  totalPosts: number;

  @Prop({ default: 0 })
  avgLikesPerPost: number;

  @Prop({ default: 0 })
  avgCommentsPerPost: number;

  @Prop({ default: '' })
  bestPerformingMediaType: string;

  @Prop({ type: [String], default: [] })
  topHashtags: string[];

  @Prop({ type: [Number], default: [] })
  bestPostingHours: number[];

  @Prop({ default: Date.now })
  computedAt: Date;
}

export const AnalyticsSchema = SchemaFactory.createForClass(Analytics);
export type AnalyticsDocument = HydratedDocument<Analytics>;
