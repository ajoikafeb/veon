import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class RequestWithdrawDto {
  @ApiProperty({
    description: 'Amount in points to withdraw (minimum 100)',
    minimum: 100,
  })
  @IsNumber()
  @Min(100)
  amount: number;

  @ApiProperty({ description: 'Wallet address to receive funds' })
  @IsString()
  @MinLength(10)
  walletAddress: string;
}

export class ProcessWithdrawDto {
  @ApiProperty({
    description: 'New status for the withdrawal',
    enum: ['COMPLETED', 'FAILED'],
  })
  @IsEnum(['COMPLETED', 'FAILED'] as const)
  status: 'COMPLETED' | 'FAILED';

  @ApiPropertyOptional({ description: 'Transaction hash on chain' })
  @IsOptional()
  @IsString()
  txHash?: string;
}

export class WithdrawFilterDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter by withdrawal status',
    enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'],
  })
  @IsOptional()
  @IsEnum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'] as const)
  status?: string;

  @ApiPropertyOptional({ description: 'Filter by user ID (OWNER only)' })
  @IsOptional()
  @IsString()
  userId?: string;
}
