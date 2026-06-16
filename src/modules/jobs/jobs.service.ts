import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Job, JobDocument, JobType, JobStatus } from './schemas/job.schema';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class JobsService {
  constructor(@InjectModel(Job.name) private jobModel: Model<JobDocument>) {}

  async createJob(userId: string, type: JobType): Promise<JobDocument> {
    return this.jobModel.create({ jobId: uuidv4(), type, userId, status: 'queued' });
  }

  async getJob(jobId: string): Promise<JobDocument | null> {
    return this.jobModel.findOne({ jobId });
  }

  async updateStatus(jobId: string, status: JobStatus, error?: string): Promise<void> {
    const update: any = { status };
    if (error) update.error = error;
    if (status === 'done' || status === 'failed') update.completedAt = new Date();
    await this.jobModel.findOneAndUpdate({ jobId }, update);
  }
}
