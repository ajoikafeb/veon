import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddTrustedWorkerDto {
  @ApiProperty({ description: 'Worker ID to add as trusted' })
  @IsString()
  workerId: string;

  @ApiPropertyOptional({ description: 'Optional note about this worker' })
  @IsOptional()
  @IsString()
  note?: string;
}
