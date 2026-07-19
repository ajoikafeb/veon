import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { BlacklistReason } from '@prisma/client';

@Injectable()
export class BlacklistService {
  private readonly logger = new Logger(BlacklistService.name);

  constructor(private readonly prisma: PrismaService) {}

  async isBlacklisted(targetType: string, targetValue: string): Promise<boolean> {
    const item = await this.prisma.blacklistedItem.findUnique({
      where: {
        targetType_targetValue: { targetType, targetValue },
      },
    });

    if (!item) return false;

    // Check expiration
    if (item.expiresAt && item.expiresAt < new Date()) {
      return false;
    }

    return true;
  }

  async add(
    targetType: string,
    targetValue: string,
    reason: BlacklistReason,
    createdById: string,
    description?: string,
    expiresAt?: Date,
  ) {
    this.logger.warn(`Blacklist added: ${targetType}=${targetValue} (${reason})`);
    
    return this.prisma.blacklistedItem.upsert({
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
    this.logger.warn(`Blacklist removed: ${targetType}=${targetValue}`);
    
    return this.prisma.blacklistedItem.delete({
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
      this.prisma.blacklistedItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.blacklistedItem.count({ where }),
    ]);

    return { items, total, page, limit };
  }
}
