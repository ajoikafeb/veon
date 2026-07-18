import { Type } from 'class-transformer';
import {
  IsNumber,
  IsString,
  IsOptional,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class DepositDto {
  @ApiProperty({ description: 'Amount in USDC to deposit', minimum: 1 })
  @IsNumber()
  @Min(1)
  amount: number;
}

export class WithdrawDto {
  @ApiProperty({ description: 'Amount in Points to withdraw', minimum: 1 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ description: 'USDC wallet address for receiving funds' })
  @IsString()
  @MinLength(10)
  walletAddress: string;
}

export class WalletResponseDto {
  @ApiProperty({ description: 'Available points balance' })
  availablePoint: number;

  @ApiProperty({ description: 'Locked points in escrow' })
  lockedPoint: number;

  @ApiProperty({ description: 'Pending withdrawal amount' })
  pendingWithdraw: number;

  @ApiProperty({ description: 'Lifetime earned points' })
  lifetimeEarned: number;
}

export class TransactionFilterDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter by transaction type',
    enum: [
      'DEPOSIT',
      'MINT',
      'LOCK',
      'UNLOCK',
      'RELEASE',
      'EARN',
      'BURN',
      'WITHDRAW',
      'FEE',
    ],
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: 'Start date for filter (ISO string)' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for filter (ISO string)' })
  @IsOptional()
  @IsString()
  endDate?: string;
}
