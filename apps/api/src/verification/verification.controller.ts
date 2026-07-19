import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { VerificationService } from './verification.service';

@ApiTags('Verification')
@ApiBearerAuth()
@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Get('status/:taskId')
  @ApiOperation({ summary: 'Get verification status for a task' })
  async getStatus(@Param('taskId') taskId: string) {
    return this.verificationService.getVerificationStatus(taskId);
  }
}
