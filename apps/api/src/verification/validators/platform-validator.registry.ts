import { Injectable, Logger } from '@nestjs/common';
import { IPlatformValidator } from './platform-validator.interface';
import { SocialPlatform } from '@prisma/client';

@Injectable()
export class PlatformValidatorRegistry {
  private readonly logger = new Logger(PlatformValidatorRegistry.name);
  private readonly validators = new Map<SocialPlatform, IPlatformValidator>();

  register(validator: IPlatformValidator) {
    this.validators.set(validator.platform, validator);
    this.logger.log(`Registered platform validator: ${validator.platform}`);
  }

  get(platform: SocialPlatform): IPlatformValidator | undefined {
    return this.validators.get(platform);
  }

  getAll(): IPlatformValidator[] {
    return Array.from(this.validators.values());
  }
}
