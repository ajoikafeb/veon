import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { VERIFICATION_CONFIG } from '../config/verification.config';

@Injectable()
export class TrustScoreService {
  private readonly logger = new Logger(TrustScoreService.name);
  private readonly config = VERIFICATION_CONFIG.TRUST;

  constructor(private readonly prisma: PrismaService) {}

  async getOrCreate(userId: string) {
    const existing = await this.prisma.trustScore.findUnique({
      where: { userId },
    });

    if (existing) return existing;

    return this.prisma.trustScore.create({
      data: {
        userId,
        score: this.config.INITIAL_SCORE,
      },
    });
  }

  async increaseScore(userId: string, amount: number) {
    const trust = await this.getOrCreate(userId);
    const newScore = Math.min(100, trust.score + amount);

    return this.prisma.trustScore.update({
      where: { userId },
      data: {
        score: newScore,
        lastGoodBehavior: new Date(),
      },
    });
  }

  async decreaseScore(userId: string, amount: number) {
    const trust = await this.getOrCreate(userId);
    const newScore = Math.max(0, trust.score - amount);

    return this.prisma.trustScore.update({
      where: { userId },
      data: {
        score: newScore,
        lastFraudDetected: new Date(),
      },
    });
  }

  async onVerificationApproved(userId: string) {
    await this.increaseScore(userId, this.config.APPROVAL_GAIN);
    await this.prisma.trustScore.update({
      where: { userId },
      data: { totalVerifications: { increment: 1 } },
    });
  }

  async onVerificationRejected(userId: string) {
    await this.decreaseScore(userId, this.config.REJECTION_LOSS);
    await this.prisma.trustScore.update({
      where: { userId },
      data: {
        totalRejections: { increment: 1 },
        totalVerifications: { increment: 1 },
      },
    });
  }

  async onFraudDetected(userId: string) {
    await this.decreaseScore(userId, this.config.FRAUD_LOSS);
    await this.prisma.trustScore.update({
      where: { userId },
      data: { totalFraudFlags: { increment: 1 } },
    });
  }

  async isTrusted(userId: string): Promise<boolean> {
    const trust = await this.getOrCreate(userId);
    return trust.score >= this.config.TRUSTED_THRESHOLD;
  }

  async getScore(userId: string): Promise<number> {
    const trust = await this.getOrCreate(userId);
    return trust.score;
  }
}
