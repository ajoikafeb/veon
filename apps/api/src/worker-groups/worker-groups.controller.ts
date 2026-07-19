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
import { WorkerGroupsService } from './worker-groups.service';
import { CreateWorkerGroupDto, AddMemberDto } from './dto/worker-groups.dto';

@ApiTags('Worker Groups')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('worker-groups')
export class WorkerGroupsController {
  constructor(private readonly workerGroupsService: WorkerGroupsService) {}

  @Post()
  @Roles('CUSTOMER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a worker group (Customer)' })
  @ApiResponse({ status: 201, description: 'Group created' })
  @ApiResponse({ status: 409, description: 'Group name already exists' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateWorkerGroupDto,
  ) {
    return this.workerGroupsService.create(userId, dto.name);
  }

  @Delete(':id')
  @Roles('CUSTOMER')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a worker group (Customer)' })
  @ApiResponse({ status: 200, description: 'Group deleted' })
  @ApiResponse({ status: 403, description: 'Not the group owner' })
  @ApiResponse({ status: 400, description: 'Group assigned to campaigns' })
  async delete(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.workerGroupsService.delete(id, userId);
  }

  @Post(':id/members')
  @Roles('CUSTOMER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a worker to a group' })
  @ApiResponse({ status: 201, description: 'Worker added to group' })
  @ApiResponse({ status: 409, description: 'Worker already in group' })
  async addMember(
    @Param('id') groupId: string,
    @Body() dto: AddMemberDto,
  ) {
    return this.workerGroupsService.addMember(groupId, dto.workerId);
  }

  @Delete(':id/members/:workerId')
  @Roles('CUSTOMER')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a worker from a group' })
  @ApiResponse({ status: 200, description: 'Worker removed from group' })
  @ApiResponse({ status: 404, description: 'Worker not in group' })
  async removeMember(
    @Param('id') groupId: string,
    @Param('workerId') workerId: string,
  ) {
    return this.workerGroupsService.removeMember(groupId, workerId);
  }

  @Get()
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Get my worker groups' })
  @ApiResponse({ status: 200, description: 'Groups retrieved' })
  async getMyGroups(@CurrentUser('id') userId: string) {
    return this.workerGroupsService.getMyGroups(userId);
  }

  @Get(':id/members')
  @Roles('CUSTOMER')
  @ApiOperation({ summary: 'Get members of a worker group' })
  @ApiResponse({ status: 200, description: 'Members retrieved' })
  @ApiResponse({ status: 404, description: 'Group not found' })
  async getGroupMembers(@Param('id') groupId: string) {
    return this.workerGroupsService.getGroupMembers(groupId);
  }
}
