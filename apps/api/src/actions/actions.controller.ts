import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBody } from '@nestjs/swagger';
import {
  ACTION_LIBRARY,
  getPlatformLibrary,
  getActionById,
  validateCampaignActions,
  calculateCampaignCost,
  getRecommendedReward,
  type CampaignActionConfig,
} from './action-library';

@ApiTags('Actions')
@Controller('actions')
export class ActionsController {
  @Get('library')
  @ApiOperation({ summary: 'Get the full action library (all platforms)' })
  getLibrary() {
    return ACTION_LIBRARY;
  }

  @Get('library/:platform')
  @ApiOperation({ summary: 'Get action library for a specific platform' })
  @ApiParam({ name: 'platform', enum: ['TWITTER', 'INSTAGRAM', 'TIKTOK', 'YOUTUBE', 'FACEBOOK'] })
  getPlatformActions(@Param('platform') platform: string) {
    const lib = getPlatformLibrary(platform);
    if (!lib) {
      return { error: `Unknown platform: ${platform}` };
    }
    return lib;
  }

  @Post('validate')
  @ApiOperation({ summary: 'Validate campaign action configuration' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        platform: { type: 'string' },
        actions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              actionId: { type: 'string' },
              config: { type: 'object' },
            },
          },
        },
      },
    },
  })
  validateActions(@Body() body: { platform: string; actions: CampaignActionConfig[] }) {
    const errors = validateCampaignActions(body.platform, body.actions);
    return { valid: errors.length === 0, errors };
  }

  @Post('cost')
  @ApiOperation({ summary: 'Calculate campaign cost' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        rewardPerTask: { type: 'number' },
        workerNeeded: { type: 'number' },
        actions: { type: 'array', items: { type: 'object' } },
        platform: { type: 'string' },
      },
    },
  })
  calculateCost(@Body() body: { rewardPerTask: number; workerNeeded: number; actions?: CampaignActionConfig[]; platform?: string }) {
    return calculateCampaignCost(body.rewardPerTask, body.workerNeeded);
  }

  @Post('recommend-reward')
  @ApiOperation({ summary: 'Get recommended reward based on selected actions' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        platform: { type: 'string' },
        actionIds: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  recommendReward(@Body() body: { platform: string; actionIds: string[] }) {
    const actions = body.actionIds.map((id) => ({ actionId: id, platform: body.platform }));
    const total = getRecommendedReward(actions);
    const details = body.actionIds.map((id) => {
      const action = getActionById(body.platform, id);
      return { id, name: action?.name, difficulty: action?.difficulty, recommendedReward: action?.recommendedReward };
    });
    return { totalRecommended: total, details };
  }
}
