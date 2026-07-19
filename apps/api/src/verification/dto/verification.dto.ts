import { IsString, IsOptional, IsBoolean, IsEnum, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { VerificationMode } from '@prisma/client';

export class StartVerificationDto {
  @ApiProperty()
  @IsString()
  campaignTaskId: string;
}

export class ManualReviewDto {
  @ApiProperty()
  @IsBoolean()
  approved: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateVerificationConfigDto {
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

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  confidenceThreshold?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  riskThreshold?: number;
}
