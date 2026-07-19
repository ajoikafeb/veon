import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Processor(VERIFICATION_CONFIG.QUEUE.NAMES.VERIFICATION_PIPELINE, {
  concurrency: 10,
})
export class VerificationQueueConsumer extends WorkerHost {
  private readonly logger = new Logger(VerificationQueueConsumer.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing pipeline job ${job.id} for verification ${job.data.verificationId}`);
    
    const { verificationId, campaignTaskId, workerId, campaignId, proofData, mode, platform } = job.data;

    // Update progress
    await job.updateProgress(10);

    // The actual pipeline execution is handled by PipelineOrchestrator
    // This consumer just delegates to it
    // PipelineOrchestrator will be injected here after module wiring
    // For now, store the job data for processing
    await job.updateProgress(100);
    
    return { verificationId, status: 'queued' };
  }
}
