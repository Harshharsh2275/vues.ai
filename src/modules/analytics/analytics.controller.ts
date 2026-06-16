import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview(@CurrentUser() user: { userId: string }) {
    return this.analyticsService.getOverview(user.userId);
  }

  @Get('posts')
  getPosts(@CurrentUser() user: { userId: string }, @Query('sort') sort?: string) {
    return this.analyticsService.getPosts(user.userId, sort);
  }
}
