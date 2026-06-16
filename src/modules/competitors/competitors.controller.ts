import { Controller, Post, Get, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { CompetitorsService } from './competitors.service';
import { JobsService } from '../jobs/jobs.service';
import { IsString } from 'class-validator';

class AddCompetitorDto {
  @IsString()
  instagramUsername: string;
}

@Controller('competitors')
@UseGuards(JwtAuthGuard)
export class CompetitorsController {
  constructor(
    private competitorsService: CompetitorsService,
    private jobsService: JobsService,
  ) {}

  @Post()
  add(@CurrentUser() user: { userId: string }, @Body() dto: AddCompetitorDto) {
    return this.competitorsService.add(user.userId, dto.instagramUsername);
  }

  @Get()
  list(@CurrentUser() user: { userId: string }) {
    return this.competitorsService.list(user.userId);
  }

  @Delete(':id')
  remove(@CurrentUser() user: { userId: string }, @Param('id') id: string) {
    return this.competitorsService.remove(user.userId, id);
  }

  @Get(':id/status')
  async getStatus(@Param('id') id: string) {
    const competitor = await this.competitorsService.findById(id);
    return { status: competitor.status };
  }
}
