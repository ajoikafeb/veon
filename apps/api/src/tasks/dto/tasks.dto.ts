import {
  IsString,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsObject,
  IsNumber,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class ClaimTaskDto {
  @ApiProperty({ description: 'Campaign task ID to claim' })
  @IsString()
  campaignTaskId: string;
}

export class SubmitProofDto {
  @ApiProperty({ description: 'Campaign task ID to submit proof for' })
  @IsString()
  campaignTaskId: string;

  @ApiProperty({
    description: 'Proof data matching the template proof schema',
    example: { screenshotUrl: 'https://...', postUrl: 'https://...' },
  })
  @IsObject()
  proofData: Record<string, any>;

  @ApiPropertyOptional({ description: 'Optional note from the worker' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class ReviewProofDto {
  @ApiProperty({ description: 'Whether the proof is approved' })
  @IsBoolean()
  approved: boolean;

  @ApiPropertyOptional({ description: 'Review note for the worker' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class TaskFilterDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter by task status',
    enum: [
      'AVAILABLE',
      'CLAIMED',
      'SUBMITTED',
      'APPROVED',
      'REJECTED',
      'TIMEOUT',
      'CANCELLED',
    ],
  })
  @IsOptional()
  @IsEnum([
    'AVAILABLE',
    'CLAIMED',
    'SUBMITTED',
    'APPROVED',
    'REJECTED',
    'TIMEOUT',
    'CANCELLED',
  ] as const)
  status?: string;

  @ApiPropertyOptional({ description: 'Filter by platform' })
  @IsOptional()
  @IsString()
  platform?: string;

  @ApiPropertyOptional({ description: 'Minimum reward filter' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minReward?: number;
}

export class TaskResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  campaignId: string;

  @ApiPropertyOptional()
  workerId?: string;

  @ApiProperty()
  status: string;

  @ApiPropertyOptional()
  claimedAt?: Date;

  @ApiPropertyOptional()
  submittedAt?: Date;

  @ApiPropertyOptional()
  approvedAt?: Date;

  @ApiPropertyOptional()
  rejectedAt?: Date;

  @ApiPropertyOptional()
  rejectReason?: string;

  @ApiPropertyOptional()
  deadline?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional()
  campaign?: any;

  @ApiPropertyOptional()
  proofs?: any[];

  @ApiPropertyOptional()
  claim?: any;
}
