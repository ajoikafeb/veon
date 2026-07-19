import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkerGroupsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(customerId: string, name: string) {
    const existing = await this.prisma.workerGroup.findUnique({
      where: {
        customerId_name: { customerId, name },
      },
    });

    if (existing) {
      throw new ConflictException('A group with this name already exists');
    }

    return this.prisma.workerGroup.create({
      data: {
        customerId,
        name,
      },
    });
  }

  async delete(id: string, customerId: string) {
    const group = await this.prisma.workerGroup.findUnique({ where: { id } });

    if (!group) {
      throw new NotFoundException('Worker group not found');
    }

    if (group.customerId !== customerId) {
      throw new ForbiddenException('You do not own this group');
    }

    const campaignCount = await this.prisma.campaign.count({
      where: { workerGroupId: id },
    });

    if (campaignCount > 0) {
      throw new BadRequestException(
        'Cannot delete group that is assigned to campaigns. Remove the group assignment first.',
      );
    }

    await this.prisma.workerGroupMember.deleteMany({
      where: { workerGroupId: id },
    });

    await this.prisma.workerGroup.delete({ where: { id } });

    return { deleted: true };
  }

  async addMember(groupId: string, workerId: string) {
    const group = await this.prisma.workerGroup.findUnique({ where: { id: groupId } });

    if (!group) {
      throw new NotFoundException('Worker group not found');
    }

    const worker = await this.prisma.user.findUnique({ where: { id: workerId } });
    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    if (worker.role !== 'WORKER') {
      throw new BadRequestException('User is not a worker');
    }

    const existing = await this.prisma.workerGroupMember.findUnique({
      where: {
        workerGroupId_workerId: { workerGroupId: groupId, workerId },
      },
    });

    if (existing) {
      throw new ConflictException('Worker is already in this group');
    }

    return this.prisma.workerGroupMember.create({
      data: {
        workerGroupId: groupId,
        workerId,
      },
    });
  }

  async removeMember(groupId: string, workerId: string) {
    const group = await this.prisma.workerGroup.findUnique({ where: { id: groupId } });

    if (!group) {
      throw new NotFoundException('Worker group not found');
    }

    const member = await this.prisma.workerGroupMember.findUnique({
      where: {
        workerGroupId_workerId: { workerGroupId: groupId, workerId },
      },
    });

    if (!member) {
      throw new NotFoundException('Worker is not a member of this group');
    }

    await this.prisma.workerGroupMember.delete({
      where: {
        workerGroupId_workerId: { workerGroupId: groupId, workerId },
      },
    });

    return { deleted: true };
  }

  async getMyGroups(customerId: string) {
    const groups = await this.prisma.workerGroup.findMany({
      where: { customerId },
      include: {
        _count: {
          select: { members: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return groups.map((g) => ({
      id: g.id,
      name: g.name,
      memberCount: g._count.members,
      createdAt: g.createdAt,
      updatedAt: g.updatedAt,
    }));
  }

  async getGroupMembers(groupId: string) {
    const group = await this.prisma.workerGroup.findUnique({ where: { id: groupId } });

    if (!group) {
      throw new NotFoundException('Worker group not found');
    }

    const members = await this.prisma.workerGroupMember.findMany({
      where: { workerGroupId: groupId },
      include: {
        worker: {
          select: {
            id: true,
            name: true,
            avatar: true,
            reputationScore: true,
            identityTier: true,
            totalCompleted: true,
            country: true,
            language: true,
            isActive: true,
          },
        },
      },
      orderBy: { addedAt: 'desc' },
    });

    return members.map((m) => ({
      addedAt: m.addedAt,
      worker: m.worker,
    }));
  }
}
