import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { PerceptualHashService } from './perceptual-hash.service';
import { OcrService } from './ocr.service';
import { ImageAnalysisResult } from '../pipeline/pipeline.types';
import * as crypto from 'crypto';

@Injectable()
export class ImageAnalysisService {
  private readonly logger = new Logger(ImageAnalysisService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly phashService: PerceptualHashService,
    private readonly ocrService: OcrService,
  ) {}

  async analyzeImage(imageUrl: string, verificationId: string): Promise<any> {
    // Create image analysis record
    const analysis = await this.prisma.imageAnalysis.create({
      data: {
        verificationId,
        imageUrl,
        analyzedAt: new Date(),
      },
    });

    try {
      // In production, download image and compute hashes
      // For now, compute mock hashes from URL
      const urlHash = crypto.createHash('md5').update(imageUrl).digest('hex');
      const phash = crypto.createHash('sha256').update(imageUrl).digest('hex').substring(0, 16);

      await this.prisma.imageAnalysis.update({
        where: { id: analysis.id },
        data: {
          md5Hash: urlHash,
          phash,
          fileSize: 0,
          dimensions: 'unknown',
          isEdited: false,
        },
      });

      return {
        ...analysis,
        md5Hash: urlHash,
        phash,
        isEdited: false,
      };
    } catch (error: any) {
      this.logger.error(`Image analysis failed: ${error.message}`);
      return analysis;
    }
  }

  async findSimilarImages(phash: string, threshold: number = 10): Promise<any[]> {
    const allAnalyses = await this.prisma.imageAnalysis.findMany({
      where: { phash: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: 1000,
    });

    const similar: any[] = [];
    for (const analysis of allAnalyses) {
      if (analysis.phash) {
        const distance = await this.phashService.compareHashes(phash, analysis.phash);
        if (distance <= threshold && distance > 0) {
          similar.push({ ...analysis, similarity: 100 - (distance * 100 / phash.length) });
        }
      }
    }

    return similar;
  }

  async findAllByHash(phash?: string, md5Hash?: string): Promise<any[]> {
    const where: any = {};
    if (phash) where.phash = phash;
    if (md5Hash) where.md5Hash = md5Hash;
    
    return this.prisma.imageAnalysis.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }
}
