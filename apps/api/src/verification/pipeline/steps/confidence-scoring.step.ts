import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult } from '../pipeline.types';
import { ConfidenceScorer } from '../../confidence/confidence-scorer';

@Injectable()
export class ConfidenceScoringStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.CONFIDENCE_ASSESSMENT;
  readonly isAsync = false;
  private readonly logger = new Logger(ConfidenceScoringStep.name);

  constructor(private readonly confidenceScorer: ConfidenceScorer) {}

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();

    try {
      const confidenceScore = this.confidenceScorer.calculate(context);

      return {
        checkpoint: this.checkpoint,
        status: 'PASSED',
        score: confidenceScore,
        details: {
          confidenceScore,
          breakdown: {
            urlValid: context.checkpoints.get('VALIDATION')?.status === 'PASSED',
            usernameValid: context.checkpoints.get('PLATFORM_VALIDATION')?.status === 'PASSED',
            ocrMatch: context.checkpoints.get('OCR')?.status === 'PASSED',
          },
        },
        startedAt,
        completedAt: new Date(),
      };
    } catch (error: any) {
      return {
        checkpoint: this.checkpoint,
        status: 'FAILED',
        score: 0,
        details: { error: error.message },
        error: error.message,
        startedAt,
        completedAt: new Date(),
      };
    }
  }
}
