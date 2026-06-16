import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Post {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  instagramPostId: string;

  @Prop({ required: true })
  username: string;

  @Prop({ default: '' })
  caption: string;

  @Prop({ default: 'image', enum: ['image','video','carousel','reel'] })
  mediaType: string;

  @Prop({ default: 0 })
  likeCount: number;

  @Prop({ default: 0 })
  commentCount: number;

  @Prop({ default: 0 })
  viewCount: number;

  @Prop({ default: 0 })
  engagementRate: number;

  @Prop({ type: [String], default: [] })
  hashtags: string[];

  @Prop({ required: true })
  postedAt: Date;

  @Prop({ default: Date.now })
  fetchedAt: Date;
}

export const PostSchema = SchemaFactory.createForClass(Post);
export type PostDocument = HydratedDocument<Post>;
