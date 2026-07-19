import { Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { VerificationStatus, VerificationMode, TaskStatus } from '@prisma/client';
import { VerificationQueueService } from './queue/verification-queue.service';
import { PipelineOrchestrator } from './pipeline/pipeline.orchestrator';
import { TrustScoreService } from './trust/trust-score.service';
import { PipelineContext } from './pipeline/pipeline.types';
import { AdminFilterDto } from './dto/admin.dto';

@Injectable()
export class VerificationService {
  private readonly logger = new Logger(VerificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: VerificationQueueService,
    private readonly pipelineOrchestrator: PipelineOrchestrator,
    private readonly trustScoreService: TrustScoreService,
  ) {}

  async startVerification(campaignTaskId: string, workerId: string, proofData: Record<string, any>) {
    // Get campaign task with campaign and worker
    const task = await this.prisma.campaignTask.findUnique({
      where: { id: campaignTaskId },
      include: {
        campaign: { include: { template: true } },
        worker: { include: { trustScore: true } },
      },
    });

    if (!task) throw new NotFoundException('Campaign task not found');
    if (!task.worker) throw new NotFoundException('No worker assigned to this task');

    // Create verification result
    const verification = await this.prisma.verificationResult.create({
      data: {
        campaignTaskId,
        mode: task.campaign.verificationMode,
        status: VerificationStatus.PENDING,
      },
    });

    this.logger.log(`Created verification ${verification.id} for task ${campaignTaskId}`);

    // Enqueue for async processing
    await this.queueService.enqueueVerification({
      verificationId: verification.id,
      campaignTaskId,
      workerId,
      campaignId: task.campaignId,
      proofData,
      mode: task.campaign.verificationMode,
      platform: task.campaign.platform,
    });

    // For AUTO mode, also run pipeline synchronously
    if (task.campaign.verificationMode === VerificationMode.AUTO) {
      // Run pipeline in background (non-blocking)
      this.runPipelineAsync(verification.id, task, proofData).catch(err => {
        this.logger.error(`Pipeline failed: ${err.message}`);
      });
    }

    return verification;
  }

  private async runPipelineAsync(verificationId: string, task: any, proofData: Record<string, any>) {
    const context: PipelineContext = {
      verificationId,
      campaignTaskId: task.id,
      workerId: task.workerId!,
      campaignId: task.campaignId,
      campaign: task.campaign,
      worker: task.worker,
      proofData,
      socialAccounts: [],
      mode: task.campaign.verificationMode,
      platform: task.campaign.platform,
      checkpoints: new Map(),
      imageAnalyses: [],
      fraudSignals: [],
      riskFactors: [],
      startTime: new Date(),
    };

    await this.pipelineOrchestrator.execute(verificationId, context);

    // After pipeline completes, apply decision
    const verification = await this.prisma.verificationResult.findUnique({
      where: { id: verificationId },
    });

    if (verification?.finalDecision) {
      await this.applyDecision(verification);
    }
  }

  private async applyDecision(verification: any) {
    const task = await this.prisma.campaignTask.findUnique({
      where: { id: verification.campaignTaskId },
    });

    if (!task || task.status !== TaskStatus.SUBMITTED) return;

    if (verification.finalDecision === 'APPROVE') {
      // Auto-approve the task
      await this.prisma.campaignTask.update({
        where: { id: task.id },
        data: {
          status: TaskStatus.APPROVED,
          approvedAt: new Date(),
        },
      });

      // Update trust score
      if (task.workerId) {
        await this.trustScoreService.onVerificationApproved(task.workerId);
      }

      this.logger.log(`Auto-approved task ${task.id}`);
    } else if (verification.finalDecision === 'REJECT') {
      await this.prisma.campaignTask.update({
        where: { id: task.id },
        data: {
          status: TaskStatus.REJECTED,
          rejectedAt: new Date(),
          rejectReason: verification.decisionReason,
        },
      });

      if (task.workerId) {
        await this.trustScoreService.onVerificationRejected(task.workerId);
      }
    }
    // REVIEW status leaves the task as SUBMITTED for manual review
  }

  async getVerificationStatus(campaignTaskId: string) {
    return this.prisma.verificationResult.findUnique({
      where: { campaignTaskId },
      include: {
        checkpoints: { orderBy: { startedAt: 'asc' } },
        fraudSignals: { orderBy: { detectedAt: 'desc' } },
        riskFactors: { orderBy: { createdAt: 'desc' } },
        imageAnalyses: { orderBy: { createdAt: 'desc' } },
        auditEvents: { orderBy: { createdAt: 'desc' } },
      },
    });
  }

  async manualApprove(campaignTaskId: string, adminId: string, reason?: string) {
    const verification = await this.prisma.verificationResult.findUnique({
      where: { campaignTaskId },
    });
    if (!verification) throw new NotFoundException('Verification not found');

    await this.prisma.verificationResult.update({
      where: { id: verification.id },
      data: {
        status: VerificationStatus.APPROVED,
        finalDecision: 'APPROVE',
        decisionReason: reason || 'Manual approval by admin',
        reviewedById: adminId,
        reviewedAt: new Date(),
      },
    });

    // Apply the decision
    await this.applyDecision({ ...verification, finalDecision: 'APPROVE', decisionReason: reason });

    // Audit log
    await this.prisma.verificationAuditEvent.create({
      data: {
        verificationId: verification.id,
        event: 'ADMIN_OVERRIDE_APPROVE',
        actorId: adminId,
        details: { reason },
      },
    });
  }

  async manualReject(campaignTaskId: string, adminId: string, reason: string) {
    const verification = await this.prisma.verificationResult.findUnique({
      where: { campaignTaskId },
    });
    if (!verification) throw new NotFoundException('Verification not found');

    await this.prisma.verificationResult.update({
      where: { id: verification.id },
      data: {
        status: VerificationStatus.REJECTED,
        finalDecision: 'REJECT',
        decisionReason: reason,
        reviewedById: adminId,
        reviewedAt: new Date(),
      },
    });

    await this.applyDecision({ ...verification, finalDecision: 'REJECT', decisionReason: reason });

    await this.prisma.verificationAuditEvent.create({
      data: {
        verificationId: verification.id,
        event: 'ADMIN_OVERRIDE_REJECT',
        actorId: adminId,
        details: { reason },
      },
    });
  }

  async freezeAccount(userId: string, adminId: string, reason: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isBanned: true },
    });

    await this.trustScoreService.onFraudDetected(userId);

    this.logger.warn(`Account ${userId} frozen by admin ${adminId}: ${reason}`);
  }

  async unfreezeAccount(userId: string, adminId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { isBanned: false },
    });

    this.logger.log(`Account ${userId} unfrozen by admin ${adminId}`);
  }

  async getSubmissionExplorer(filter: AdminFilterDto) {
    const { page = 1, limit = 20, status, campaignId, workerId, platform, fromDate, toDate } = filter;
    const skip = ((page || 1) - 1) * (limit || 20);

    const where: any = {};
    if (status) where.status = status;
    if (campaignId) where.campaignTask = { campaignId };
    if (workerId) where.campaignTask = { workerId };

    const [items, total] = await Promise.all([
      this.prisma.verificationResult.findMany({
        where,
        include: {
          campaignTask: {
            include: { campaign: { select: { name: true, platform: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.verificationResult.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async getFraudExplorer(filter: any) {
    const { page = 1, limit = 20, signalType, workerId, minSeverity } = filter;
    const skip = ((page || 1) - 1) * (limit || 20);

    const where: any = {};
    if (signalType) where.signalType = signalType;
    if (minSeverity) where.severity = { gte: minSeverity };

    const [items, total] = await Promise.all([
      this.prisma.fraudSignal.findMany({
        where,
        include: {
          verification: {
            include: {
              campaignTask: {
                include: { worker: { select: { id: true, name: true, email: true } } },
              },
            },
          },
        },
        orderBy: { detectedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.fraudSignal.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async getWorkerTimeline(userId: string) {
    return this.prisma.verificationResult.findMany({
      where: {
        campaignTask: { workerId: userId },
      },
      include: {
        campaignTask: { include: { campaign: { select: { name: true } } } },
        fraudSignals: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async getVerificationLogs(campaignTaskId: string) {
    const verification = await this.prisma.verificationResult.findUnique({
      where: { campaignTaskId },
      select: { id: true },
    });

    if (!verification) return [];

    return this.prisma.verificationAuditEvent.findMany({
      where: { verificationId: verification.id },
      orderBy: { createdAt: 'asc' },
    });
  }
}
