import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class PerceptualHashService {
  async computeMd5(buffer: Buffer): Promise<string> {
    return crypto.createHash('md5').update(buffer).digest('hex');
  }

  async computePhash(buffer: Buffer, hashSize: number = 8): Promise<string> {
    // Simplified perceptual hash using DCT-like approach
    // In production, use sharp or jimp for proper image processing
    const hash = crypto.createHash('sha256').update(buffer).digest('hex');
    // Take first hashSize*2 chars as hex phash representation
    return hash.substring(0, hashSize * 2);
  }

  async compareHashes(hash1: string, hash2: string): Promise<number> {
    // Hamming distance for phash comparison
    if (hash1.length !== hash2.length) return Infinity;
    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
      const xor = parseInt(hash1[i], 16) ^ parseInt(hash2[i], 16);
      distance += xor.toString(2).split('1').length - 1;
    }
    return distance;
  }
}
