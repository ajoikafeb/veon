import { Injectable, Logger } from '@nestjs/common';
import { VerificationCheckpoint } from '@prisma/client';
import { IPipelineStep, PipelineContext, CheckpointResult } from '../pipeline.types';
import { FraudDetectorRegistry } from '../../fraud/fraud-detector.registry';

@Injectable()
export class FraudDetectionStep implements IPipelineStep {
  readonly checkpoint = VerificationCheckpoint.FRAUD_SCAN;
  readonly isAsync = false;
  private readonly logger = new Logger(FraudDetectionStep.name);

  constructor(private readonly fraudRegistry: FraudDetectorRegistry) {}

  async execute(context: PipelineContext): Promise<CheckpointResult> {
    const startedAt = new Date();
    const detectors = this.fraudRegistry.getAll();
    const signals: any[] = [];

    try {
      // Run all detectors in parallel
      const results = await Promise.allSettled(
        detectors.map(detector => detector.detect(context))
      );

      for (const result of results) {
        if (result.status === 'fulfilled' && result.value) {
          signals.push(result.value);
          context.fraudSignals.push(result.value);
        }
      }

      const hasFraud = signals.length > 0;
      const maxSeverity = signals.reduce((max, s) => Math.max(max, s.severity), 0);

      return {
        checkpoint: this.checkpoint,
        status: hasFraud ? 'FAILED' : 'PASSED',
        score: hasFraud ? maxSeverity : 0,
        details: {
          detectorsRun: detectors.length,
          signalsFound: signals.length,
          signals: signals.map(s => ({ type: s.signalType, severity: s.severity, description: s.description })),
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
