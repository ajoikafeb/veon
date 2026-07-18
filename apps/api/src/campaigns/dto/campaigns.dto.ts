import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
  Min,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CampaignStatus, IdentityTier, SocialPlatform } from '@prisma/client';

export class CreateCampaignDto {
  @ApiProperty({ description: 'Campaign name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Campaign description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Template ID to base this campaign on' })
  @IsString()
  templateId: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  @IsOptional()
  @IsString()
  categoryId?: string;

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
