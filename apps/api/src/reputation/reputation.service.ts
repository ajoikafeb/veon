import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReputationService {
  constructor(private readonly prisma: PrismaService) {}

  async calculateReputation(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;

    const totalTasks = user.totalCompleted + user.totalRejected + user.totalTimeout;

    const completionRate = totalTasks > 0 ? (user.totalCompleted / totalTasks) * 100 : 0;
    const rejectRate = totalTasks > 0 ? (user.totalRejected / totalTasks) * 100 : 0;
    const timeoutRate = totalTasks > 0 ? (user.totalTimeout / totalTasks) * 100 : 0;

    const approvedTasks = await this.prisma.campaignTask.findMany({
      where: { workerId: userId, status: 'APPROVED' },
      select: { approvedAt: true, claimedAt: true },
    });

    let avgResponseTime = 0;
    if (approvedTasks.length > 0) {
      const responseTimes = approvedTasks
        .filter((t) => t.approvedAt && t.claimedAt)
        .map((t) => t.approvedAt!.getTime() - t.claimedAt!.getTime());
      if (responseTimes.length > 0) {
        avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      }
    }

    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const recentActivity = await this.prisma.campaignTask.count({
      where: {
        workerId: userId,
        createdAt: { gte: last30Days },
      },
    });

    const uniqueCampaigns = await this.prisma.campaignTask.findMany({
      where: { workerId: userId, status: 'APPROVED' },
      select: { campaignId: true },
      distinct: ['campaignId'],
    });

    const trustScore = Math.min(100,
      (completionRate * 0.4) +
      (Math.max(0, 100 - rejectRate) * 0.2) +
      (Math.max(0, 100 - timeoutRate) * 0.1) +
      (Math.min(recentActivity, 30) * 1.0) +
      (Math.min(uniqueCampaigns.length, 20) * 1.5)
    );

    return {
      userId,
      reputationScore: user.reputationScore,
      totalCompleted: user.totalCompleted,
      totalRejected: user.totalRejected,
      totalTimeout: user.totalTimeout,
      completionRate: Math.round(completionRate * 100) / 100,
      rejectRate: Math.round(rejectRate * 100) / 100,
      timeoutRate: Math.round(timeoutRate * 100) / 100,
      avgResponseTimeHours: Math.round(avgResponseTime / (1000 * 60 * 60) * 100) / 100,
      recentActivity,
      uniqueCampaignsCompleted: uniqueCampaigns.length,
      trustScore: Math.round(trustScore * 100) / 100,
    };
  }

  async getLeaderboard(limit: number = 20) {
    const workers = await this.prisma.user.findMany({
      where: {
        role: 'WORKER',
        isActive: true,
        isBanned: false,
        totalCompleted: { gt: 0 },
      },
      orderBy: { reputationScore: 'desc' },
      take: limit,
      select: {
        id: true,
        name: true,
        avatar: true,
        reputationScore: true,
        totalCompleted: true,
        totalRejected: true,
        totalTimeout: true,
        identityTier: true,
        country: true,
      },
    });

    return workers.map((w, index) => ({
      rank: index + 1,
      ...w,
    }));
  }

  async getWorkerStats(workerId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: workerId } });
    if (!user) return null;

    const totalTasks = user.totalCompleted + user.totalRejected + user.totalTimeout;

    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const [recentWeekTasks, recentMonthTasks, uniqueCampaigns, activeClaims] =
      await Promise.all([
        this.prisma.campaignTask.count({
          where: {
            workerId,
            status: 'APPROVED',
            approvedAt: { gte: last7Days },
          },
        }),
        this.prisma.campaignTask.count({
          where: {
            workerId,
            status: 'APPROVED',
            approvedAt: { gte: last30Days },
          },
        }),
        this.prisma.campaignTask.findMany({
          where: { workerId, status: 'APPROVED' },
          select: { campaignId: true },
          distinct: ['campaignId'],
        }),
        this.prisma.campaignTask.count({
          where: {
            workerId,
            status: { in: ['CLAIMED', 'SUBMITTED'] },
          },
        }),
      ]);

    const lastApproved = await this.prisma.campaignTask.findFirst({
      where: { workerId, status: 'APPROVED' },
      orderBy: { approvedAt: 'desc' },
      select: { approvedAt: true },
    });

    const completionRate = totalTasks > 0 ? (user.totalCompleted / totalTasks) * 100 : 0;
    const rejectRate = totalTasks > 0 ? (user.totalRejected / totalTasks) * 100 : 0;

    const tierProgress = {
      SUS: { min: 0, max: 50 },
      GOODMAN: { min: 50, max: 80 },
      VERIFIED: { min: 80, max: 100 },
    };

    const currentTierProgress = tierProgress[user.identityTier] || tierProgress.SUS;

    return {
      userId: workerId,
      name: user.name,
      avatar: user.avatar,
      reputationScore: user.reputationScore,
      identityTier: user.identityTier,
      totalCompleted: user.totalCompleted,
      totalRejected: user.totalRejected,
      totalTimeout: user.totalTimeout,
      completionRate: Math.round(completionRate * 100) / 100,
      rejectRate: Math.round(rejectRate * 100) / 100,
      recentWeekCompleted: recentWeekTasks,
      recentMonthCompleted: recentMonthTasks,
      uniqueCampaignsCompleted: uniqueCampaigns.length,
      activeClaims,
      lastApprovedAt: lastApproved?.approvedAt ?? null,
      tierProgress: {
        current: user.identityTier,
        score: user.reputationScore,
        nextThreshold: currentTierProgress.max,
        progress: Math.min(100, ((user.reputationScore - currentTierProgress.min) /
          (currentTierProgress.max - currentTierProgress.min)) * 100),
      },
      country: user.country,
      language: user.language,
      lastActiveAt: user.lastActiveAt,
    };
  }
}
