import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class TreasuryService {
  constructor(private readonly prisma: PrismaService) {}

  async getTreasury() {
    const treasury = await this.prisma.treasury.findUnique({
      where: { id: 'singleton' },
    });

    if (!treasury) {
      return this.prisma.treasury.create({
        data: {
          id: 'singleton',
          totalPointMinted: BigInt(0),
          totalPointBurned: BigInt(0),
          totalFees: BigInt(0),
          totalDeposited: BigInt(0),
          totalCampaigns: 0,
          totalWorkers: 0,
          totalCustomers: 0,
        },
      });
    }

    return {
      id: treasury.id,
      totalPointMinted: Number(treasury.totalPointMinted),
      totalPointBurned: Number(treasury.totalPointBurned),
      totalFees: Number(treasury.totalFees),
      totalDeposited: Number(treasury.totalDeposited),
      totalCampaigns: treasury.totalCampaigns,
      totalWorkers: treasury.totalWorkers,
      totalCustomers: treasury.totalCustomers,
      createdAt: treasury.createdAt,
      updatedAt: treasury.updatedAt,
    };
  }

  async updateTreasury(data: Prisma.TreasuryUpdateInput) {
    return this.prisma.treasury.upsert({
      where: { id: 'singleton' },
      create: {
        id: 'singleton',
        ...data,
      },
      update: data,
    });
  }

  async incrementFees(amount: number) {
    const bigAmount = BigInt(amount);
    return this.prisma.treasury.update({
      where: { id: 'singleton' },
      data: {
        totalFees: { increment: bigAmount },
      },
    });
  }

  async incrementCampaigns() {
    return this.prisma.treasury.update({
      where: { id: 'singleton' },
      data: {
        totalCampaigns: { increment: 1 },
      },
    });
  }

  async incrementWorkers() {
    return this.prisma.treasury.update({
      where: { id: 'singleton' },
      data: {
        totalWorkers: { increment: 1 },
      },
    });
  }

  async incrementCustomers() {
    return this.prisma.treasury.update({
      where: { id: 'singleton' },
      data: {
        totalCustomers: { increment: 1 },
      },
    });
  }

  async addMinted(amount: number) {
    const bigAmount = BigInt(amount);
    return this.prisma.treasury.update({
      where: { id: 'singleton' },
      data: {
        totalPointMinted: { increment: bigAmount },
      },
    });
  }

  async addBurned(amount: number) {
    const bigAmount = BigInt(amount);
    return this.prisma.treasury.update({
      where: { id: 'singleton' },
      data: {
        totalPointBurned: { increment: bigAmount },
      },
    });
  }
}
