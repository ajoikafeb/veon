import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult } from '../pipeline.types';
import { RiskScorer } from '../../risk/risk-scorer';

@Injectable()
export class RiskScoringStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.RISK_ASSESSMENT;
  readonly isAsync = false;
  private readonly logger = new Logger(RiskScoringStep.name);

  constructor(private readonly riskScorer: RiskScorer) {}

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();

    try {
      const riskScore = this.riskScorer.calculate(
        context.fraudSignals,
        context.riskFactors,
      );

      return {
        checkpoint: this.checkpoint,
        status: 'PASSED',
        score: riskScore,
        details: {
          riskScore,
          fraudSignals: context.fraudSignals.length,
          riskFactors: context.riskFactors.length,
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
