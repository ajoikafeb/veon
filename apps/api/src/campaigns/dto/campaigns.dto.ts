import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  Min,
  Max,
  IsInt,
  IsDateString,
  IsArray,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CampaignStatus, CampaignVisibility, IdentityTier, SocialPlatform, VerificationMode } from '@prisma/client';

export class ActionConfigItemDto {
  @ApiProperty({ description: 'Action ID (e.g. follow, like, retweet)' })
  @IsString()
  actionId: string;

  @ApiProperty({ description: 'Action-specific configuration', type: Object })
  @IsObject()
  config: Record<string, any>;
}

export class CreateCampaignDto {
  @ApiProperty({ description: 'Campaign name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Campaign description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Template ID (legacy, optional)' })
  @IsOptional()
  @IsString()
  templateId?: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiProperty({ enum: SocialPlatform, description: 'Target platform' })
  @IsEnum(SocialPlatform)
  platform: SocialPlatform;

  @ApiProperty({ description: 'Selected actions with configs', type: [ActionConfigItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActionConfigItemDto)
  actions: ActionConfigItemDto[];

  @ApiProperty({ description: 'Points reward per approved task', minimum: 1 })
  @IsNumber()
  @Min(1)
  rewardPerTask: number;

  @ApiProperty({ description: 'Number of workers needed', minimum: 1 })
  @IsNumber()
  @Min(1)
  workerNeeded: number;

  @ApiPropertyOptional({ description: 'Campaign start date (ISO 8601)' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Campaign end date (ISO 8601)' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ enum: IdentityTier, description: 'Minimum worker identity tier' })
  @IsOptional()
  @IsEnum(IdentityTier)
  minTier?: IdentityTier;

  @ApiPropertyOptional({ description: 'Minimum worker reputation score' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minReputation?: number;

  @ApiPropertyOptional({ description: 'Target country code' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Target language code' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ description: 'Restrict to trusted workers only' })
  @IsOptional()
  @IsBoolean()
  trustedOnly?: boolean;

  @ApiPropertyOptional({ description: 'Worker group ID for targeted campaigns' })
  @IsOptional()
  @IsString()
  workerGroupId?: string;

  @ApiPropertyOptional({ enum: CampaignVisibility, description: 'Campaign visibility' })
  @IsOptional()
  @IsEnum(CampaignVisibility)
  visibility?: CampaignVisibility;

  @ApiPropertyOptional({ description: 'Claim timeout in hours', default: 24 })
  @IsOptional()
  @IsNumber()
  claimTimeoutHours?: number;

  @ApiPropertyOptional({ description: 'Max tasks per worker per day' })
  @IsOptional()
  @IsNumber()
  dailyWorkerLimit?: number;

  @ApiPropertyOptional({ description: 'Auto-close when all workers complete' })
  @IsOptional()
  @IsBoolean()
  autoClose?: boolean;

  @ApiPropertyOptional({ description: 'Enable appeal for rejected tasks' })
  @IsOptional()
  @IsBoolean()
  enableAppeal?: boolean;

  @ApiPropertyOptional({ enum: VerificationMode, description: 'Verification mode for task submissions' })
  @IsOptional()
  @IsEnum(VerificationMode)
  verificationMode?: VerificationMode;

  @ApiPropertyOptional({ description: 'Auto-approve tasks passing verification' })
  @IsOptional()
  @IsBoolean()
  autoApprove?: boolean;

  @ApiPropertyOptional({ description: 'Require screenshot proof' })
  @IsOptional()
  @IsBoolean()
  requireScreenshot?: boolean;

  @ApiPropertyOptional({ description: 'Require OCR text matching' })
  @IsOptional()
  @IsBoolean()
  requireOcrMatch?: boolean;

  @ApiPropertyOptional({ description: 'Require timestamp validation' })
  @IsOptional()
  @IsBoolean()
  requireTimestamp?: boolean;

  @ApiPropertyOptional({ description: 'Minimum confidence score (0-100) for auto-approval', minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  confidenceThreshold?: number;

  @ApiPropertyOptional({ description: 'Maximum risk score (0-100) before flagging', minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  riskThreshold?: number;
}

export class UpdateCampaignDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ type: [ActionConfigItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActionConfigItemDto)
  actions?: ActionConfigItemDto[];

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  rewardPerTask?: number;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  workerNeeded?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ enum: IdentityTier })
  @IsOptional()
  @IsEnum(IdentityTier)
  minTier?: IdentityTier;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  minReputation?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  trustedOnly?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  workerGroupId?: string;

  @ApiPropertyOptional({ enum: CampaignVisibility })
  @IsOptional()
  @IsEnum(CampaignVisibility)
  visibility?: CampaignVisibility;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  claimTimeoutHours?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  dailyWorkerLimit?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoClose?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enableAppeal?: boolean;

  @ApiPropertyOptional({ enum: VerificationMode })
  @IsOptional()
  @IsEnum(VerificationMode)
  verificationMode?: VerificationMode;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoApprove?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  requireScreenshot?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  requireOcrMatch?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  requireTimestamp?: boolean;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  confidenceThreshold?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  riskThreshold?: number;
}

export class CampaignFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: CampaignStatus, description: 'Filter by campaign status' })
  @IsOptional()
  @IsEnum(CampaignStatus)
  status?: CampaignStatus;

  @ApiPropertyOptional({ enum: SocialPlatform, description: 'Filter by platform' })
  @IsOptional()
  @IsEnum(SocialPlatform)
  platform?: SocialPlatform;

  @ApiPropertyOptional({ description: 'Filter by category ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'Search by name or description' })
  @IsOptional()
  @IsString()
  search?: string;
}

export class CampaignResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ required: false })
  templateId: string | null;

  @ApiProperty({ required: false })
  categoryId: string | null;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  description: string | null;

  @ApiProperty({ enum: SocialPlatform })
  platform: SocialPlatform;

  @ApiProperty({ enum: CampaignStatus })
  status: CampaignStatus;

  @ApiProperty()
  rewardPerTask: number;

  @ApiProperty()
  totalBudget: number;

  @ApiProperty()
  spentBudget: number;

  @ApiProperty()
  workerNeeded: number;

  @ApiProperty()
  workerClaimed: number;

  @ApiProperty()
  workerCompleted: number;

  @ApiProperty()
  campaignFee: number;

  @ApiProperty({ required: false })
  startDate: Date | null;

  @ApiProperty({ required: false })
  endDate: Date | null;

  @ApiProperty({ required: false })
  publishedAt: Date | null;

  @ApiProperty({ required: false })
  completedAt: Date | null;

  @ApiProperty({ enum: IdentityTier })
  minTier: IdentityTier;

  @ApiProperty()
  minReputation: number;

  @ApiProperty({ required: false })
  country: string | null;

  @ApiProperty({ required: false })
  language: string | null;

  @ApiProperty()
  trustedOnly: boolean;

  @ApiProperty({ required: false })
  workerGroupId: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
