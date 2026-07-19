import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult } from '../pipeline.types';

@Injectable()
export class ValidationStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.VALIDATION;
  readonly isAsync = false;
  private readonly logger = new Logger(ValidationStep.name);

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();
    const errors: string[] = [];

    try {
      const proofData = context.proofData;

      // Check required fields
      if (!proofData.postUrl && !proofData.url && !proofData.submissionUrl) {
        errors.push('Submission URL is required');
      }

      // Validate URL format
      const url = proofData.postUrl || proofData.url || proofData.submissionUrl;
      if (url) {
        try {
          new URL(url);
        } catch {
          errors.push('Invalid URL format');
        }
      }

      // Check screenshot if required
      if (context.campaign.requireScreenshot && (!proofData.screenshots || proofData.screenshots.length === 0)) {
        errors.push('Screenshot is required for this campaign');
      }

      if (errors.length > 0) {
        return {
          checkpoint: this.checkpoint,
          status: 'FAILED',
          score: 0,
          details: { errors },
          error: errors.join('; '),
          startedAt,
          completedAt: new Date(),
        };
      }

      return {
        checkpoint: this.checkpoint,
        status: 'PASSED',
        score: 100,
        details: { validated: true },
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
