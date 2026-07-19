import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '@/prisma/prisma.service';
import { VerificationStatus } from '@prisma/client';
import { VerificationQueueService } from '../queue/verification-queue.service';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Injectable()
export class VerificationCronService {
  private readonly logger = new Logger(VerificationCronService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: VerificationQueueService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async requeueStuckVerifications() {
    const cutoff = new Date(Date.now() - VERIFICATION_CONFIG.CRON.STUCK_VERIFICATION_MINUTES * 60 * 1000);

    const stuck = await this.prisma.verificationResult.findMany({
      where: {
        status: { in: [VerificationStatus.PENDING, VerificationStatus.PROCESSING] },
        createdAt: { lt: cutoff },
      },
      take: 50,
    });

    if (stuck.length === 0) return;

    this.logger.warn(`Requeuing ${stuck.length} stuck verifications`);

    for (const v of stuck) {
      await this.prisma.verificationResult.update({
        where: { id: v.id },
        data: { status: VerificationStatus.PENDING },
      });

      const task = await this.prisma.campaignTask.findUnique({
        where: { id: v.campaignTaskId },
        include: { campaign: true },
      });

      if (task) {
        await this.queueService.enqueueVerification({
          verificationId: v.id,
          campaignTaskId: v.campaignTaskId,
          workerId: task.workerId || '',
          campaignId: task.campaignId,
          proofData: {},
          mode: v.mode,
          platform: task.campaign.platform,
        });
      }
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async expireStaleReviews() {
    const cutoff = new Date(Date.now() - VERIFICATION_CONFIG.CRON.STALE_REVIEW_HOURS * 60 * 60 * 1000);

    const stale = await this.prisma.verificationResult.findMany({
      where: {
        status: VerificationStatus.REVIEW,
        createdAt: { lt: cutoff },
      },
      take: 100,
    });

    if (stale.length === 0) return;

    this.logger.warn(`Found ${stale.length} stale review items older than ${VERIFICATION_CONFIG.CRON.STALE_REVIEW_HOURS}h`);

    // Auto-reject stale items older than threshold
    for (const v of stale) {
      await this.prisma.verificationResult.update({
        where: { id: v.id },
        data: {
          status: VerificationStatus.REJECTED,
          finalDecision: 'REJECT',
          decisionReason: 'Auto-rejected: review timeout exceeded',
          completedAt: new Date(),
        },
      });
    }
  }
}
