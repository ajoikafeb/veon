import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class TrustedWorkersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async add(customerId: string, workerId: string, note?: string) {
    if (customerId === workerId) {
      throw new BadRequestException('Cannot add yourself as a trusted worker');
    }

    const worker = await this.prisma.user.findUnique({ where: { id: workerId } });
    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    if (worker.role !== 'WORKER') {
      throw new BadRequestException('User is not a worker');
    }

    const existing = await this.prisma.trustedWorker.findUnique({
      where: {
        customerId_workerId: { customerId, workerId },
      },
    });

    if (existing) {
      throw new ConflictException('Worker is already in your trusted list');
    }

    const trusted = await this.prisma.trustedWorker.create({
      data: {
        customerId,
        workerId,
        note,
      },
    });

    await this.notificationsService.create(
      workerId,
      'TRUSTED_WORKER_ADDED',
      'Trusted by a Customer',
      'A customer has added you to their trusted workers list.',
      { customerId },
    );

    return trusted;
  }

  async remove(customerId: string, workerId: string) {
    const existing = await this.prisma.trustedWorker.findUnique({
      where: {
        customerId_workerId: { customerId, workerId },
      },
    });

    if (!existing) {
      throw new NotFoundException('Worker is not in your trusted list');
    }

    await this.prisma.trustedWorker.delete({
      where: {
        customerId_workerId: { customerId, workerId },
      },
    });

    return { deleted: true };
  }

  async getMyTrustedWorkers(customerId: string) {
    const trusted = await this.prisma.trustedWorker.findMany({
      where: { customerId },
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
      orderBy: { createdAt: 'desc' },
    });

    return trusted.map((t) => ({
      id: t.id,
      note: t.note,
      createdAt: t.createdAt,
      worker: t.worker,
    }));
  }

  async isTrusted(customerId: string, workerId: string): Promise<boolean> {
    const existing = await this.prisma.trustedWorker.findUnique({
      where: {
        customerId_workerId: { customerId, workerId },
      },
    });

    return !!existing;
  }
}
