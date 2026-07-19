import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult, VerificationDecision } from '../pipeline.types';
import { DecisionEngine } from '../../decision/decision-engine';

@Injectable()
export class DecisionStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.DECISION;
  readonly isAsync = false;
  private readonly logger = new Logger(DecisionStep.name);

  constructor(private readonly decisionEngine: DecisionEngine) {}

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();

    try {
      const riskStep = context.checkpoints.get('RISK_ASSESSMENT');
      const confidenceStep = context.checkpoints.get('CONFIDENCE_ASSESSMENT');

      const riskScore = riskStep?.score || 0;
      const confidenceScore = confidenceStep?.score || 0;

      const decision = this.decisionEngine.decide(
        confidenceScore,
        riskScore,
        context.mode,
        context,
      );

      return {
        checkpoint: this.checkpoint,
        status: decision.action === 'APPROVE' ? 'PASSED' : 'FAILED',
        score: confidenceScore,
        details: {
          decision: decision.action,
          reason: decision.reason,
          shouldFreeze: decision.shouldFreeze,
          shouldNotifyAdmin: decision.shouldNotifyAdmin,
          riskScore,
          confidenceScore,
          mode: context.mode,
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
