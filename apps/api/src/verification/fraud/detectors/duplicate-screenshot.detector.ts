import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { DuplicateCheckService } from '../../duplicate/duplicate-check.service';

@Injectable()
export class DuplicateScreenshotDetector implements IFraudDetector {
  readonly name = 'Duplicate Screenshot Detector';
  readonly signalType = FraudSignalType.DUPLICATE_SCREENSHOT;
  readonly weight = 40;

  constructor(private readonly duplicateCheckService: DuplicateCheckService) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const screenshots = context.proofData.screenshots || [];
    if (!screenshots.length) return null;

    for (const screenshot of screenshots) {
      if (screenshot.phash || screenshot.md5Hash) {
        const match = await this.duplicateCheckService.checkScreenshotDuplicate(
          screenshot.phash,
          screenshot.md5Hash,
        );
        if (match) {
          return {
            signalType: this.signalType,
            severity: this.weight,
            description: `Duplicate screenshot detected (confidence: ${(match.confidence * 100).toFixed(0)}%)`,
            source: this.name,
            metadata: { match: match.matchedValue, originalId: match.duplicateOfId },
          };
        }
      }
    }
    return null;
  }
}
