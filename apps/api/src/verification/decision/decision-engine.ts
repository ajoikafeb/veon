import { Injectable, Logger } from '@nestjs/common';
import { VerificationMode } from '@prisma/client';
import { PipelineContext, VerificationDecision } from '../pipeline/pipeline.types';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Injectable()
export class DecisionEngine {
  private readonly logger = new Logger(DecisionEngine.name);
  private readonly config = VERIFICATION_CONFIG.DECISION;

  decide(
    confidence: number,
    risk: number,
    mode: VerificationMode,
    context: PipelineContext,
  ): VerificationDecision {
    this.logger.log(
      `Decision: confidence=${confidence}, risk=${risk}, mode=${mode}`,
    );

    // Manual mode → always review
    if (mode === 'MANUAL') {
      return {
        action: 'REVIEW',
        reason: 'Campaign set to manual review mode',
        shouldFreeze: false,
        shouldNotifyAdmin: false,
      };
    }

    // Risk > 90 → freeze account
    if (risk > this.config.FREEZE_RISK) {
      return {
        action: 'FREEZE',
        reason: `Extremely high risk score (${risk}/100) — account frozen`,
        shouldFreeze: true,
        shouldNotifyAdmin: true,
      };
    }

    // Risk > 60 → reject
    if (risk > this.config.AUTO_REJECT_MAX_RISK) {
      return {
        action: 'REJECT',
        reason: `High risk score (${risk}/100) exceeds threshold (${this.config.AUTO_REJECT_MAX_RISK})`,
        shouldFreeze: false,
        shouldNotifyAdmin: true,
      };
    }

    // Confidence < 70 → reject
    if (confidence < this.config.REVIEW_MIN_CONFIDENCE) {
      return {
        action: 'REJECT',
        reason: `Low confidence score (${confidence}/100) below minimum threshold (${this.config.REVIEW_MIN_CONFIDENCE})`,
        shouldFreeze: false,
        shouldNotifyAdmin: false,
      };
    }

    // Confidence 70-89 → review
    if (confidence < this.config.AUTO_APPROVE_CONFIDENCE) {
      return {
        action: 'REVIEW',
        reason: `Moderate confidence (${confidence}/100) — requires human review`,
        shouldFreeze: false,
        shouldNotifyAdmin: false,
      };
    }

    // Confidence >= 90 AND risk < 20 → auto approve
    if (confidence >= this.config.AUTO_APPROVE_CONFIDENCE && risk < this.config.AUTO_APPROVE_MAX_RISK) {
      return {
        action: 'APPROVE',
        reason: `High confidence (${confidence}/100) and low risk (${risk}/100) — auto-approved`,
        shouldFreeze: false,
        shouldNotifyAdmin: false,
      };
    }

    // Default: review
    return {
      action: 'REVIEW',
      reason: `Confidence ${confidence}/100, Risk ${risk}/100 — review recommended`,
      shouldFreeze: false,
      shouldNotifyAdmin: false,
    };
  }
}
