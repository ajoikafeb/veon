import { Injectable } from '@nestjs/common';
import { SocialPlatform } from '@prisma/client';
import { IPlatformValidator } from '../platform-validator.interface';
import { UrlValidationResult, UsernameValidationResult, PostExistenceResult, EngagementResult, PostMetadata } from '../../pipeline/pipeline.types';

@Injectable()
export class InstagramValidator implements IPlatformValidator {
  readonly platform = SocialPlatform.INSTAGRAM;

  async validatePostUrl(url: string): Promise<UrlValidationResult> {
    try {
      const parsed = new URL(url);
      const validDomains = ['instagram.com', 'www.instagram.com'];
      if (!validDomains.includes(parsed.hostname)) {
        return { valid: false, error: `Invalid Instagram domain: ${parsed.hostname}` };
      }
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (pathParts.length < 2 || !['p', 'reel', 'tv'].includes(pathParts[1])) {
        return { valid: false, error: 'Invalid Instagram URL format' };
      }
      return { valid: true, normalizedUrl: `https://www.instagram.com/${pathParts.join('/')}` };
    } catch {
      return { valid: false, error: 'Invalid URL format' };
    }
  }

  async validateUsername(username: string): Promise<UsernameValidationResult> {
    if (!username || username.length < 1 || username.length > 30) {
      return { valid: false, profileExists: false, error: 'Invalid Instagram username length' };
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
    const url = new URL(postUrl);
    const pathParts = url.pathname.split('/').filter(Boolean);
    return { postId: pathParts[pathParts.length - 1] };
  }
}
