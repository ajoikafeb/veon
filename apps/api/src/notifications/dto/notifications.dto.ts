import { IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class CreateNotificationDto {
  @ApiProperty({ description: 'User ID to send notification to' })
  @IsString()
  userId: string;

  @ApiProperty({
    description: 'Notification type',
    enum: [
      'TASK_APPROVED',
      'TASK_REJECTED',
      'CAMPAIGN_FINISHED',
      'WITHDRAW_COMPLETED',
      'WITHDRAW_FAILED',
      'TRUSTED_WORKER_ADDED',
      'TEMPLATE_UPDATED',
      'DEPOSIT_CONFIRMED',
      'GENERAL',
    ],
  })
  @IsEnum([
    'TASK_APPROVED',
    'TASK_REJECTED',
    'CAMPAIGN_FINISHED',
    'WITHDRAW_COMPLETED',
    'WITHDRAW_FAILED',
    'TRUSTED_WORKER_ADDED',
    'TEMPLATE_UPDATED',
    'DEPOSIT_CONFIRMED',
    'GENERAL',
  ] as const)
  type: string;

  @ApiProperty({ description: 'Notification title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Notification message' })
  @IsString()
  message: string;

  @ApiPropertyOptional({ description: 'Additional data payload' })
  @IsOptional()
  data?: Record<string, any>;
}

export class NotificationFilterDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter by notification type',
    enum: [
      'TASK_APPROVED',
      'TASK_REJECTED',
      'CAMPAIGN_FINISHED',
      'WITHDRAW_COMPLETED',
      'WITHDRAW_FAILED',
      'TRUSTED_WORKER_ADDED',
      'TEMPLATE_UPDATED',
      'DEPOSIT_CONFIRMED',
      'GENERAL',
    ],
  })
  @IsOptional()
  @IsEnum([
    'TASK_APPROVED',
    'TASK_REJECTED',
    'CAMPAIGN_FINISHED',
    'WITHDRAW_COMPLETED',
    'WITHDRAW_FAILED',
    'TRUSTED_WORKER_ADDED',
    'TEMPLATE_UPDATED',
    'DEPOSIT_CONFIRMED',
    'GENERAL',
  ] as const)
  type?: string;

  @ApiPropertyOptional({ description: 'Filter by read status' })
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}
