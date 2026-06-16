import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Profile, ProfileDocument } from './schemas/profile.schema';
import { CreateProfileDto } from './dto/create-profile.dto';

@Injectable()
export class ProfilingService {
  constructor(@InjectModel(Profile.name) private profileModel: Model<ProfileDocument>) {}

  async createOrUpdate(userId: string, dto: CreateProfileDto): Promise<ProfileDocument> {
    return this.profileModel.findOneAndUpdate(
      { userId },
      { ...dto, userId },
      { upsert: true, new: true },
    );
  }

  async getProfile(userId: string): Promise<ProfileDocument> {
    const profile = await this.profileModel.findOne({ userId });
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }
}
