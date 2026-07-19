import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class DeviceFingerprintService {
  private readonly logger = new Logger(DeviceFingerprintService.name);

  constructor(private readonly prisma: PrismaService) {}

  async recordFingerprint(
    userId: string,
    fingerprint: string,
    ip: string,
    userAgent: string,
  ): Promise<void> {
    const existing = await this.prisma.deviceFingerprint.findFirst({
      where: { fingerprintHash: fingerprint },
    });

    if (existing) {
      // Update existing fingerprint
      const ips = new Set(existing.ipAddresses);
      ips.add(ip);
      
      await this.prisma.deviceFingerprint.update({
        where: { id: existing.id },
        data: {
          lastSeen: new Date(),
          ipAddresses: Array.from(ips),
          userAgent,
        },
      });
    } else {
      // Create new fingerprint
      await this.prisma.deviceFingerprint.create({
        data: {
          userId,
          fingerprintHash: fingerprint,
          ipAddresses: [ip],
          userAgent,
        },
      });
    }
  }

  async findUsersByFingerprint(fingerprint: string): Promise<string[]> {
    const records = await this.prisma.deviceFingerprint.findMany({
      where: { fingerprintHash: fingerprint },
      select: { userId: true },
    });
    return records.map(r => r.userId);
  }

  async getFingerprintRisk(fingerprint: string): Promise<number> {
    const users = await this.findUsersByFingerprint(fingerprint);
    if (users.length > 1) return 40; // High risk - multiple accounts
    if (users.length === 1) return 0;
    return 0;
  }

  async getFingerprintsByUser(userId: string) {
    return this.prisma.deviceFingerprint.findMany({
      where: { userId },
      orderBy: { lastSeen: 'desc' },
    });
  }
}
