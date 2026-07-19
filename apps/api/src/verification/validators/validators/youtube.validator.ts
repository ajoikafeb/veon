import { Injectable } from '@nestjs/common';
import { SocialPlatform } from '@prisma/client';
import { IPlatformValidator } from '../platform-validator.interface';
import { UrlValidationResult, UsernameValidationResult, PostExistenceResult, EngagementResult, PostMetadata } from '../../pipeline/pipeline.types';

@Injectable()
export class YoutubeValidator implements IPlatformValidator {
  readonly platform = SocialPlatform.YOUTUBE;

  async validatePostUrl(url: string): Promise<UrlValidationResult> {
    try {
      const parsed = new URL(url);
      const validDomains = ['youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com'];
      if (!validDomains.includes(parsed.hostname)) {
        return { valid: false, error: `Invalid YouTube domain: ${parsed.hostname}` };
      }
      return { valid: true, normalizedUrl: url };
    } catch {
      return { valid: false, error: 'Invalid URL format' };
    }
  }

  async validateUsername(username: string): Promise<UsernameValidationResult> {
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
    const videoId = url.searchParams.get('v') || url.pathname.split('/').pop() || '';
    return { postId: videoId };
  }
}
