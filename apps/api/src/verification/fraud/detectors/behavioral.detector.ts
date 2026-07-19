import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { PrismaService } from '@/prisma/prisma.service';
import { VERIFICATION_CONFIG } from '../../config/verification.config';

@Injectable()
export class BehavioralDetector implements IFraudDetector {
  readonly name = 'Behavioral Detector';
  readonly signalType = FraudSignalType.RAPID_SUBMISSION;
  readonly weight = 10;

  constructor(private readonly prisma: PrismaService) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const signals: FraudSignal[] = [];

    // Check rapid submission
    const recentTasks = await this.prisma.campaignTask.findMany({
      where: {
        workerId: context.workerId,
        submittedAt: { not: null },
      },
      orderBy: { submittedAt: 'desc' },
      take: 5,
    });

    if (recentTasks.length >= 2) {
      const latest = recentTasks[0];
      const previous = recentTasks[1];
      if (latest.submittedAt && previous.submittedAt) {
        const timeDiff = latest.submittedAt.getTime() - previous.submittedAt.getTime();
        if (timeDiff < VERIFICATION_CONFIG.BEHAVIOR.RAPID_SUBMISSION_THRESHOLD_MS) {
          signals.push({
            signalType: FraudSignalType.RAPID_SUBMISSION,
            severity: this.weight,
            description: `Submissions ${Math.round(timeDiff / 1000)}s apart (threshold: ${VERIFICATION_CONFIG.BEHAVIOR.RAPID_SUBMISSION_THRESHOLD_MS / 1000}s)`,
            source: this.name,
            metadata: { timeDiffMs: timeDiff, thresholdMs: VERIFICATION_CONFIG.BEHAVIOR.RAPID_SUBMISSION_THRESHOLD_MS },
          });
        }
      }
    }

    // Check repeated pattern (same proof structure)
    if (recentTasks.length >= 3) {
      const proofs = await this.prisma.proof.findMany({
        where: {
          campaignTaskId: { in: recentTasks.map(t => t.id) },
        },
      });

      const structures = proofs.map(p => {
        const data = p.data as Record<string, any>;
        return Object.keys(data).sort().join(',');
      });

      const uniqueStructures = new Set(structures);
      if (uniqueStructures.size === 1 && proofs.length >= 3) {
        signals.push({
          signalType: FraudSignalType.REPEATED_PATTERN,
          severity: 20,
          description: `Same proof structure used in ${proofs.length} consecutive submissions`,
          source: this.name,
          metadata: { structureCount: proofs.length },
        });
      }
    }

    return signals.length > 0 ? signals[0] : null;
  }
}
