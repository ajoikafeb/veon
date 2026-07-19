import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { VerificationService } from '../verification.service';
import { AdminFilterDto, FraudFilterDto, ImageSimilarityDto } from '../dto/admin.dto';
import { AddBlacklistDto, AddWhitelistDto } from '../dto/blacklist.dto';
import { BlacklistService } from '../blacklist/blacklist.service';
import { WhitelistService } from '../whitelist/whitelist.service';
import { ImageAnalysisService } from '../image/image-analysis.service';

@ApiTags('Admin - Verification')
@ApiBearerAuth()
@Controller('admin/verification')
export class VerificationAdminController {
  constructor(
    private readonly verificationService: VerificationService,
    private readonly blacklistService: BlacklistService,
    private readonly whitelistService: WhitelistService,
    private readonly imageAnalysisService: ImageAnalysisService,
  ) {}

  @Get('submissions')
  @ApiOperation({ summary: 'List all submissions with filters' })
  async getSubmissions(@Query() filter: AdminFilterDto) {
    return this.verificationService.getSubmissionExplorer(filter);
  }

  @Get('submissions/:taskId')
  @ApiOperation({ summary: 'Get verification detail for a task' })
  async getSubmissionDetail(@Param('taskId') taskId: string) {
    return this.verificationService.getVerificationStatus(taskId);
  }

  @Get('fraud')
  @ApiOperation({ summary: 'List all fraud signals' })
  async getFraudExplorer(@Query() filter: FraudFilterDto) {
    return this.verificationService.getFraudExplorer(filter);
  }

  @Get('workers/:userId/timeline')
  @ApiOperation({ summary: 'Get worker verification timeline' })
  async getWorkerTimeline(@Param('userId') userId: string) {
    return this.verificationService.getWorkerTimeline(userId);
  }

  @Get('logs/:taskId')
  @ApiOperation({ summary: 'Get verification audit logs' })
  async getVerificationLogs(@Param('taskId') taskId: string) {
    return this.verificationService.getVerificationLogs(taskId);
  }

  @Post('override/:taskId/approve')
  @ApiOperation({ summary: 'Manually approve a submission' })
  async manualApprove(
    @Param('taskId') taskId: string,
    @Body('reason') reason: string,
    @Request() req: any,
  ) {
    return this.verificationService.manualApprove(taskId, req.user.sub, reason);
  }

  @Post('override/:taskId/reject')
  @ApiOperation({ summary: 'Manually reject a submission' })
  async manualReject(
    @Param('taskId') taskId: string,
    @Body('reason') reason: string,
    @Request() req: any,
  ) {
    return this.verificationService.manualReject(taskId, req.user.sub, reason);
  }

  @Post('freeze/:userId')
  @ApiOperation({ summary: 'Freeze a user account' })
  async freezeAccount(
    @Param('userId') userId: string,
    @Body('reason') reason: string,
    @Request() req: any,
  ) {
    return this.verificationService.freezeAccount(userId, req.user.sub, reason);
  }

  @Post('unfreeze/:userId')
  @ApiOperation({ summary: 'Unfreeze a user account' })
  async unfreezeAccount(@Param('userId') userId: string, @Request() req: any) {
    return this.verificationService.unfreezeAccount(userId, req.user.sub);
  }

  @Post('blacklist')
  @ApiOperation({ summary: 'Add to blacklist' })
  async addBlacklist(@Body() dto: AddBlacklistDto, @Request() req: any) {
    return this.blacklistService.add(
      dto.targetType,
      dto.targetValue,
      dto.reason,
      req.user.sub,
      dto.description,
      dto.expiresAt ? new Date(dto.expiresAt) : undefined,
    );
  }

  @Delete('blacklist/:targetType/:targetValue')
  @ApiOperation({ summary: 'Remove from blacklist' })
  async removeBlacklist(
    @Param('targetType') targetType: string,
    @Param('targetValue') targetValue: string,
  ) {
    return this.blacklistService.remove(targetType, targetValue);
  }

  @Get('blacklist')
  @ApiOperation({ summary: 'List blacklist' })
  async getBlacklist(@Query() query: any) {
    return this.blacklistService.findAll(query);
  }

  @Post('whitelist')
  @ApiOperation({ summary: 'Add to whitelist' })
  async addWhitelist(@Body() dto: AddWhitelistDto, @Request() req: any) {
    return this.whitelistService.add(
      dto.targetType,
      dto.targetValue,
      dto.reason,
      req.user.sub,
      dto.description,
      dto.expiresAt ? new Date(dto.expiresAt) : undefined,
    );
  }

  @Delete('whitelist/:targetType/:targetValue')
  @ApiOperation({ summary: 'Remove from whitelist' })
  async removeWhitelist(
    @Param('targetType') targetType: string,
    @Param('targetValue') targetValue: string,
  ) {
    return this.whitelistService.remove(targetType, targetValue);
  }

  @Get('whitelist')
  @ApiOperation({ summary: 'List whitelist' })
  async getWhitelist(@Query() query: any) {
    return this.whitelistService.findAll(query);
  }

  @Post('image-similarity')
  @ApiOperation({ summary: 'Search for similar images' })
  async findSimilarImages(@Body() dto: ImageSimilarityDto) {
    const hashes = await this.imageAnalysisService.findAllByHash(undefined, undefined);
    return this.imageAnalysisService.findSimilarImages('', dto.threshold || 10);
  }
}
