import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { DuplicateMatch } from '../pipeline/pipeline.types';

@Injectable()
export class DuplicateCheckService {
  private readonly logger = new Logger(DuplicateCheckService.name);

  constructor(private readonly prisma: PrismaService) {}

  async checkForDuplicates(
    verificationId: string,
    proofData: Record<string, any>,
    imageHashes: { phash?: string; md5Hash?: string }[],
  ): Promise<DuplicateMatch[]> {
    const matches: DuplicateCheck[] = [];

    // Check URL duplicate
    const url = proofData.postUrl || proofData.url || proofData.submissionUrl;
    if (url) {
      const urlMatch = await this.checkUrlDuplicate(url, verificationId);
      if (urlMatch) matches.push(urlMatch);
    }

    // Check comment/text duplicate
    const text = proofData.comment || proofData.reply || proofData.note;
    if (text && text.length > 10) {
      const textMatch = await this.checkTextDuplicate(text, verificationId);
      if (textMatch) matches.push(textMatch);
    }

    // Check screenshot duplicate
    for (const hash of imageHashes) {
      if (hash.phash || hash.md5Hash) {
        const screenshotMatch = await this.checkScreenshotDuplicate(
          hash.phash,
          hash.md5Hash,
          verificationId,
        );
        if (screenshotMatch) matches.push(screenshotMatch);
      }
    }

    return matches;
  }

  async checkUrlDuplicate(url: string, excludeVerificationId?: string): Promise<DuplicateMatch | null> {
    const normalizedUrl = this.normalizeUrl(url);
    
    // Check against existing proofs in the same campaign
    const existingProofs = await this.prisma.proof.findMany({
      where: {
        data: { path: ['postUrl'], string_contains: normalizedUrl },
      },
      include: { campaignTask: true },
      take: 5,
    });

    if (existingProofs.length > 0) {
      return {
        matchType: 'URL',
        confidence: 0.95,
        matchedValue: url,
        duplicateOfProofId: existingProofs[0].id,
      };
    }

    return null;
  }

  async checkScreenshotDuplicate(
    phash?: string,
    md5Hash?: string,
    excludeVerificationId?: string,
  ): Promise<DuplicateMatch | null> {
    if (!phash && !md5Hash) return null;

    const where: any = {};
    if (md5Hash) where.md5Hash = md5Hash;
    else if (phash) where.phash = phash;

    const existing = await this.prisma.imageAnalysis.findFirst({
      where,
      orderBy: { createdAt: 'desc' },
    });

    if (existing) {
      return {
        matchType: 'SCREENSHOT',
        confidence: md5Hash ? 1.0 : 0.85,
        matchedValue: phash || md5Hash,
        duplicateOfId: existing.verificationId,
      };
    }

    return null;
  }

  async checkTextDuplicate(text: string, excludeVerificationId?: string): Promise<DuplicateMatch | null> {
    if (text.length < 10) return null;

    // Search for similar text in existing proofs
    const existingProofs = await this.prisma.proof.findMany({
      where: {
        data: {
          path: ['comment'],
          string_contains: text.substring(0, 50),
        },
      },
      take: 5,
    });

    if (existingProofs.length > 0) {
      return {
        matchType: 'COMMENT',
        confidence: 0.8,
        matchedValue: text,
        duplicateOfProofId: existingProofs[0].id,
      };
    }

    return null;
  }

  private normalizeUrl(url: string): string {
    try {
      const parsed = new URL(url);
      return `${parsed.hostname}${parsed.pathname}`.toLowerCase();
    } catch {
      return url.toLowerCase();
    }
  }
}

// Re-export DuplicateCheck type
type DuplicateCheck = DuplicateMatch;
