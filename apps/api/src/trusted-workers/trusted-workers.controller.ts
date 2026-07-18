import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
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
import { TrustedWorkersService } from './trusted-workers.service';
import { AddTrustedWorkerDto } from './dto/trusted-workers.dto';

@ApiTags('Trusted Workers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('trusted-workers')
export class TrustedWorkersController {
  constructor(private readonly trustedWorkersService: TrustedWorkersService) {}

  @Post()
  @Roles('CUSTOMER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a trusted worker (Customer)' })
  @ApiResponse({ status: 201, description: 'Worker added to trusted list' })
  @ApiResponse({ status: 409, description: 'Worker already in trusted list' })
  async add(
    @CurrentUser('id') userId: string,
    @Body() dto: AddTrustedWorkerDto,
  ) {
    return this.trustedWorkersService.add(userId, dto.workerId, dto.note);
  }

  @Delete(':workerId')
  @Roles('CUSTOMER')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a trusted worker (Customer)' })
  @ApiResponse({ status: 200, description: 'Worker removed from trusted list' })
  @ApiResponse({ status: 404, description: 'Worker not in trusted list' })
  async remove(
    @CurrentUser('id') userId: string,
    @Param('workerId') workerId: string,
  ) {
    return this.trustedWorkersService.remove(userId, workerId);
  }

  @Get()
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Get my trusted workers list' })
  @ApiResponse({ status: 200, description: 'Trusted workers retrieved' })
  async getMyTrustedWorkers(@CurrentUser('id') userId: string) {
    return this.trustedWorkersService.getMyTrustedWorkers(userId);
  }
}
