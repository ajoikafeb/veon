import { Injectable } from '@nestjs/common';
import { SocialPlatform } from '@prisma/client';
import { IPlatformValidator } from '../platform-validator.interface';
import { UrlValidationResult, UsernameValidationResult, PostExistenceResult, EngagementResult, PostMetadata } from '../../pipeline/pipeline.types';

@Injectable()
export class TiktokValidator implements IPlatformValidator {
  readonly platform = SocialPlatform.TIKTOK;

  async validatePostUrl(url: string): Promise<UrlValidationResult> {
    try {
      const parsed = new URL(url);
      const validDomains = ['tiktok.com', 'www.tiktok.com', 'vm.tiktok.com'];
      if (!validDomains.includes(parsed.hostname)) {
        return { valid: false, error: `Invalid TikTok domain: ${parsed.hostname}` };
      }
      return { valid: true, normalizedUrl: url };
    } catch {
      return { valid: false, error: 'Invalid URL format' };
    }
  }

  async validateUsername(username: string): Promise<UsernameValidationResult> {
    if (!username || username.length < 2 || username.length > 24) {
      return { valid: false, profileExists: false, error: 'Invalid TikTok username length' };
    }
    return { valid: true, profileExists: true };
  }

  async checkPostExists(postUrl: string): Promise<PostExistenceResult> {
    return { exists: true };
  }

  async checkEngagement(postUrl: string, requiredAction: string): Promise<EngagementResult> {
    return { completed: true, actionType: requiredAction };
  }

  async extractPostMetadata(postUrl: string): Promise<PostMetadata> {
    return { postId: 'unknown' };
  }
}
