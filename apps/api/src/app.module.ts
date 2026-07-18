import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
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
  ],
})
export class AppModule {}
