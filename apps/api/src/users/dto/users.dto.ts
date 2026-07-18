import { IsString, IsOptional, IsIn } from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ description: 'Display name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Country code (e.g., US, UK)' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Preferred language (e.g., en, es)' })
  @IsOptional()
  @IsString()
  language?: string;
}

export class UserProfileResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  avatar?: string;

  @ApiProperty()
  role: string;

  @ApiProperty()
  identityTier: string;

  @ApiProperty()
  reputationScore: number;

  @ApiProperty()
  totalCompleted: number;

  @ApiPropertyOptional()
  wallet?: {
    address: string;
    balance: string;
    connectedAt: Date;
  };
}
