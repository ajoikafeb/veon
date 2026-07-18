import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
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
import { WithdrawService } from './withdraw.service';
import {
  RequestWithdrawDto,
  ProcessWithdrawDto,
  WithdrawFilterDto,
} from './dto/withdraw.dto';

@ApiTags('Withdraw')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('withdraw')
export class WithdrawController {
  constructor(private readonly withdrawService: WithdrawService) {}

  @Post()
  @Roles('WORKER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Request a withdrawal (Worker)' })
  @ApiResponse({ status: 201, description: 'Withdrawal request created' })
  @ApiResponse({ status: 400, description: 'Insufficient points or below minimum' })
  async requestWithdraw(
    @CurrentUser('id') userId: string,
    @Body() dto: RequestWithdrawDto,
  ) {
    return this.withdrawService.requestWithdraw(
      userId,
      dto.amount,
      dto.walletAddress,
    );
  }

  @Get('my')
  @Roles('WORKER', 'CUSTOMER')
  @ApiOperation({ summary: 'Get my withdrawals' })
  @ApiResponse({ status: 200, description: 'My withdrawals retrieved' })
  async getMyWithdraws(
    @CurrentUser('id') userId: string,
    @Query() filter: WithdrawFilterDto,
  ) {
    return this.withdrawService.getMyWithdraws(userId, filter);
  }

  @Get()
  @Roles('OWNER')
  @ApiOperation({ summary: 'Get all withdrawals (Owner)' })
  @ApiResponse({ status: 200, description: 'All withdrawals retrieved' })
  async getAllWithdraws(@Query() filter: WithdrawFilterDto) {
    return this.withdrawService.getAllWithdraws(filter);
  }

  @Patch(':id/process')
  @Roles('OWNER')
  @ApiOperation({ summary: 'Process a withdrawal (Owner)' })
  @ApiResponse({ status: 200, description: 'Withdrawal processed' })
  @ApiResponse({ status: 400, description: 'Withdrawal not in PENDING status' })
  async processWithdraw(
    @Param('id') id: string,
    @Body() dto: ProcessWithdrawDto,
  ) {
    return this.withdrawService.processWithdraw(id, dto.status, dto.txHash);
  }

  @Get('stats')
  @Roles('OWNER')
  @ApiOperation({ summary: 'Get withdrawal statistics (Owner)' })
  @ApiResponse({ status: 200, description: 'Withdrawal stats retrieved' })
  async getWithdrawStats() {
    return this.withdrawService.getWithdrawStats();
  }
}
