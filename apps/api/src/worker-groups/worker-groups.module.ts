import { Module } from '@nestjs/common';
import { WorkerGroupsService } from './worker-groups.service';
import { WorkerGroupsController } from './worker-groups.controller';

@Module({
  controllers: [WorkerGroupsController],
  providers: [WorkerGroupsService],
  exports: [WorkerGroupsService],
})
export class WorkerGroupsModule {}
