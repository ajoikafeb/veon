import { SocialPlatform } from '@prisma/client';
import { UrlValidationResult, UsernameValidationResult, PostExistenceResult, EngagementResult, PostMetadata } from '../pipeline/pipeline.types';

export interface IPlatformValidator {
  readonly platform: SocialPlatform;
  validatePostUrl(url: string): Promise<UrlValidationResult>;
  validateUsername(username: string, platformId: string): Promise<UsernameValidationResult>;
  checkPostExists(postUrl: string): Promise<PostExistenceResult>;
  checkEngagement(postUrl: string, requiredAction: string): Promise<EngagementResult>;
  extractPostMetadata(postUrl: string): Promise<PostMetadata>;
}
