import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { WalletService } from './wallet.service';
import {
  DepositDto,
  WithdrawDto,
  TransactionFilterDto,
} from './dto/wallet.dto';

@ApiTags('Wallet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  @Roles('WORKER', 'CUSTOMER')
  @ApiOperation({ summary: 'Get current user wallet' })
  @ApiResponse({ status: 200, description: 'Wallet retrieved successfully' })
  async getWallet(@CurrentUser('id') userId: string) {
    return this.walletService.getWallet(userId);
  }

  @Get('transactions')
  @Roles('WORKER', 'CUSTOMER')
  @ApiOperation({ summary: 'Get paginated wallet transactions' })
  @ApiResponse({
    status: 200,
    description: 'Transactions retrieved successfully',
  })
  async getTransactions(
    @CurrentUser('id') userId: string,
    @Query() filter: TransactionFilterDto,
  ) {
    return this.walletService.getTransactions(userId, filter);
  }

  @Post('deposit')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Deposit USDC and mint points' })
  @ApiResponse({ status: 201, description: 'Deposit successful' })
  @ApiResponse({ status: 400, description: 'Invalid deposit amount' })
  async deposit(
    @CurrentUser('id') userId: string,
    @Body() dto: DepositDto,
  ) {
    return this.walletService.deposit(userId, dto.amount);
  }

  @Post('withdraw')
  @Roles('WORKER')
  @ApiOperation({ summary: 'Request points withdrawal' })
  @ApiResponse({ status: 201, description: 'Withdrawal request submitted' })
  @ApiResponse({ status: 400, description: 'Insufficient points' })
  async withdraw(
    @CurrentUser('id') userId: string,
    @Body() dto: WithdrawDto,
  ) {
    return this.walletService.burnPoints(
      userId,
      dto.amount,
      'withdrawal-request',
      'WITHDRAW',
    );
  }
}
