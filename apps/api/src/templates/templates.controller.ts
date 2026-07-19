import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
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
  ApiQuery,
} from '@nestjs/swagger';
import { SocialPlatform } from '@prisma/client';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { TemplatesService } from './templates.service';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  TemplateResponseDto,
} from './dto/templates.dto';

@ApiTags('Templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post()
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Create a new template' })
  @ApiResponse({ status: 201, description: 'Template created', type: TemplateResponseDto })
  @ApiResponse({ status: 403, description: 'Forbidden - CUSTOMER role required' })
  create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateTemplateDto,
  ) {
    return this.templatesService.create(userId, dto);
  }

  @Get()
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'List my templates' })
  @ApiResponse({ status: 200, description: 'List of templates', type: [TemplateResponseDto] })
  findAll(@CurrentUser('id') userId: string) {
    return this.templatesService.findAll(userId);
  }

  @Get('platform/:platform')
  @ApiOperation({ summary: 'Get templates by platform (public)' })
  @ApiParam({ name: 'platform', enum: SocialPlatform })
  @ApiResponse({ status: 200, description: 'Templates by platform', type: [TemplateResponseDto] })
  getTemplatesByPlatform(@Param('platform') platform: SocialPlatform) {
    return this.templatesService.getTemplatesByPlatform(platform);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get template by ID' })
  @ApiParam({ name: 'id', description: 'Template UUID' })
  @ApiResponse({ status: 200, description: 'Template found', type: TemplateResponseDto })
  @ApiResponse({ status: 404, description: 'Template not found' })
  findById(@Param('id') id: string) {
    return this.templatesService.findById(id);
  }

  @Patch(':id')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Update a template (increments version)' })
  @ApiParam({ name: 'id', description: 'Template UUID' })
  @ApiResponse({ status: 200, description: 'Template updated', type: TemplateResponseDto })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateTemplateDto,
  ) {
    return this.templatesService.update(id, userId, dto);
  }

  @Post(':id/clone')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Clone a template' })
  @ApiParam({ name: 'id', description: 'Template UUID to clone' })
  @ApiResponse({ status: 201, description: 'Template cloned', type: TemplateResponseDto })
  @ApiResponse({ status: 404, description: 'Template not found' })
  clone(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.templatesService.clone(id, userId);
  }

  @Delete(':id')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Archive a template (soft delete)' })
  @ApiParam({ name: 'id', description: 'Template UUID' })
  @ApiResponse({ status: 200, description: 'Template archived' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  archive(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.templatesService.archive(id, userId);
  }
}
