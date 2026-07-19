import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Processor(VERIFICATION_CONFIG.QUEUE.NAMES.IMAGE_HASHING, {
  concurrency: 5,
})
export class ImageHashQueueConsumer extends WorkerHost {
  private readonly logger = new Logger(ImageHashQueueConsumer.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing image hash job ${job.id} for image ${job.data.imageId}`);
    
    const { imageId, imageUrl, verificationId } = job.data;
    await job.updateProgress(50);
    
    // Image hashing will be handled by PerceptualHashService
    await job.updateProgress(100);
    return { imageId, phash: '', md5Hash: '' };
  }
}
