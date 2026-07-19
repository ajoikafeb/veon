import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult } from '../pipeline.types';
import { PlatformValidatorRegistry } from '../../validators/platform-validator.registry';

@Injectable()
export class PlatformValidatorStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.PLATFORM_VALIDATION;
  readonly isAsync = false;
  private readonly logger = new Logger(PlatformValidatorStep.name);

  constructor(private readonly validatorRegistry: PlatformValidatorRegistry) {}

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();

    try {
      const validator = this.validatorRegistry.get(context.platform);
      if (!validator) {
        return {
          checkpoint: this.checkpoint,
          status: 'SKIPPED',
          score: 0,
          details: { reason: `No validator for platform: ${context.platform}` },
          startedAt,
          completedAt: new Date(),
        };
      }

      const url = context.proofData.postUrl || context.proofData.url || context.proofData.submissionUrl;
      const errors: string[] = [];

      // Validate URL
      if (url) {
        const urlResult = await validator.validatePostUrl(url);
        if (!urlResult.valid) {
          errors.push(`URL validation failed: ${urlResult.error}`);
        }
      }

      // Validate username
      const username = context.proofData.socialUsername || context.proofData.username;
      if (username) {
        const usernameResult = await validator.validateUsername(username, context.platform);
        if (!usernameResult.valid) {
          errors.push(`Username validation failed: ${usernameResult.error}`);
        }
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
        details: { platform: context.platform, validated: true },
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
