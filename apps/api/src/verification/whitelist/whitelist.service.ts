import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { WhitelistReason } from '@prisma/client';

@Injectable()
export class WhitelistService {
  private readonly logger = new Logger(WhitelistService.name);

  constructor(private readonly prisma: PrismaService) {}

  async isWhitelisted(targetType: string, targetValue: string): Promise<boolean> {
    const item = await this.prisma.whitelistedItem.findUnique({
      where: {
        targetType_targetValue: { targetType, targetValue },
      },
    });

    if (!item) return false;

    if (item.expiresAt && item.expiresAt < new Date()) {
      return false;
    }

    return true;
  }

  async add(
    targetType: string,
    targetValue: string,
    reason: WhitelistReason,
    createdById: string,
    description?: string,
    expiresAt?: Date,
  ) {
    this.logger.log(`Whitelist added: ${targetType}=${targetValue} (${reason})`);
    
    return this.prisma.whitelistedItem.upsert({
      where: {
        targetType_targetValue: { targetType, targetValue },
      },
      update: {
        reason,
        description,
        expiresAt,
        createdById,
      },
      create: {
        targetType,
        targetValue,
        reason,
        description,
        expiresAt,
        createdById,
      },
    });
  }

  async remove(targetType: string, targetValue: string) {
    this.logger.warn(`Whitelist removed: ${targetType}=${targetValue}`);
    
    return this.prisma.whitelistedItem.delete({
      where: {
        targetType_targetValue: { targetType, targetValue },
      },
    });
  }

  async findAll(options?: { page?: number; limit?: number; targetType?: string }) {
    const { page = 1, limit = 20, targetType } = options || {};
    const skip = (page - 1) * limit;

    const where: any = {};
    if (targetType) where.targetType = targetType;

    const [items, total] = await Promise.all([
      this.prisma.whitelistedItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.whitelistedItem.count({ where }),
    ]);

    return { items, total, page, limit };
  }
}
