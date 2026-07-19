import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { DuplicateCheckService } from '../../duplicate/duplicate-check.service';

@Injectable()
export class DuplicateCommentDetector implements IFraudDetector {
  readonly name = 'Duplicate Comment Detector';
  readonly signalType = FraudSignalType.DUPLICATE_COMMENT;
  readonly weight = 25;

  constructor(private readonly duplicateCheckService: DuplicateCheckService) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const comment = context.proofData.comment || context.proofData.reply || context.proofData.note;
    if (!comment || comment.length < 10) return null;

    const match = await this.duplicateCheckService.checkTextDuplicate(comment);
    if (match) {
      return {
        signalType: this.signalType,
        severity: this.weight,
        description: `Duplicate comment detected (confidence: ${(match.confidence * 100).toFixed(0)}%)`,
        source: this.name,
        metadata: { comment: comment.substring(0, 100), originalId: match.duplicateOfProofId },
      };
    }
    return null;
  }
}
