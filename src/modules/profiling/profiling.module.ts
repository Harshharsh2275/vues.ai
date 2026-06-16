import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Profile, ProfileSchema } from './schemas/profile.schema';
import { ProfilingService } from './profiling.service';
import { ProfilingController } from './profiling.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: Profile.name, schema: ProfileSchema }])],
  providers: [ProfilingService],
  controllers: [ProfilingController],
  exports: [ProfilingService],
})
export class ProfilingModule {}
