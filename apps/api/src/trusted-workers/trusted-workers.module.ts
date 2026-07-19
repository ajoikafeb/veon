import { Module, forwardRef } from '@nestjs/common';
import { TrustedWorkersService } from './trusted-workers.service';
import { TrustedWorkersController } from './trusted-workers.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [forwardRef(() => NotificationsModule)],
  controllers: [TrustedWorkersController],
  providers: [TrustedWorkersService],
  exports: [TrustedWorkersService],
})
export class TrustedWorkersModule {}
