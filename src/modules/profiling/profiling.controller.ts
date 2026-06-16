import { Controller, Post, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { ProfilingService } from './profiling.service';
import { CreateProfileDto } from './dto/create-profile.dto';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfilingController {
  constructor(private profilingService: ProfilingService) {}

  @Post('onboarding')
  onboarding(@CurrentUser() user: { userId: string }, @Body() dto: CreateProfileDto) {
    return this.profilingService.createOrUpdate(user.userId, dto);
  }

  @Get()
  getProfile(@CurrentUser() user: { userId: string }) {
    return this.profilingService.getProfile(user.userId);
  }

  @Patch()
  update(@CurrentUser() user: { userId: string }, @Body() dto: Partial<CreateProfileDto>) {
    return this.profilingService.createOrUpdate(user.userId, dto as CreateProfileDto);
  }
}
