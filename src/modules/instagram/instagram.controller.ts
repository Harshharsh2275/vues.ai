import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { InstagramService } from './instagram.service';
import { JobsService } from '../jobs/jobs.service';
import { IsString } from 'class-validator';

class ConnectDto {
  @IsString()
  username: string;
}

@Controller('instagram')
@UseGuards(JwtAuthGuard)
export class InstagramController {
  constructor(
    private instagramService: InstagramService,
    private jobsService: JobsService,
  ) {}

  @Post('connect')
  connect(@CurrentUser() user: { userId: string }, @Body() dto: ConnectDto) {
    return this.instagramService.connect(user.userId, dto.username);
  }

  @Get('connection')
  getConnection(@CurrentUser() user: { userId: string }) {
    return this.instagramService.getConnection(user.userId);
  }

  @Get('status/:jobId')
  async getStatus(@Param('jobId') jobId: string) {
    const job = await this.jobsService.getJob(jobId);
    return { status: job?.status ?? 'unknown', error: job?.error };
  }

  @Post('sync')
  sync(@CurrentUser() user: { userId: string }) {
    return this.instagramService.sync(user.userId);
  }
}
