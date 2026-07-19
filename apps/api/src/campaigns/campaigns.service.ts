import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { TreasuryService } from '../treasury/treasury.service';
import { CampaignStatus } from '@prisma/client';
import {
  CreateCampaignDto,
  UpdateCampaignDto,
  CampaignFilterDto,
} from './dto/campaigns.dto';

import { validateCampaignActions, calculateCampaignCost } from '../actions/action-library';

const CAMPAIGN_FEE_BASIS_POINTS = 1000;
const FEE_DIVISOR = 10000;

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
    private readonly treasuryService: TreasuryService,
  ) {}

  async create(userId: string, dto: CreateCampaignDto) {
    // Validate actions if provided (action-based flow)
    if (dto.actions && dto.actions.length > 0) {
      const errors = validateCampaignActions(dto.platform, dto.actions);
      if (errors.length > 0) {
        throw new BadRequestException(`Action validation failed: ${errors.join('; ')}`);
      }
    }

    // Template is optional now (action-based or template-based)
    if (dto.templateId) {
      const template = await this.prisma.template.findUnique({
        where: { id: dto.templateId },
      });
      if (!template) {
        throw new NotFoundException(`Template with ID "${dto.templateId}" not found`);
      }
    }

    const totalBudget = BigInt(dto.rewardPerTask) * BigInt(dto.workerNeeded);
    const campaignFee = (totalBudget * BigInt(CAMPAIGN_FEE_BASIS_POINTS)) / BigInt(FEE_DIVISOR);
    const totalCost = totalBudget + campaignFee;

    await this.walletService.lockPoints(userId, Number(totalCost), 'campaign-escrow', 'CAMPAIGN');

    const campaign = await this.prisma.campaign.create({
      data: {
        userId,
        templateId: dto.templateId || null,
        categoryId: dto.categoryId || null,
        name: dto.name,
        description: dto.description,
        platform: dto.platform,
        actions: (dto.actions || []) as any,
        workerRequirements: (dto.minTier || dto.minReputation || dto.country || dto.language || dto.trustedOnly || dto.workerGroupId
          ? {
              minTier: dto.minTier,
              minReputation: dto.minReputation,
              country: dto.country,
              language: dto.language,
              trustedOnly: dto.trustedOnly,
              workerGroupId: dto.workerGroupId,
            }
          : null) as any,
        visibility: dto.visibility || 'PUBLIC',
        rewardPerTask: BigInt(dto.rewardPerTask),
        totalBudget,
        spentBudget: BigInt(0),
        workerNeeded: dto.workerNeeded,
        campaignFee,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        minTier: dto.minTier || 'SUS',
        minReputation: dto.minReputation || 0,
        country: dto.country || null,
        language: dto.language || null,
        trustedOnly: dto.trustedOnly || false,
        workerGroupId: dto.workerGroupId || null,
        claimTimeoutHours: dto.claimTimeoutHours || 24,
        dailyWorkerLimit: dto.dailyWorkerLimit || null,
        autoClose: dto.autoClose ?? true,
        enableAppeal: dto.enableAppeal ?? false,
      },
    });

    const taskEntries = Array.from({ length: dto.workerNeeded }, () => ({
      campaignId: campaign.id,
    }));

    await this.prisma.campaignTask.createMany({ data: taskEntries });

    await this.treasuryService.incrementCampaigns();
    await this.treasuryService.incrementFees(Number(campaignFee));

    return this.findById(campaign.id);
  }

  async findAll(filter: CampaignFilterDto) {
    const where: any = {
      status: { not: CampaignStatus.DRAFT },
    };

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.platform) {
      where.platform = filter.platform;
    }

    if (filter.categoryId) {
      where.categoryId = filter.categoryId;
    }

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { description: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const [campaigns, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        include: {
          template: { select: { id: true, name: true, platform: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { tasks: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: filter.skip,
        take: filter.limit,
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return {
      data: campaigns,
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async findById(id: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        template: true,
        category: true,
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });

    if (!campaign) {
      throw new NotFoundException(`Campaign with ID "${id}" not found`);
    }

    return campaign;
  }

  async update(id: string, userId: string, dto: UpdateCampaignDto) {
    const campaign = await this.findById(id);

    if (campaign.userId !== userId) {
      throw new ForbiddenException('You can only update your own campaigns');
    }

    if (campaign.status !== CampaignStatus.DRAFT) {
      throw new BadRequestException('Only draft campaigns can be updated');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        categoryId: dto.categoryId,
        actions: dto.actions as any,
        rewardPerTask: dto.rewardPerTask ? BigInt(dto.rewardPerTask) : undefined,
        workerNeeded: dto.workerNeeded ?? undefined,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        minTier: dto.minTier,
        minReputation: dto.minReputation,
        country: dto.country,
        language: dto.language,
        trustedOnly: dto.trustedOnly,
        workerGroupId: dto.workerGroupId,
        visibility: dto.visibility,
        claimTimeoutHours: dto.claimTimeoutHours,
        dailyWorkerLimit: dto.dailyWorkerLimit,
        autoClose: dto.autoClose,
        enableAppeal: dto.enableAppeal,
      },
    });
  }

  async publish(id: string, userId: string) {
    const campaign = await this.findById(id);

    if (campaign.userId !== userId) {
      throw new ForbiddenException('You can only publish your own campaigns');
    }

    if (campaign.status !== CampaignStatus.DRAFT) {
      throw new BadRequestException('Only draft campaigns can be published');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: {
        status: CampaignStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
  }

  async pause(id: string, userId: string) {
    const campaign = await this.findById(id);

    if (campaign.userId !== userId) {
      throw new ForbiddenException('You can only pause your own campaigns');
    }

    if (campaign.status !== CampaignStatus.PUBLISHED) {
      throw new BadRequestException('Only published campaigns can be paused');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.PAUSED },
    });
  }

  async complete(id: string) {
    const campaign = await this.findById(id);

    if (campaign.status !== CampaignStatus.PUBLISHED && campaign.status !== CampaignStatus.PAUSED) {
      throw new BadRequestException('Campaign is not in a completable state');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: {
        status: CampaignStatus.COMPLETED,
        completedAt: new Date(),
      },
    });
  }

  async cancel(id: string, userId: string) {
    const campaign = await this.findById(id);

    if (campaign.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own campaigns');
    }

    if (campaign.status === CampaignStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel a completed campaign');
    }

    if (campaign.status === CampaignStatus.CANCELLED) {
      throw new BadRequestException('Campaign is already cancelled');
    }

    const unlockedBudget = Number(campaign.totalBudget) - Number(campaign.spentBudget);
    if (unlockedBudget > 0) {
      await this.walletService.unlockPoints(userId, unlockedBudget, id, 'CAMPAIGN');
    }

    return this.prisma.campaign.update({
      where: { id },
      data: { status: CampaignStatus.CANCELLED },
    });
  }

  async getCampaignStats(id: string) {
    const campaign = await this.findById(id);

    const taskCounts = await this.prisma.campaignTask.groupBy({
      by: ['status'],
      where: { campaignId: id },
      _count: { status: true },
    });

    const stats = {
      AVAILABLE: 0,
      CLAIMED: 0,
      SUBMITTED: 0,
      APPROVED: 0,
      REJECTED: 0,
      TIMEOUT: 0,
      CANCELLED: 0,
    };

    for (const group of taskCounts) {
      stats[group.status] = group._count.status;
    }

    return {
      campaignId: campaign.id,
      totalTasks: campaign.workerNeeded,
      stats,
    };
  }

  async getMyCampaigns(userId: string, filter: CampaignFilterDto) {
    const where: any = { userId };

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.platform) {
      where.platform = filter.platform;
    }

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { description: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const [campaigns, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        include: {
          template: { select: { id: true, name: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { tasks: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: filter.skip,
        take: filter.limit,
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return {
      data: campaigns,
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async getAvailableCampaigns(workerId: string, filter: CampaignFilterDto) {
    const worker = await this.prisma.user.findUnique({
      where: { id: workerId },
      select: {
        identityTier: true,
        reputationScore: true,
        country: true,
        language: true,
      },
    });

    const availableTasksSubQuery = this.prisma.campaignTask.groupBy({
      by: ['campaignId'],
      where: { status: 'AVAILABLE' },
      _count: { campaignId: true },
    });

    const availableCounts = await availableTasksSubQuery;
    const availableMap = new Map(
      availableCounts.map((row) => [row.campaignId, row._count.campaignId]),
    );

    const where: any = {
      status: CampaignStatus.PUBLISHED,
      tasks: {
        some: {
          status: 'AVAILABLE',
        },
      },
    };

    if (filter.platform) {
      where.platform = filter.platform;
    }

    if (filter.categoryId) {
      where.categoryId = filter.categoryId;
    }

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { description: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const campaigns = await this.prisma.campaign.findMany({
      where,
      include: {
        template: { select: { id: true, name: true, platform: true } },
        category: { select: { id: true, name: true, slug: true } },
        _count: {
          select: {
            tasks: { where: { status: 'AVAILABLE' } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const filtered = campaigns.filter((c) => {
      const availableSlots = availableMap.get(c.id) || 0;
      return availableSlots > 0;
    });

    const total = filtered.length;
    const paginated = filtered.slice(filter.skip, filter.skip + filter.limit);

    return {
      data: paginated,
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }
}
