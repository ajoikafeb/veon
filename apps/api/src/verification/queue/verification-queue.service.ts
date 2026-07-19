import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Injectable()
export class VerificationQueueService {
  private readonly logger = new Logger(VerificationQueueService.name);

  constructor(
    @InjectQueue(VERIFICATION_CONFIG.QUEUE.NAMES.VERIFICATION_PIPELINE)
    private readonly pipelineQueue: Queue,
    @InjectQueue(VERIFICATION_CONFIG.QUEUE.NAMES.OCR_PROCESSING)
    private readonly ocrQueue: Queue,
    @InjectQueue(VERIFICATION_CONFIG.QUEUE.NAMES.IMAGE_HASHING)
    private readonly imageHashQueue: Queue,
    @InjectQueue(VERIFICATION_CONFIG.QUEUE.NAMES.AI_ANALYSIS)
    private readonly aiAnalysisQueue: Queue,
  ) {}

  async enqueueVerification(data: {
    verificationId: string;
    campaignTaskId: string;
    workerId: string;
    campaignId: string;
    proofData: Record<string, any>;
    mode: string;
    platform: string;
  }) {
    this.logger.log(`Enqueuing verification for task ${data.campaignTaskId}`);
    return this.pipelineQueue.add('run-pipeline', data, {
      ...VERIFICATION_CONFIG.QUEUE.DEFAULT_JOB_OPTIONS,
      jobId: `pipeline-${data.verificationId}`,
    });
  }

  async enqueueOcr(imageId: string, imageUrl: string, verificationId: string) {
    return this.ocrQueue.add('ocr-image', { imageId, imageUrl, verificationId }, {
      ...VERIFICATION_CONFIG.QUEUE.DEFAULT_JOB_OPTIONS,
      jobId: `ocr-${imageId}`,
    });
  }

  async enqueueImageHash(imageId: string, imageUrl: string, verificationId: string) {
    return this.imageHashQueue.add('hash-image', { imageId, imageUrl, verificationId }, {
      ...VERIFICATION_CONFIG.QUEUE.DEFAULT_JOB_OPTIONS,
      jobId: `hash-${imageId}`,
    });
  }

  async enqueueAiAnalysis(verificationId: string, proofData: Record<string, any>, platform: string, campaignId: string) {
    return this.aiAnalysisQueue.add('analyze-proof', { verificationId, proofData, platform, campaignId }, {
      ...VERIFICATION_CONFIG.QUEUE.DEFAULT_JOB_OPTIONS,
      jobId: `ai-${verificationId}`,
    });
  }

  async getQueueStats() {
    const [pipeline, ocr, imageHash, aiAnalysis] = await Promise.all([
      this.pipelineQueue.getJobCounts(),
      this.ocrQueue.getJobCounts(),
      this.imageHashQueue.getJobCounts(),
      this.aiAnalysisQueue.getJobCounts(),
    ]);

    return { pipeline, ocr, imageHash, aiAnalysis };
  }
}
