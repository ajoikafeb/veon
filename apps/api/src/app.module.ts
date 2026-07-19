import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WalletModule } from './wallet/wallet.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { TemplatesModule } from './templates/templates.module';
import { TasksModule } from './tasks/tasks.module';
import { WithdrawModule } from './withdraw/withdraw.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CategoriesModule } from './categories/categories.module';
import { TreasuryModule } from './treasury/treasury.module';
import { SettingsModule } from './settings/settings.module';
import { ReputationModule } from './reputation/reputation.module';
import { TrustedWorkersModule } from './trusted-workers/trusted-workers.module';
import { WorkerGroupsModule } from './worker-groups/worker-groups.module';
import { AuditModule } from './audit/audit.module';
import { ActionsModule } from './actions/actions.module';
import { VerificationModule } from './verification/verification.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD || undefined,
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    WalletModule,
    CampaignsModule,
    TemplatesModule,
    TasksModule,
    WithdrawModule,
    NotificationsModule,
    CategoriesModule,
    TreasuryModule,
    SettingsModule,
    ReputationModule,
    TrustedWorkersModule,
    WorkerGroupsModule,
    AuditModule,
    ActionsModule,
    VerificationModule,
  ],
})
export class AppModule {}
