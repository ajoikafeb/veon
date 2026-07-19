import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Processor(VERIFICATION_CONFIG.QUEUE.NAMES.AI_ANALYSIS, {
  concurrency: 3,
})
export class AiAnalysisQueueConsumer extends WorkerHost {
  private readonly logger = new Logger(AiAnalysisQueueConsumer.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing AI analysis job ${job.id} for verification ${job.data.verificationId}`);
    
    const { verificationId, proofData, platform, campaignId } = job.data;
    await job.updateProgress(50);
    
    // AI analysis will be integrated in Phase 9+
    await job.updateProgress(100);
    return { verificationId, score: 0 };
  }
}
