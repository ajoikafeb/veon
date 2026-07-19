import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult } from '../pipeline.types';
import { DuplicateCheckService } from '../../duplicate/duplicate-check.service';

@Injectable()
export class DuplicateDetectionStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.DUPLICATE_SCAN;
  readonly isAsync = false;
  private readonly logger = new Logger(DuplicateDetectionStep.name);

  constructor(private readonly duplicateCheckService: DuplicateCheckService) {}

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();

    try {
      const imageHashes = context.proofData.screenshots?.map((s: any) => ({
        phash: s.phash,
        md5Hash: s.md5Hash,
      })) || [];

      const duplicates = await this.duplicateCheckService.checkForDuplicates(
        context.verificationId,
        context.proofData,
        imageHashes,
      );

      const hasDuplicates = duplicates.length > 0;

      // Store duplicates as risk factors
      for (const dup of duplicates) {
        context.riskFactors.push({
          factor: `duplicate_${dup.matchType.toLowerCase()}`,
          score: dup.matchType === 'SCREENSHOT' ? 40 : dup.matchType === 'URL' ? 40 : 25,
          description: `Duplicate ${dup.matchType} detected`,
          metadata: { matchedValue: dup.matchedValue, confidence: dup.confidence },
        });
      }

      return {
        checkpoint: this.checkpoint,
        status: hasDuplicates ? 'FAILED' : 'PASSED',
        score: hasDuplicates ? 40 : 0,
        details: {
          duplicatesFound: duplicates.length,
          matches: duplicates.map(d => ({
            type: d.matchType,
            confidence: d.confidence,
            value: d.matchedValue,
          })),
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
