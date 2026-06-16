import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ContentType = 'educational' | 'entertainment' | 'lifestyle' | 'fashion' | 'tech' | 'fitness' | 'food' | 'travel' | 'other';
export type Level = 'beginner' | 'intermediate' | 'advanced' | 'pro';

@Schema({ timestamps: true })
export class Profile {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', unique: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  niche: string;

  @Prop({ required: true, enum: ['educational','entertainment','lifestyle','fashion','tech','fitness','food','travel','other'] })
  contentType: ContentType;

  @Prop({ required: true, enum: ['beginner','intermediate','advanced','pro'] })
  level: Level;

  @Prop({ type: [String], default: [] })
  equipment: string[];

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ default: 0 })
  postingFrequency: number;

  @Prop({ default: '' })
  targetAudience: string;

  @Prop({ type: [String], default: [] })
  goals: string[];
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);
export type ProfileDocument = HydratedDocument<Profile>;
