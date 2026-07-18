import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWorkerGroupDto {
  @ApiProperty({ description: 'Name of the worker group' })
  @IsString()
  name: string;
}

export class AddMemberDto {
  @ApiProperty({ description: 'Worker ID to add to the group' })
  @IsString()
  workerId: string;
}
