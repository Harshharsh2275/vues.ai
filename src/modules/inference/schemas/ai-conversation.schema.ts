import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class AiConversation {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  question: string;

  @Prop({ required: true })
  answer: string;

  @Prop({ default: '' })
  context: string;

  @Prop({ default: 'flash', enum: ['flash', 'pro'] })
  model: string;
}

export const AiConversationSchema = SchemaFactory.createForClass(AiConversation);
export type AiConversationDocument = HydratedDocument<AiConversation>;
