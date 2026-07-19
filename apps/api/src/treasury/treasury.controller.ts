import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { TreasuryService } from './treasury.service';

@ApiTags('Treasury')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('treasury')
export class TreasuryController {
  constructor(private readonly treasuryService: TreasuryService) {}

  @Get()
  @Roles('OWNER')
  @ApiOperation({ summary: 'Get treasury statistics' })
  @ApiResponse({ status: 200, description: 'Treasury stats retrieved' })
  @ApiResponse({ status: 403, description: 'Forbidden - OWNER only' })
  async getTreasury() {
    return this.treasuryService.getTreasury();
  }
}
