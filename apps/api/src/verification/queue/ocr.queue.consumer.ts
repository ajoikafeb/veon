import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Processor(VERIFICATION_CONFIG.QUEUE.NAMES.OCR_PROCESSING, {
  concurrency: 5,
})
export class OcrQueueConsumer extends WorkerHost {
  private readonly logger = new Logger(OcrQueueConsumer.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing OCR job ${job.id} for image ${job.data.imageId}`);
    
    const { imageId, imageUrl, verificationId } = job.data;
    await job.updateProgress(50);
    
    // OCR processing will be handled by OcrService
    // For now, return placeholder
    await job.updateProgress(100);
    return { imageId, text: '', confidence: 0 };
  }
}
