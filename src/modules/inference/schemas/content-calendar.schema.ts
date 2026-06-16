import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

class CalendarPost {
  day: string;
  time: string;
  contentType: string;
  caption: string;
  hashtags: string[];
  hook: string;
  callToAction: string;
}

@Schema({ timestamps: true })
export class ContentCalendar {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  weekStarting: Date;

  @Prop({ type: [Object], default: [] })
  posts: CalendarPost[];
}

export const ContentCalendarSchema = SchemaFactory.createForClass(ContentCalendar);
export type ContentCalendarDocument = HydratedDocument<ContentCalendar>;
