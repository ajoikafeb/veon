import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  IsBoolean,
  IsNumber,
  Min,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SocialPlatform } from '@prisma/client';

export class TaskStepDto {
  @ApiProperty({ description: 'Step number (1-based)' })
  @IsNumber()
  @Min(1)
  step: number;

  @ApiProperty({ description: 'Task type (e.g., follow, like, retweet, comment)' })
  @IsString()
  type: string;

  @ApiProperty({ description: 'Human-readable label for this step' })
  @IsString()
  label: string;

  @ApiProperty({ enum: SocialPlatform, description: 'Platform for this step' })
  @IsEnum(SocialPlatform)
  platform: SocialPlatform;

  @ApiPropertyOptional({ description: 'Detailed description of the step' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Whether this step is required' })
  @IsBoolean()
  required: boolean;
}

export class ProofSchemaFieldDto {
  @ApiProperty({ description: 'Field key identifier' })
  @IsString()
  field: string;

  @ApiProperty({ description: 'Human-readable label' })
  @IsString()
  label: string;

  @ApiProperty({ enum: ['text', 'url', 'screenshot'], description: 'Proof field type' })
  @IsEnum(['text', 'url', 'screenshot'] as const)
  type: 'text' | 'url' | 'screenshot';

  @ApiProperty({ description: 'Whether this proof field is required' })
  @IsBoolean()
  required: boolean;
}

export class CreateTemplateDto {
  @ApiProperty({ description: 'Template name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Template description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: SocialPlatform, description: 'Target platform' })
  @IsEnum(SocialPlatform)
  platform: SocialPlatform;

  @ApiProperty({ type: [TaskStepDto], description: 'Array of task step definitions' })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => TaskStepDto)
  tasks: TaskStepDto[];

  @ApiProperty({
    type: [ProofSchemaFieldDto],
    description: 'Required proof fields schema',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => ProofSchemaFieldDto)
  proofSchema: ProofSchemaFieldDto[];
}

export class UpdateTemplateDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: SocialPlatform })
  @IsOptional()
  @IsEnum(SocialPlatform)
  platform?: SocialPlatform;

  @ApiPropertyOptional({ type: [TaskStepDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => TaskStepDto)
  tasks?: TaskStepDto[];

  @ApiPropertyOptional({ type: [ProofSchemaFieldDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1)
  @Type(() => ProofSchemaFieldDto)
  proofSchema?: ProofSchemaFieldDto[];
}

export class TemplateResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  description: string | null;

  @ApiProperty({ enum: SocialPlatform })
  platform: SocialPlatform;

  @ApiProperty()
  version: number;

  @ApiProperty()
  isArchived: boolean;

  @ApiProperty()
  isClone: boolean;

  @ApiProperty({ required: false })
  clonedFrom: string | null;

  @ApiProperty()
  tasks: any;

  @ApiProperty()
  proofSchema: any;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
