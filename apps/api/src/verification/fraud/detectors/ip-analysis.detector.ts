import { Injectable } from '@nestjs/common';
import { FraudSignalType } from '@prisma/client';
import { IFraudDetector } from '../fraud-detector.interface';
import { PipelineContext, FraudSignal } from '../../pipeline/pipeline.types';
import { BlacklistService } from '../../blacklist/blacklist.service';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class IpAnalysisDetector implements IFraudDetector {
  readonly name = 'IP Analysis Detector';
  readonly signalType = FraudSignalType.IP_BLACKLISTED;
  readonly weight = 25;

  constructor(
    private readonly blacklistService: BlacklistService,
    private readonly prisma: PrismaService,
  ) {}

  async detect(context: PipelineContext): Promise<FraudSignal | null> {
    // Check if IP is blacklisted
    const metadata = context.proofData.metadata || {};
    const ip = metadata.ipAddress;
    if (ip) {
      const isBlacklisted = await this.blacklistService.isBlacklisted('IP', ip);
      if (isBlacklisted) {
        return {
          signalType: this.signalType,
          severity: this.weight,
          description: `IP address ${ip} is blacklisted`,
          source: this.name,
          metadata: { ip },
        };
      }

      // Check for mass submissions from same IP
      const recentFromIp = await this.prisma.campaignTask.count({
        where: {
          workerId: { not: context.workerId },
          status: { in: ['SUBMITTED', 'APPROVED'] },
        },
      });

      if (recentFromIp > 10) {
        return {
          signalType: FraudSignalType.MULTIPLE_ACCOUNTS,
          severity: 40,
          description: `Multiple submissions detected from IP range (count: ${recentFromIp})`,
          source: this.name,
          metadata: { ip, count: recentFromIp },
        };
      }
    }
    return null;
  }
}
