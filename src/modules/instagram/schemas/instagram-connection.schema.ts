import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class InstagramConnection {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  username: string;

  @Prop({ default: 'pending', enum: ['pending','processing','ready','failed'] })
  status: string;

  @Prop({ default: 0 })
  followerCount: number;

  @Prop({ default: 0 })
  followingCount: number;

  @Prop({ default: 0 })
  postsCount: number;

  @Prop({ default: null })
  lastSyncedAt: Date;
}

export const InstagramConnectionSchema = SchemaFactory.createForClass(InstagramConnection);
export type InstagramConnectionDocument = HydratedDocument<InstagramConnection>;
