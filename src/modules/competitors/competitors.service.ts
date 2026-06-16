import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Competitor, CompetitorDocument } from './schemas/competitor.schema';
import { JobsService } from '../jobs/jobs.service';

@Injectable()
export class CompetitorsService {
  constructor(
    @InjectModel(Competitor.name) private competitorModel: Model<CompetitorDocument>,
    @InjectQueue('competitor-sync') private syncQueue: Queue,
    private jobsService: JobsService,
  ) {}

  async add(userId: string, instagramUsername: string) {
    const competitor = await this.competitorModel.create({ userId, instagramUsername, status: 'pending' });
    const job = await this.jobsService.createJob(userId, 'competitor_sync');
    await this.syncQueue.add('competitor-sync', {
      userId,
      competitorId: competitor._id.toString(),
      username: instagramUsername,
      jobId: job.jobId,
    });
    return { jobId: job.jobId, competitorId: competitor._id };
  }

  async list(userId: string): Promise<CompetitorDocument[]> {
    return this.competitorModel.find({ userId });
  }

  async remove(userId: string, competitorId: string): Promise<void> {
    const result = await this.competitorModel.findOneAndDelete({ _id: competitorId, userId });
    if (!result) throw new NotFoundException('Competitor not found');
  }

  async findById(competitorId: string): Promise<CompetitorDocument> {
    const c = await this.competitorModel.findById(competitorId);
    if (!c) throw new NotFoundException('Competitor not found');
    return c;
  }
}
