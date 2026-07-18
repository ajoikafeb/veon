import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionFilterDto, WalletResponseDto } from './dto/wallet.dto';
import { Prisma, TransactionType } from '@prisma/client';

const POINT_CONVERSION_RATE = 100;

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async getWallet(userId: string): Promise<WalletResponseDto> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    return {
      availablePoint: Number(wallet.availablePoint),
      lockedPoint: Number(wallet.lockedPoint),
      pendingWithdraw: Number(wallet.pendingWithdraw),
      lifetimeEarned: Number(wallet.lifetimeEarned),
    };
  }

  async getTransactions(userId: string, filter: TransactionFilterDto) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const where: Prisma.WalletTransactionWhereInput = {
      walletId: wallet.id,
    };

    if (filter.type) {
      where.type = filter.type as TransactionType;
    }

    if (filter.startDate || filter.endDate) {
      where.createdAt = {};
      if (filter.startDate) {
        where.createdAt.gte = new Date(filter.startDate);
      }
      if (filter.endDate) {
        where.createdAt.lte = new Date(filter.endDate);
      }
    }

    const [transactions, total] = await Promise.all([
      this.prisma.walletTransaction.findMany({
        where,
        skip: filter.skip,
        take: filter.limit,
        orderBy: { createdAt: filter.sortOrder ?? 'desc' },
      }),
      this.prisma.walletTransaction.count({ where }),
    ]);

    return {
      data: transactions.map((tx) => ({
        id: tx.id,
        type: tx.type,
        amount: Number(tx.amount),
        balance: Number(tx.balance),
        referenceId: tx.referenceId,
        referenceType: tx.referenceType,
        note: tx.note,
        createdAt: tx.createdAt,
      })),
      meta: {
        total,
        page: filter.page,
        limit: filter.limit,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }

  async deposit(userId: string, amountUsdc: number) {
    if (amountUsdc < 1) {
      throw new BadRequestException('Minimum deposit is 1 USDC');
    }

    const pointsToMint = amountUsdc * POINT_CONVERSION_RATE;
    const bigPoints = BigInt(pointsToMint);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      const newAvailable = wallet.availablePoint + bigPoints;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availablePoint: newAvailable,
          lifetimeEarned: wallet.lifetimeEarned + bigPoints,
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'DEPOSIT',
          amount: bigPoints,
          balance: newAvailable,
          referenceType: 'DEPOSIT',
          note: `Deposited ${amountUsdc} USDC → ${pointsToMint} Points`,
        },
      });

      await tx.treasury.upsert({
        where: { id: 'singleton' },
        create: {
          id: 'singleton',
          totalPointMinted: bigPoints,
          totalDeposited: BigInt(amountUsdc),
        },
        update: {
          totalPointMinted: { increment: bigPoints },
          totalDeposited: { increment: BigInt(amountUsdc) },
        },
      });

      return {
        transaction: {
          id: transaction.id,
          type: transaction.type,
          amount: Number(transaction.amount),
          balance: Number(transaction.balance),
          createdAt: transaction.createdAt,
        },
        wallet: {
          availablePoint: Number(newAvailable),
        },
      };
    });
  }

  async lockPoints(
    userId: string,
    amount: number,
    referenceId: string,
    referenceType: string,
  ) {
    const bigAmount = BigInt(amount);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      if (wallet.availablePoint < bigAmount) {
        throw new BadRequestException('Insufficient available points');
      }

      const newAvailable = wallet.availablePoint - bigAmount;
      const newLocked = wallet.lockedPoint + bigAmount;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availablePoint: newAvailable,
          lockedPoint: newLocked,
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'LOCK',
          amount: -bigAmount,
          balance: newAvailable,
          referenceId,
          referenceType,
          note: `Locked ${amount} Points for ${referenceType}#${referenceId}`,
        },
      });

      return {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        balance: Number(transaction.balance),
        createdAt: transaction.createdAt,
      };
    });
  }

  async unlockPoints(
    userId: string,
    amount: number,
    referenceId: string,
    referenceType: string,
  ) {
    const bigAmount = BigInt(amount);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      if (wallet.lockedPoint < bigAmount) {
        throw new BadRequestException('Insufficient locked points');
      }

      const newLocked = wallet.lockedPoint - bigAmount;
      const newAvailable = wallet.availablePoint + bigAmount;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availablePoint: newAvailable,
          lockedPoint: newLocked,
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'UNLOCK',
          amount: bigAmount,
          balance: newAvailable,
          referenceId,
          referenceType,
          note: `Unlocked ${amount} Points from ${referenceType}#${referenceId}`,
        },
      });

      return {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        balance: Number(transaction.balance),
        createdAt: transaction.createdAt,
      };
    });
  }

  async releasePoints(
    userId: string,
    amount: number,
    referenceId: string,
    referenceType: string,
  ) {
    const bigAmount = BigInt(amount);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      if (wallet.lockedPoint < bigAmount) {
        throw new BadRequestException('Insufficient locked points for release');
      }

      const newLocked = wallet.lockedPoint - bigAmount;
      const newAvailable = wallet.availablePoint + bigAmount;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availablePoint: newAvailable,
          lockedPoint: newLocked,
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'RELEASE',
          amount: bigAmount,
          balance: newAvailable,
          referenceId,
          referenceType,
          note: `Released ${amount} Points from ${referenceType}#${referenceId} escrow`,
        },
      });

      return {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        balance: Number(transaction.balance),
        createdAt: transaction.createdAt,
      };
    });
  }

  async burnPoints(
    userId: string,
    amount: number,
    referenceId: string,
    referenceType: string,
  ) {
    const bigAmount = BigInt(amount);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      if (wallet.availablePoint < bigAmount) {
        throw new BadRequestException('Insufficient available points to burn');
      }

      const newAvailable = wallet.availablePoint - bigAmount;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availablePoint: newAvailable,
          lifetimeSpent: wallet.lifetimeSpent + bigAmount,
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'BURN',
          amount: -bigAmount,
          balance: newAvailable,
          referenceId,
          referenceType,
          note: `Burned ${amount} Points for ${referenceType}#${referenceId}`,
        },
      });

      await tx.treasury.update({
        where: { id: 'singleton' },
        data: {
          totalPointBurned: { increment: bigAmount },
        },
      });

      return {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        balance: Number(transaction.balance),
        createdAt: transaction.createdAt,
      };
    });
  }

  async addEarnings(userId: string, amount: number, referenceId: string) {
    const bigAmount = BigInt(amount);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      const newAvailable = wallet.availablePoint + bigAmount;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availablePoint: newAvailable,
          lifetimeEarned: wallet.lifetimeEarned + bigAmount,
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'EARN',
          amount: bigAmount,
          balance: newAvailable,
          referenceId,
          referenceType: 'TASK',
          note: `Earned ${amount} Points for task#${referenceId}`,
        },
      });

      return {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        balance: Number(transaction.balance),
        createdAt: transaction.createdAt,
      };
    });
  }

  async chargeFee(userId: string, amount: number, referenceId: string) {
    const bigAmount = BigInt(amount);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      if (wallet.availablePoint < bigAmount) {
        throw new BadRequestException('Insufficient available points for fee');
      }

      const newAvailable = wallet.availablePoint - bigAmount;

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availablePoint: newAvailable,
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'FEE',
          amount: -bigAmount,
          balance: newAvailable,
          referenceId,
          referenceType: 'FEE',
          note: `Platform fee of ${amount} Points charged`,
        },
      });

      await tx.treasury.update({
        where: { id: 'singleton' },
        data: {
          totalFees: { increment: bigAmount },
        },
      });

      return {
        id: transaction.id,
        type: transaction.type,
        amount: Number(transaction.amount),
        balance: Number(transaction.balance),
        createdAt: transaction.createdAt,
      };
    });
  }
}
