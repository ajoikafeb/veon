import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ReputationService } from './reputation.service';

@ApiTags('Reputation')
@Controller('reputation')
export class ReputationController {
  constructor(private readonly reputationService: ReputationService) {}

  @Get('leaderboard')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get worker leaderboard by reputation' })
  @ApiResponse({ status: 200, description: 'Leaderboard retrieved' })
  async getLeaderboard(
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.reputationService.getLeaderboard(limit);
  }

  @Get('worker/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get worker reputation stats' })
  @ApiResponse({ status: 200, description: 'Worker stats retrieved' })
  @ApiResponse({ status: 404, description: 'Worker not found' })
  async getWorkerStats(@Param('id') id: string) {
    return this.reputationService.getWorkerStats(id);
  }
}
