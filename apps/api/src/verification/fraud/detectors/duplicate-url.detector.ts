import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { DuplicateCheckService } from '../../duplicate/duplicate-check.service';

@Injectable()
export class DuplicateUrlDetector implements IFraudDetector {
  readonly name = 'Duplicate URL Detector';
  readonly signalType = FraudSignalType.DUPLICATE_URL;
  readonly weight = 40;

  constructor(private readonly duplicateCheckService: DuplicateCheckService) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const url = context.proofData.postUrl || context.proofData.url || context.proofData.submissionUrl;
    if (!url) return null;

    const match = await this.duplicateCheckService.checkUrlDuplicate(url);
    if (match) {
      return {
        signalType: this.signalType,
        severity: this.weight,
        description: `Duplicate URL submitted (confidence: ${(match.confidence * 100).toFixed(0)}%)`,
        source: this.name,
        metadata: { url, match: match.matchedValue, originalId: match.duplicateOfProofId },
      };
    }
    return null;
  }
}
