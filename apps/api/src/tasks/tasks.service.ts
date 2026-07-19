import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  forwardRef,
  Inject,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { CampaignsService } from '../campaigns/campaigns.service';
import { NotificationsService } from '../notifications/notifications.service';
import { VerificationService } from '../verification/verification.service';
import { TaskFilterDto } from './dto/tasks.dto';
import { TaskStatus, Prisma } from '@prisma/client';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
    private readonly campaignsService: CampaignsService,
    private readonly notificationsService: NotificationsService,
    @Inject(forwardRef(() => VerificationService))
    private readonly verificationService: VerificationService,
  ) {}

  async claimTask(workerId: string, campaignTaskId: string) {
    const task = await this.prisma.campaignTask.findUnique({
      where: { id: campaignTaskId },
      include: { campaign: true },
    });

    if (!task) {
      throw new NotFoundException('Campaign task not found');
    }

    if (task.status !== 'AVAILABLE') {
      throw new BadRequestException('Task is not available for claiming');
    }

    const campaign = task.campaign;

    if (campaign.status !== 'PUBLISHED') {
      throw new BadRequestException('Campaign is not published');
    }

    if (campaign.workerClaimed >= campaign.workerNeeded) {
      throw new BadRequestException('Campaign has reached maximum worker limit');
    }

    if (campaign.trustedOnly) {
      const trustedRecord = await this.prisma.trustedWorker.findUnique({
        where: {
          customerId_workerId: {
            customerId: campaign.userId,
            workerId,
          },
        },
      });

      if (!trustedRecord) {
        throw new ForbiddenException('This campaign is restricted to trusted workers only');
      }
    }

    if (campaign.workerGroupId) {
      const member = await this.prisma.workerGroupMember.findUnique({
        where: {
          workerGroupId_workerId: {
            workerGroupId: campaign.workerGroupId,
            workerId,
          },
        },
      });

      if (!member) {
        throw new ForbiddenException('You are not a member of the required worker group');
      }
    }

    const worker = await this.prisma.user.findUnique({ where: { id: workerId } });
    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    const tierOrder = { SUS: 0, GOODMAN: 1, VERIFIED: 2 };
    const workerTierLevel = tierOrder[worker.identityTier] ?? 0;
    const minTierLevel = tierOrder[campaign.minTier] ?? 0;

    if (workerTierLevel < minTierLevel) {
      throw new ForbiddenException(
        `Your identity tier ${worker.identityTier} does not meet the minimum required ${campaign.minTier}`,
      );
    }

    if (worker.reputationScore < campaign.minReputation) {
      throw new ForbiddenException(
        `Your reputation score ${worker.reputationScore} does not meet the minimum ${campaign.minReputation}`,
      );
    }

    if (campaign.country && worker.country && worker.country !== campaign.country) {
      throw new ForbiddenException(
        `This campaign is restricted to workers from ${campaign.country}`,
      );
    }

    if (campaign.language && worker.language && worker.language !== campaign.language) {
      throw new ForbiddenException(
        `This campaign is restricted to speakers of ${campaign.language}`,
      );
    }

    const existingClaim = await this.prisma.claim.findFirst({
      where: { workerId, campaignTaskId },
    });

    if (existingClaim) {
      throw new ConflictException('You have already claimed this task');
    }

    const existingWorkerTask = await this.prisma.campaignTask.findFirst({
      where: { workerId, campaignId: campaign.id, status: { notIn: ['APPROVED', 'REJECTED', 'TIMEOUT', 'CANCELLED'] } },
    });

    if (existingWorkerTask) {
      throw new ConflictException('You already have an active task in this campaign');
    }

    const deadline = new Date();
    deadline.setHours(deadline.getHours() + 24);

    return this.prisma.$transaction(async (tx) => {
      const rewardPerTask = Number(campaign.rewardPerTask);
      await this.walletService.lockPoints(campaign.userId, rewardPerTask, campaignTaskId, 'CAMPAIGN_TASK');

      await tx.campaignTask.update({
        where: { id: campaignTaskId },
        data: {
          status: 'CLAIMED',
          workerId,
          claimedAt: new Date(),
          deadline,
        },
      });

      await tx.claim.create({
        data: {
          campaignTaskId,
          workerId,
          claimedAt: new Date(),
          expiresAt: deadline,
        },
      });

      await tx.campaign.update({
        where: { id: campaign.id },
        data: { workerClaimed: { increment: 1 } },
      });

      return this.prisma.campaignTask.findUnique({
        where: { id: campaignTaskId },
        include: { claim: true },
      });
    });
  }

  async submitProof(
    workerId: string,
    campaignTaskId: string,
    proofData: Record<string, any>,
    note?: string,
  ) {
    const task = await this.prisma.campaignTask.findUnique({
      where: { id: campaignTaskId },
    });

    if (!task) {
      throw new NotFoundException('Campaign task not found');
    }

    if (task.workerId !== workerId) {
      throw new ForbiddenException('You are not assigned to this task');
    }

    if (task.status !== 'CLAIMED') {
      throw new BadRequestException('Task is not in CLAIMED status');
    }

    if (task.deadline && new Date() > task.deadline) {
      throw new BadRequestException('Task deadline has passed');
    }

    const proof = await this.prisma.$transaction(async (tx) => {
      await tx.campaignTask.update({
        where: { id: campaignTaskId },
        data: {
          status: 'SUBMITTED',
          submittedAt: new Date(),
        },
      });

      return tx.proof.create({
        data: {
          campaignTaskId,
          data: proofData,
          note,
        },
      });
    });

    try {
      await this.verificationService.startVerification(campaignTaskId, workerId, proofData);
    } catch (err: any) {
      this.logger.error(`Failed to start verification: ${err.message}`);
    }

    return proof;
  }

  async reviewProof(
    customerId: string,
    campaignTaskId: string,
    approved: boolean,
    reviewNote?: string,
  ) {
    const task = await this.prisma.campaignTask.findUnique({
      where: { id: campaignTaskId },
      include: { campaign: true, proofs: true },
    });

    if (!task) {
      throw new NotFoundException('Campaign task not found');
    }

    if (task.campaign.userId !== customerId) {
      throw new ForbiddenException('You are not the owner of this campaign');
    }

    if (task.status !== 'SUBMITTED') {
      throw new BadRequestException('Task is not in SUBMITTED status');
    }

    const latestProof = task.proofs[task.proofs.length - 1];

    return this.prisma.$transaction(async (tx) => {
      if (approved) {
        await tx.campaignTask.update({
          where: { id: campaignTaskId },
          data: {
            status: 'APPROVED',
            approvedAt: new Date(),
          },
        });

        if (latestProof) {
          await tx.proof.update({
            where: { id: latestProof.id },
            data: {
              reviewedAt: new Date(),
              reviewNote,
            },
          });
        }

        const rewardPerTask = Number(task.campaign.rewardPerTask);

        await this.walletService.releasePoints(
          task.campaign.userId,
          rewardPerTask,
          campaignTaskId,
          'CAMPAIGN_TASK',
        );

        await this.walletService.addEarnings(
          task.workerId!,
          rewardPerTask,
          campaignTaskId,
        );

        await tx.campaign.update({
          where: { id: task.campaignId },
          data: {
            workerCompleted: { increment: 1 },
            spentBudget: { increment: BigInt(rewardPerTask) },
          },
        });

        await tx.user.update({
          where: { id: task.workerId! },
          data: { totalCompleted: { increment: 1 } },
        });

        const updatedCampaign = await tx.campaign.findUnique({
          where: { id: task.campaignId },
        });

        if (
          updatedCampaign &&
          updatedCampaign.workerCompleted >= updatedCampaign.workerNeeded
        ) {
          await tx.campaign.update({
            where: { id: task.campaignId },
            data: {
              status: 'COMPLETED',
              completedAt: new Date(),
            },
          });

          await this.notificationsService.create(
            updatedCampaign.userId,
            'CAMPAIGN_FINISHED',
            'Campaign Completed',
            `Your campaign "${updatedCampaign.name}" has been completed.`,
            { campaignId: updatedCampaign.id },
          );
        }

        if (task.workerId) {
          await this.notificationsService.create(
            task.workerId,
            'TASK_APPROVED',
            'Task Approved',
            `Your task submission has been approved. You earned ${rewardPerTask} points.`,
            { campaignTaskId, campaignId: task.campaignId },
          );
        }
      } else {
        await tx.campaignTask.update({
          where: { id: campaignTaskId },
          data: {
            status: 'REJECTED',
            rejectedAt: new Date(),
            rejectReason: reviewNote,
          },
        });

        if (latestProof) {
          await tx.proof.update({
            where: { id: latestProof.id },
            data: {
              reviewedAt: new Date(),
              reviewNote,
            },
          });
        }

        const rewardPerTask = Number(task.campaign.rewardPerTask);
        await this.walletService.unlockPoints(
          task.campaign.userId,
          rewardPerTask,
          campaignTaskId,
          'CAMPAIGN_TASK',
        );

        await tx.campaign.update({
          where: { id: task.campaignId },
          data: {
            workerClaimed: { decrement: 1 },
          },
        });

        if (task.workerId) {
          await tx.user.update({
            where: { id: task.workerId },
            data: { totalRejected: { increment: 1 } },
          });

          await this.notificationsService.create(
            task.workerId,
            'TASK_REJECTED',
            'Task Rejected',
            `Your task submission was rejected.${reviewNote ? ` Reason: ${reviewNote}` : ''}`,
            { campaignTaskId, campaignId: task.campaignId },
          );
        }

        await tx.campaignTask.update({
          where: { id: campaignTaskId },
          data: {
            status: 'AVAILABLE',
            workerId: null,
            submittedAt: null,
            rejectedAt: null,
            rejectReason: null,
            deadline: null,
          },
        });

        await tx.claim.deleteMany({ where: { campaignTaskId } });
      }

      return this.prisma.campaignTask.findUnique({
        where: { id: campaignTaskId },
        include: { proofs: true, claim: true },
      });
    });
  }

  async getWorkerTasks(workerId: string, filter: TaskFilterDto) {
    const where: Prisma.CampaignTaskWhereInput = {
      workerId,
      status: { notIn: ['AVAILABLE'] },
    };

    if (filter.status) {
      where.status = filter.status as TaskStatus;
    }

    if (filter.platform) {
      where.campaign = { platform: filter.platform as any };
    }

    const [tasks, total] = await Promise.all([
      this.prisma.campaignTask.findMany({
        where,
        skip: filter.skip,
        take: filter.limit,
        orderBy: { createdAt: filter.sortOrder ?? 'desc' },
        include: {
          campaign: {
            select: {
              id: true,
              name: true,
              platform: true,
              rewardPerTask: true,
            },
          },
          proofs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      }),
      this.prisma.campaignTask.count({ where }),
    ]);

    return {
      data: tasks.map((t) => ({
        ...t,
        campaign: t.campaign
          ? { ...t.campaign, rewardPerTask: Number(t.campaign.rewardPerTask) }
          : null,
      })),
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async getTaskSubmissions(campaignId: string, filter: TaskFilterDto) {
    const where: Prisma.CampaignTaskWhereInput = {
      campaignId,
      status: { in: ['SUBMITTED'] },
    };

    if (filter.status) {
      where.status = filter.status as TaskStatus;
    }

    const [tasks, total] = await Promise.all([
      this.prisma.campaignTask.findMany({
        where,
        skip: filter.skip,
        take: filter.limit,
        orderBy: { submittedAt: filter.sortOrder ?? 'asc' },
        include: {
          worker: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              reputationScore: true,
              identityTier: true,
              totalCompleted: true,
            },
          },
          proofs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
          claim: true,
        },
      }),
      this.prisma.campaignTask.count({ where }),
    ]);

    return {
      data: tasks,
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async getAvailableTasks(workerId: string, filter: TaskFilterDto) {
    const worker = await this.prisma.user.findUnique({ where: { id: workerId } });
    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    const claimedTaskIds = (
      await this.prisma.campaignTask.findMany({
        where: {
          workerId,
          status: { in: ['CLAIMED', 'SUBMITTED'] },
        },
        select: { id: true },
      })
    ).map((t) => t.id);

    const trustedCustomerIds = (
      await this.prisma.trustedWorker.findMany({
        where: { workerId },
        select: { customerId: true },
      })
    ).map((t) => t.customerId);

    const where: Prisma.CampaignTaskWhereInput = {
      status: 'AVAILABLE',
      id: { notIn: claimedTaskIds },
      campaign: {
        status: 'PUBLISHED',
        OR: [
          { trustedOnly: false },
          {
            trustedOnly: true,
            userId: { in: trustedCustomerIds },
          },
        ],
      },
    };

    if (filter.platform) {
      where.campaign = {
        ...where.campaign as any,
        platform: filter.platform as any,
      };
    }

    const tierOrder = { SUS: 0, GOODMAN: 1, VERIFIED: 2 };
    const workerTierLevel = tierOrder[worker.identityTier] ?? 0;

    const campaigns = await this.prisma.campaign.findMany({
      where: where.campaign as Prisma.CampaignWhereInput,
      select: { id: true, minTier: true, minReputation: true, country: true, language: true },
    });

    const eligibleCampaignIds = campaigns
      .filter((c) => {
        const minTierLevel = tierOrder[c.minTier] ?? 0;
        if (workerTierLevel < minTierLevel) return false;
        if (worker.reputationScore < c.minReputation) return false;
        if (c.country && worker.country && worker.country !== c.country) return false;
        if (c.language && worker.language && worker.language !== c.language) return false;
        return true;
      })
      .map((c) => c.id);

    where.campaignId = { in: eligibleCampaignIds };

    const [tasks, total] = await Promise.all([
      this.prisma.campaignTask.findMany({
        where,
        skip: filter.skip,
        take: filter.limit,
        orderBy: { createdAt: filter.sortOrder ?? 'desc' },
        include: {
          campaign: {
            select: {
              id: true,
              name: true,
              platform: true,
              rewardPerTask: true,
              description: true,
              country: true,
              language: true,
            },
          },
        },
      }),
      this.prisma.campaignTask.count({ where }),
    ]);

    return {
      data: tasks.map((t) => ({
        ...t,
        campaign: t.campaign
          ? { ...t.campaign, rewardPerTask: Number(t.campaign.rewardPerTask) }
          : null,
      })),
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async checkTaskTimeouts() {
    const now = new Date();

    const timedOutTasks = await this.prisma.campaignTask.findMany({
      where: {
        status: 'CLAIMED',
        deadline: { lt: now },
      },
      include: { campaign: true },
    });

    for (const task of timedOutTasks) {
      await this.prisma.$transaction(async (tx) => {
        await tx.campaignTask.update({
          where: { id: task.id },
          data: {
            status: 'TIMEOUT',
          },
        });

        const rewardPerTask = Number(task.campaign.rewardPerTask);
        await this.walletService.unlockPoints(
          task.campaign.userId,
          rewardPerTask,
          task.id,
          'CAMPAIGN_TASK',
        );

        await tx.campaign.update({
          where: { id: task.campaignId },
          data: {
            workerClaimed: { decrement: 1 },
          },
        });

        if (task.workerId) {
          await tx.user.update({
            where: { id: task.workerId },
            data: { totalTimeout: { increment: 1 } },
          });

          await this.notificationsService.create(
            task.workerId,
            'TASK_REJECTED',
            'Task Timed Out',
            'Your claimed task has timed out and the points have been returned.',
            { campaignTaskId: task.id, campaignId: task.campaignId },
          );
        }

        await tx.claim.deleteMany({ where: { campaignTaskId: task.id } });
      });
    }

    return { processed: timedOutTasks.length };
  }

  async getCampaignTaskDetail(id: string) {
    const task = await this.prisma.campaignTask.findUnique({
      where: { id },
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
            platform: true,
            rewardPerTask: true,
            userId: true,
          },
        },
        proofs: {
          orderBy: { createdAt: 'desc' },
        },
        claim: true,
        worker: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            reputationScore: true,
            identityTier: true,
            totalCompleted: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Campaign task not found');
    }

    return {
      ...task,
      campaign: task.campaign
        ? { ...task.campaign, rewardPerTask: Number(task.campaign.rewardPerTask) }
        : null,
    };
  }
}
