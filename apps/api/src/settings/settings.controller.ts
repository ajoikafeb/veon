import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { SettingsService } from './settings.service';

class SetSettingDto {
  @ApiProperty({ description: 'Setting value' })
  @IsString()
  value: string;

  @ApiPropertyOptional({ description: 'Setting type', default: 'string' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: 'Note about this setting' })
  @IsOptional()
  @IsString()
  note?: string;
}

@ApiTags('Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all settings (Owner)' })
  @ApiResponse({ status: 200, description: 'All settings retrieved' })
  async getAll() {
    return this.settingsService.getAll();
  }

  @Get(':key')
  @ApiOperation({ summary: 'Get a setting by key (Owner)' })
  @ApiResponse({ status: 200, description: 'Setting retrieved' })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async get(@Param('key') key: string) {
    return this.settingsService.get(key);
  }

  @Put(':key')
  @ApiOperation({ summary: 'Set a setting value (Owner)' })
  @ApiResponse({ status: 200, description: 'Setting updated' })
  async set(@Param('key') key: string, @Body() dto: SetSettingDto) {
    return this.settingsService.set(key, dto.value, dto.type, dto.note);
  }
}
