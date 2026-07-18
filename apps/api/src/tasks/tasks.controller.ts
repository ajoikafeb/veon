import {
  Controller,
  Get,
  Post,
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
import { TasksService } from './tasks.service';
import {
  ClaimTaskDto,
  SubmitProofDto,
  ReviewProofDto,
  TaskFilterDto,
} from './dto/tasks.dto';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post('claim')
  @Roles('WORKER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Claim a campaign task (Worker)' })
  @ApiResponse({ status: 201, description: 'Task claimed successfully' })
  @ApiResponse({ status: 400, description: 'Task not available or already claimed' })
  @ApiResponse({ status: 403, description: 'Worker does not meet eligibility requirements' })
  async claimTask(
    @CurrentUser('id') userId: string,
    @Body() dto: ClaimTaskDto,
  ) {
    return this.tasksService.claimTask(userId, dto.campaignTaskId);
  }

  @Post('submit')
  @Roles('WORKER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit proof for a claimed task (Worker)' })
  @ApiResponse({ status: 201, description: 'Proof submitted successfully' })
  @ApiResponse({ status: 400, description: 'Task not in CLAIMED status' })
  @ApiResponse({ status: 403, description: 'Not assigned to this task' })
  async submitProof(
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitProofDto,
  ) {
    return this.tasksService.submitProof(
      userId,
      dto.campaignTaskId,
      dto.proofData,
      dto.note,
    );
  }

  @Post('review')
  @Roles('CUSTOMER')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Review a submitted task (Customer/Owner)' })
  @ApiResponse({ status: 200, description: 'Proof reviewed successfully' })
  @ApiResponse({ status: 400, description: 'Task not in SUBMITTED status' })
  @ApiResponse({ status: 403, description: 'Not the campaign owner' })
  async reviewProof(
    @CurrentUser('id') userId: string,
    @Body() dto: ReviewProofDto,
    @Query('campaignTaskId') campaignTaskId: string,
  ) {
    return this.tasksService.reviewProof(
      userId,
      campaignTaskId,
      dto.approved,
      dto.note,
    );
  }

  @Get('available')
  @Roles('WORKER')
  @ApiOperation({ summary: 'Get available tasks for a worker' })
  @ApiResponse({ status: 200, description: 'Available tasks retrieved' })
  async getAvailableTasks(
    @CurrentUser('id') userId: string,
    @Query() filter: TaskFilterDto,
  ) {
    return this.tasksService.getAvailableTasks(userId, filter);
  }

  @Get('my')
  @Roles('WORKER')
  @ApiOperation({ summary: 'Get my claimed/submitted tasks' })
  @ApiResponse({ status: 200, description: 'Worker tasks retrieved' })
  async getMyTasks(
    @CurrentUser('id') userId: string,
    @Query() filter: TaskFilterDto,
  ) {
    return this.tasksService.getWorkerTasks(userId, filter);
  }

  @Get('campaign/:campaignId')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Get task submissions for a campaign' })
  @ApiResponse({ status: 200, description: 'Campaign submissions retrieved' })
  @ApiResponse({ status: 403, description: 'Not the campaign owner' })
  async getTaskSubmissions(
    @Param('campaignId') campaignId: string,
    @Query() filter: TaskFilterDto,
  ) {
    return this.tasksService.getTaskSubmissions(campaignId, filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task detail with proofs' })
  @ApiResponse({ status: 200, description: 'Task detail retrieved' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async getTaskDetail(@Param('id') id: string) {
    return this.tasksService.getCampaignTaskDetail(id);
  }
}
