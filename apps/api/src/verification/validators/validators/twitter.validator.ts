import { Injectable } from '@nestjs/common';
import { SocialPlatform } from '@prisma/client';
import { IPlatformValidator } from '../platform-validator.interface';
import { UrlValidationResult, UsernameValidationResult, PostExistenceResult, EngagementResult, PostMetadata } from '../../pipeline/pipeline.types';

@Injectable()
export class TwitterValidator implements IPlatformValidator {
  readonly platform = SocialPlatform.TWITTER;

  async validatePostUrl(url: string): Promise<UrlValidationResult> {
    try {
      const parsed = new URL(url);
      const validDomains = ['twitter.com', 'x.com', 'mobile.twitter.com', 'mobile.x.com'];
      if (!validDomains.includes(parsed.hostname)) {
        return { valid: false, error: `Invalid Twitter domain: ${parsed.hostname}` };
      }
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (pathParts.length < 3 || !['status', 'statuses'].includes(pathParts[2])) {
        return { valid: false, error: 'Invalid Twitter URL format — expected /user/status/id' };
      }
      return { valid: true, normalizedUrl: `https://x.com/${pathParts[0]}/status/${pathParts[pathParts.length - 1]}` };
    } catch {
      return { valid: false, error: 'Invalid URL format' };
    }
  }

  async validateUsername(username: string): Promise<UsernameValidationResult> {
    // In production, call Twitter API
    if (!username || username.length < 1 || username.length > 15) {
      return { valid: false, profileExists: false, error: 'Invalid Twitter username length' };
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return { valid: false, profileExists: false, error: 'Invalid Twitter username characters' };
    }
    return { valid: true, profileExists: true };
  }

  async checkPostExists(postUrl: string): Promise<PostExistenceResult> {
    // In production, call Twitter API to verify tweet exists
    return { exists: true };
  }

  async checkEngagement(postUrl: string, requiredAction: string): Promise<EngagementResult> {
    // In production, call Twitter API to verify engagement
    return { completed: true, actionType: requiredAction };
  }

  async extractPostMetadata(postUrl: string): Promise<PostMetadata> {
    const url = new URL(postUrl);
    const pathParts = url.pathname.split('/').filter(Boolean);
    return {
      postId: pathParts[pathParts.length - 1],
      authorId: pathParts[0],
    };
  }
}
