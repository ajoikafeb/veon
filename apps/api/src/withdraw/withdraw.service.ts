import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RequestWithdrawDto, WithdrawFilterDto } from './dto/withdraw.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class WithdrawService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async requestWithdraw(userId: string, amount: number, walletAddress: string) {
    if (amount < 100) {
      throw new BadRequestException('Minimum withdrawal amount is 100 points');
    }

    const wallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    if (wallet.availablePoint < BigInt(amount)) {
      throw new BadRequestException('Insufficient available points');
    }

    const fee = Math.ceil(amount * 0.01);
    const netAmount = amount - fee;

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    let fastTrack = false;
    if (user && user.reputationScore >= 80) {
      fastTrack = true;
    }

    return this.prisma.$transaction(async (tx) => {
      const withdraw = await tx.withdraw.create({
        data: {
          userId,
          amount: BigInt(amount),
          fee: BigInt(fee),
          netAmount: BigInt(netAmount),
          walletAddress,
          status: 'PENDING',
        },
      });

      await tx.wallet.update({
        where: { userId },
        data: {
          availablePoint: { decrement: BigInt(amount) },
          pendingWithdraw: { increment: BigInt(amount) },
        },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'BURN',
          amount: -BigInt(amount),
          balance: wallet.availablePoint - BigInt(amount),
          referenceId: withdraw.id,
          referenceType: 'WITHDRAW',
          note: `Withdrawal request of ${amount} points (fee: ${fee}, net: ${netAmount})`,
        },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'FEE',
          amount: -BigInt(fee),
          balance: wallet.availablePoint - BigInt(amount) - BigInt(fee),
          referenceId: withdraw.id,
          referenceType: 'FEE',
          note: `Platform fee of ${fee} points charged on withdrawal`,
        },
      });

      await tx.treasury.upsert({
        where: { id: 'singleton' },
        create: {
          id: 'singleton',
          totalPointBurned: BigInt(amount),
          totalFees: BigInt(fee),
        },
        update: {
          totalPointBurned: { increment: BigInt(amount) },
          totalFees: { increment: BigInt(fee) },
        },
      });

      return {
        id: withdraw.id,
        amount: Number(withdraw.amount),
        fee: Number(withdraw.fee),
        netAmount: Number(withdraw.netAmount),
        walletAddress: withdraw.walletAddress,
        status: withdraw.status,
        createdAt: withdraw.createdAt,
      };
    });
  }

  async processWithdraw(id: string, status: 'COMPLETED' | 'FAILED', txHash?: string) {
    const withdraw = await this.prisma.withdraw.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!withdraw) {
      throw new NotFoundException('Withdrawal not found');
    }

    if (withdraw.status !== 'PENDING') {
      throw new BadRequestException('Withdrawal is not in PENDING status');
    }

    return this.prisma.$transaction(async (tx) => {
      if (status === 'COMPLETED') {
        await tx.withdraw.update({
          where: { id },
          data: {
            status: 'COMPLETED',
            txHash,
            processedAt: new Date(),
          },
        });

        await tx.wallet.update({
          where: { userId: withdraw.userId },
          data: {
            pendingWithdraw: { decrement: withdraw.amount },
          },
        });

        await this.notificationsService.create(
          withdraw.userId,
          'WITHDRAW_COMPLETED',
          'Withdrawal Completed',
          `Your withdrawal of ${Number(withdraw.amount)} points has been processed.`,
          { withdrawId: id, txHash },
        );
      } else {
        await tx.withdraw.update({
          where: { id },
          data: {
            status: 'FAILED',
            note: 'Failed to process withdrawal. Points refunded.',
            processedAt: new Date(),
          },
        });

        const wallet = await tx.wallet.findUnique({
          where: { userId: withdraw.userId },
        });

        await tx.wallet.update({
          where: { userId: withdraw.userId },
          data: {
            availablePoint: { increment: withdraw.amount },
            pendingWithdraw: { decrement: withdraw.amount },
          },
        });

        if (wallet) {
          await tx.walletTransaction.create({
            data: {
              walletId: wallet.id,
              type: 'UNLOCK',
              amount: withdraw.amount,
              balance: wallet.availablePoint + withdraw.amount,
              referenceId: id,
              referenceType: 'WITHDRAW',
              note: `Points refunded: withdrawal #${id} failed`,
            },
          });
        }

        await this.notificationsService.create(
          withdraw.userId,
          'WITHDRAW_FAILED',
          'Withdrawal Failed',
          `Your withdrawal of ${Number(withdraw.amount)} points has failed. Points have been refunded.`,
          { withdrawId: id },
        );
      }

      return tx.withdraw.findUnique({ where: { id } });
    });
  }

  async getMyWithdraws(userId: string, filter: WithdrawFilterDto) {
    const where: Prisma.WithdrawWhereInput = { userId };

    if (filter.status) {
      where.status = filter.status as any;
    }

    const [withdraws, total] = await Promise.all([
      this.prisma.withdraw.findMany({
        where,
        skip: filter.skip,
        take: filter.limit,
        orderBy: { createdAt: filter.sortOrder ?? 'desc' },
      }),
      this.prisma.withdraw.count({ where }),
    ]);

    return {
      data: withdraws.map((w) => ({
        id: w.id,
        amount: Number(w.amount),
        fee: Number(w.fee),
        netAmount: Number(w.netAmount),
        walletAddress: w.walletAddress,
        status: w.status,
        txHash: w.txHash,
        processedAt: w.processedAt,
        createdAt: w.createdAt,
      })),
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async getAllWithdraws(filter: WithdrawFilterDto) {
    const where: Prisma.WithdrawWhereInput = {};

    if (filter.status) {
      where.status = filter.status as any;
    }

    if (filter.userId) {
      where.userId = filter.userId;
    }

    const [withdraws, total] = await Promise.all([
      this.prisma.withdraw.findMany({
        where,
        skip: filter.skip,
        take: filter.limit,
        orderBy: { createdAt: filter.sortOrder ?? 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      }),
      this.prisma.withdraw.count({ where }),
    ]);

    return {
      data: withdraws.map((w) => ({
        id: w.id,
        amount: Number(w.amount),
        fee: Number(w.fee),
        netAmount: Number(w.netAmount),
        walletAddress: w.walletAddress,
        status: w.status,
        txHash: w.txHash,
        processedAt: w.processedAt,
        createdAt: w.createdAt,
        user: w.user,
      })),
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async getWithdrawStats() {
    const [
      totalPending,
      totalProcessed,
      totalFailed,
      totalCancelled,
      pendingSum,
      processedSum,
      feesSum,
    ] = await Promise.all([
      this.prisma.withdraw.count({ where: { status: 'PENDING' } }),
      this.prisma.withdraw.count({ where: { status: 'COMPLETED' } }),
      this.prisma.withdraw.count({ where: { status: 'FAILED' } }),
      this.prisma.withdraw.count({ where: { status: 'CANCELLED' } }),
      this.prisma.withdraw.aggregate({
        where: { status: { in: ['PENDING', 'PROCESSING'] } },
        _sum: { amount: true },
      }),
      this.prisma.withdraw.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { netAmount: true },
      }),
      this.prisma.withdraw.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { fee: true },
      }),
    ]);

    return {
      totalPending,
      totalProcessed,
      totalFailed,
      totalCancelled,
      pendingAmount: pendingSum._sum.amount ? Number(pendingSum._sum.amount) : 0,
      processedAmount: processedSum._sum.netAmount ? Number(processedSum._sum.netAmount) : 0,
      totalFees: feesSum._sum.fee ? Number(feesSum._sum.fee) : 0,
    };
  }
}
