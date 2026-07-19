import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class WalletReuseDetector implements IFraudDetector {
  readonly name = 'Wallet Reuse Detector';
  readonly signalType = FraudSignalType.WALLET_REUSE;
  readonly weight = 40;

  constructor(private readonly prisma: PrismaService) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const worker = await this.prisma.user.findUnique({
      where: { id: context.workerId },
      select: { walletAddress: true },
    });

    if (!worker?.walletAddress) return null;

    // Check if wallet is linked to another account
    const otherUsers = await this.prisma.user.findMany({
      where: {
        walletAddress: worker.walletAddress,
        id: { not: context.workerId },
      },
      select: { id: true },
    });

    if (otherUsers.length > 0) {
      return {
        signalType: this.signalType,
        severity: this.weight,
        description: `Wallet address shared with ${otherUsers.length} other account(s)`,
        source: this.name,
        metadata: { walletAddress: worker.walletAddress, otherUserIds: otherUsers.map(u => u.id) },
      };
    }
    return null;
  }
}
