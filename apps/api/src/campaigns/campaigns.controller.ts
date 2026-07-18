import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CampaignsService } from './campaigns.service';
import {
  CreateCampaignDto,
  UpdateCampaignDto,
  CampaignFilterDto,
  CampaignResponseDto,
} from './dto/campaigns.dto';

@ApiTags('Campaigns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Create a new campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created', type: CampaignResponseDto })
  @ApiResponse({ status: 403, description: 'Forbidden - CUSTOMER role required' })
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCampaignDto,
  ) {
    return this.campaignsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all published campaigns (public with filters)' })
  @ApiResponse({ status: 200, description: 'Paginated campaigns' })
  findAll(@Query() filter: CampaignFilterDto) {
    return this.campaignsService.findAll(filter);
  }

  @Get('mine')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Get my campaigns (CUSTOMER)' })
  @ApiResponse({ status: 200, description: 'Paginated list of my campaigns' })
  getMyCampaigns(
    @CurrentUser('id') userId: string,
    @Query() filter: CampaignFilterDto,
  ) {
    return this.campaignsService.getMyCampaigns(userId, filter);
  }

  @Get('available')
  @Roles('WORKER')
  @ApiOperation({ summary: 'Get campaigns available for worker to claim (WORKER)' })
  @ApiResponse({ status: 200, description: 'Paginated available campaigns' })
  getAvailableCampaigns(
    @CurrentUser('id') workerId: string,
    @Query() filter: CampaignFilterDto,
  ) {
    return this.campaignsService.getAvailableCampaigns(workerId, filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign by ID' })
  @ApiParam({ name: 'id', description: 'Campaign UUID' })
  @ApiResponse({ status: 200, description: 'Campaign found', type: CampaignResponseDto })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  findById(@Param('id') id: string) {
    return this.campaignsService.findById(id);
  }

  @Patch(':id')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Update a draft campaign' })
  @ApiParam({ name: 'id', description: 'Campaign UUID' })
  @ApiResponse({ status: 200, description: 'Campaign updated', type: CampaignResponseDto })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateCampaignDto,
  ) {
    return this.campaignsService.update(id, userId, dto);
  }

  @Post(':id/publish')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Publish a draft campaign' })
  @ApiParam({ name: 'id', description: 'Campaign UUID' })
  @ApiResponse({ status: 200, description: 'Campaign published' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  publish(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.campaignsService.publish(id, userId);
  }

  @Post(':id/pause')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Pause a published campaign' })
  @ApiParam({ name: 'id', description: 'Campaign UUID' })
  @ApiResponse({ status: 200, description: 'Campaign paused' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  pause(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.campaignsService.pause(id, userId);
  }

  @Post(':id/cancel')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Cancel a campaign and unlock remaining points' })
  @ApiParam({ name: 'id', description: 'Campaign UUID' })
  @ApiResponse({ status: 200, description: 'Campaign cancelled' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  cancel(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.campaignsService.cancel(id, userId);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get campaign task statistics' })
  @ApiParam({ name: 'id', description: 'Campaign UUID' })
  @ApiResponse({ status: 200, description: 'Campaign task stats' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  getCampaignStats(@Param('id') id: string) {
    return this.campaignsService.getCampaignStats(id);
  }
}
