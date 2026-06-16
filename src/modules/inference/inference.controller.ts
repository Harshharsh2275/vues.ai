import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { InferenceService } from './inference.service';
import { IsString, IsOptional } from 'class-validator';

class ChatDto {
  @IsString()
  question: string;
}

class CalendarDto {
  @IsString()
  @IsOptional()
  weekStarting?: string;
}

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class InferenceController {
  constructor(private inferenceService: InferenceService) {}

  @Post('chat')
  chat(@CurrentUser() user: { userId: string }, @Body() dto: ChatDto) {
    return this.inferenceService.chat(user.userId, dto.question);
  }

  @Post('content-calendar')
  contentCalendar(@CurrentUser() user: { userId: string }, @Body() dto: CalendarDto) {
    return this.inferenceService.generateContentCalendar(user.userId, dto.weekStarting);
  }

  @Get('insights')
  insights(@CurrentUser() user: { userId: string }) {
    return this.inferenceService.getInsights(user.userId);
  }

  @Post('compare/:competitorId')
  compare(@CurrentUser() user: { userId: string }, @Param('competitorId') competitorId: string) {
    return this.inferenceService.compareWithCompetitor(user.userId, competitorId);
  }
}
