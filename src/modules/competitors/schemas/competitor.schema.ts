import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Competitor {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  instagramUsername: string;

  @Prop({ default: '' })
  displayName: string;

  @Prop({ default: 0 })
  followerCount: number;

  @Prop({ default: 0 })
  followingCount: number;

  @Prop({ default: 'pending', enum: ['pending','processing','ready','failed'] })
  status: string;
}

export const CompetitorSchema = SchemaFactory.createForClass(Competitor);
export type CompetitorDocument = HydratedDocument<Competitor>;
