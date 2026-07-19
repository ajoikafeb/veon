import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class SocialAccountReuseDetector implements IFraudDetector {
  readonly name = 'Social Account Reuse Detector';
  readonly signalType = FraudSignalType.SOCIAL_ACCOUNT_REUSE;
  readonly weight = 40;

  constructor(private readonly prisma: PrismaService) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    const socialUsername = context.proofData.socialUsername || context.proofData.username;
    if (!socialUsername) return null;

    // Check if this social account is used by another worker
    const existingAccounts = await this.prisma.socialAccount.findMany({
      where: {
        username: socialUsername,
        platform: context.platform,
        userId: { not: context.workerId },
      },
    });

    if (existingAccounts.length > 0) {
      return {
        signalType: this.signalType,
        severity: this.weight,
        description: `Social account "${socialUsername}" is linked to ${existingAccounts.length} other worker(s)`,
        source: this.name,
        metadata: { username: socialUsername, otherUserIds: existingAccounts.map(a => a.userId) },
      };
    }
    return null;
  }
}
