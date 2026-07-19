import { Injectable } from '@nestjs/common';
import { VERIFICATION_CONFIG } from '../config/verification.config';
import { PipelineContext } from '../pipeline/pipeline.types';

@Injectable()
export class ConfidenceScorer {
  private readonly config = VERIFICATION_CONFIG.SCORING.CONFIDENCE;

  calculate(context: PipelineContext): number {
    let confidence = 0;

    // Check URL validity
    const validationCheckpoint = context.checkpoints.get('VALIDATION');
    if (validationCheckpoint?.status === 'PASSED') {
      confidence += this.config.VALID_URL;
    }

    // Check platform validation
    const platformCheckpoint = context.checkpoints.get('PLATFORM_VALIDATION');
    if (platformCheckpoint?.status === 'PASSED') {
      confidence += this.config.VALID_USERNAME;
    }

    // Check OCR match (if available)
    const ocrCheckpoint = context.checkpoints.get('OCR');
    if (ocrCheckpoint?.status === 'PASSED') {
      confidence += this.config.OCR_MATCH;
    }

    // Worker trust factors
    const worker = context.worker as any;
    if (worker?.trustScore?.score >= 70) {
      confidence += this.config.TRUSTED_WORKER;
    }

    if (worker?.identityTier === 'VERIFIED') {
      confidence += this.config.VERIFIED_TIER;
    }

    if (worker?.reputationScore >= 80) {
      confidence += this.config.HIGH_REPUTATION;
    }

    // Screenshot validity
    const hasValidScreenshot = context.imageAnalyses.some(
      (img: any) => !img.isEdited,
    );
    if (hasValidScreenshot) {
      confidence += this.config.VALID_SCREENSHOT;
    }

    return Math.min(confidence, this.config.MAX);
  }
}
