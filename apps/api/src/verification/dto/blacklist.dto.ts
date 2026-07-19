import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BlacklistReason, WhitelistReason } from '@prisma/client';

export class AddBlacklistDto {
  @ApiProperty({ enum: ['IP', 'USER_ID', 'FINGERPRINT', 'WALLET', 'SOCIAL_PROFILE'] })
  @IsString()
  targetType: string;

  @ApiProperty()
  @IsString()
  targetValue: string;

  @ApiProperty({ enum: BlacklistReason })
  @IsEnum(BlacklistReason)
  reason: BlacklistReason;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class AddWhitelistDto {
  @ApiProperty({ enum: ['USER_ID', 'WALLET', 'SOCIAL_PROFILE'] })
  @IsString()
  targetType: string;

  @ApiProperty()
  @IsString()
  targetValue: string;

  @ApiProperty({ enum: WhitelistReason })
  @IsEnum(WhitelistReason)
  reason: WhitelistReason;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
