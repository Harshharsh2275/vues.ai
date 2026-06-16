import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type JobType = 'instagram_sync' | 'competitor_sync' | 'embedding_gen';
export type JobStatus = 'queued' | 'processing' | 'done' | 'failed';

@Schema({ timestamps: true })
export class Job {
  @Prop({ required: true })
  jobId: string;

  @Prop({ required: true, enum: ['instagram_sync','competitor_sync','embedding_gen'] })
  type: JobType;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ default: 'queued', enum: ['queued','processing','done','failed'] })
  status: JobStatus;

  @Prop({ default: null })
  error: string;

  @Prop({ default: null })
  completedAt: Date;
}

export const JobSchema = SchemaFactory.createForClass(Job);
export type JobDocument = HydratedDocument<Job>;
