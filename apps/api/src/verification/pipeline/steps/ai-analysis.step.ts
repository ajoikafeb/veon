import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult } from '../pipeline.types';

@Injectable()
export class AiAnalysisStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.AI_ANALYSIS;
  readonly isAsync = true; // This step runs asynchronously
  private readonly logger = new Logger(AiAnalysisStep.name);

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();

    // AI analysis is queued via BullMQ — this step marks it as pending
    // The actual analysis happens in ai-analysis.queue.consumer.ts
    return {
      checkpoint: this.checkpoint,
      status: 'PASSED',
      score: 0,
      details: {
        queued: true,
        message: 'AI analysis queued for async processing',
      },
      startedAt,
      completedAt: new Date(),
    };
  }
}
