import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { VerificationCheckpoint, VerificationStatus } from '@prisma/client';
import { PipelineContext, CheckpointResult } from './pipeline.types';
import { IPipelineStep } from './pipeline.types';
import { ValidationStep } from './steps/validation.step';
import { FraudDetectionStep } from './steps/fraud-detection.step';
import { DuplicateDetectionStep } from './steps/duplicate-detection.step';
import { PlatformValidatorStep } from './steps/platform-validator.step';
import { AiAnalysisStep } from './steps/ai-analysis.step';
import { RiskScoringStep } from './steps/risk-scoring.step';
import { ConfidenceScoringStep } from './steps/confidence-scoring.step';
import { DecisionStep } from './steps/decision.step';

@Injectable()
export class PipelineOrchestrator {
  private readonly logger = new Logger(PipelineOrchestrator.name);
  private readonly steps: IPipelineStep[];

  constructor(
    private readonly prisma: PrismaService,
    private readonly validationStep: ValidationStep,
    private readonly fraudDetectionStep: FraudDetectionStep,
    private readonly duplicateDetectionStep: DuplicateDetectionStep,
    private readonly platformValidatorStep: PlatformValidatorStep,
    private readonly aiAnalysisStep: AiAnalysisStep,
    private readonly riskScoringStep: RiskScoringStep,
    private readonly confidenceScoringStep: ConfidenceScoringStep,
    private readonly decisionStep: DecisionStep,
  ) {
    this.steps = [
      this.validationStep,
      this.fraudDetectionStep,
      this.duplicateDetectionStep,
      this.platformValidatorStep,
      this.aiAnalysisStep,
      this.riskScoringStep,
      this.confidenceScoringStep,
      this.decisionStep,
    ];
  }

  async execute(verificationId: string, context: PipelineContext): Promise<void> {
    this.logger.log(`Starting pipeline for verification ${verificationId}`);

    // Update status to PROCESSING
    await this.prisma.verificationResult.update({
      where: { id: verificationId },
      data: { status: VerificationStatus.PROCESSING, startedAt: new Date() },
    });

    // Log start event
    await this.logEvent(verificationId, 'PIPELINE_STARTED', null, { steps: this.steps.length });

    try {
      for (const step of this.steps) {
        this.logger.log(`Running step: ${step.checkpoint}`);

        const result = await step.execute(context);
        context.checkpoints.set(step.checkpoint, result);

        // Store checkpoint result
        await this.prisma.verificationCheckpointResult.create({
          data: {
            verificationId,
            checkpoint: step.checkpoint,
            status: result.status,
            score: result.score,
            details: result.details,
            startedAt: result.startedAt,
            completedAt: result.completedAt,
            errorMessage: result.error,
          },
        });

        // Log checkpoint
        await this.logEvent(verificationId, `CHECKPOINT_${result.status}`, null, {
          checkpoint: step.checkpoint,
          score: result.score,
          status: result.status,
        });

        // If a critical step fails, we still continue but the decision will reflect it
        if (result.status === 'FAILED' && !step.isAsync) {
          this.logger.warn(`Step ${step.checkpoint} failed: ${result.error}`);
        }
      }

      // Calculate final scores
      const riskStep = context.checkpoints.get('RISK_ASSESSMENT');
      const confidenceStep = context.checkpoints.get('CONFIDENCE_ASSESSMENT');
      const decisionStep = context.checkpoints.get('DECISION');

      const riskScore = riskStep?.score || 0;
      const confidenceScore = confidenceStep?.score || 0;
      const finalDecision = decisionStep?.details?.decision || 'REVIEW';
      const decisionReason = decisionStep?.details?.reason || 'Pipeline completed';

      // Update verification result
      await this.prisma.verificationResult.update({
        where: { id: verificationId },
        data: {
          status: finalDecision === 'APPROVE' ? VerificationStatus.APPROVED
            : finalDecision === 'REJECT' ? VerificationStatus.REJECTED
            : finalDecision === 'FREEZE' ? VerificationStatus.FROZEN
            : VerificationStatus.REVIEW,
          confidenceScore,
          riskScore,
          finalDecision,
          decisionReason,
          completedAt: new Date(),
        },
      });

      // Store fraud signals
      for (const signal of context.fraudSignals) {
        await this.prisma.fraudSignal.create({
          data: {
            verificationId,
            signalType: signal.signalType,
            severity: signal.severity,
            description: signal.description,
            source: signal.source,
            metadata: signal.metadata,
          },
        });
      }

      // Store risk factors
      for (const factor of context.riskFactors) {
        await this.prisma.riskFactor.create({
          data: {
            verificationId,
            factor: factor.factor,
            score: factor.score,
            description: factor.description,
            metadata: factor.metadata,
          },
        });
      }

      // Log completion
      await this.logEvent(verificationId, 'PIPELINE_COMPLETED', null, {
        riskScore,
        confidenceScore,
        decision: finalDecision,
      });

      this.logger.log(
        `Pipeline completed for ${verificationId}: decision=${finalDecision}, confidence=${confidenceScore}, risk=${riskScore}`,
      );
    } catch (error: any) {
      this.logger.error(`Pipeline failed for ${verificationId}: ${error.message}`);

      await this.prisma.verificationResult.update({
        where: { id: verificationId },
        data: {
          status: VerificationStatus.REVIEW,
          decisionReason: `Pipeline error: ${error.message}`,
          completedAt: new Date(),
        },
      });

      await this.logEvent(verificationId, 'PIPELINE_FAILED', null, { error: error.message });
    }
  }

  private async logEvent(verificationId: string, event: string, actorId: string | null, details: any) {
    await this.prisma.verificationAuditEvent.create({
      data: {
        verificationId,
        event,
        actorId,
        details,
      },
    });
  }
}
